import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { WordPractice, type Word } from './WordPractice';

const pair: Word = {
  id: 'pair', term: 'pair', one_line_definition: 'two linked items considered together',
  why_it_matters: 'link the two readings before comparing them.',
  example_in_sentence: 'a matched pair belongs to the same record.',
};
const sample: Word = { id: 'sample', term: 'sample', one_line_definition: 'a subset drawn from a population' };
const group: Word = { id: 'group', term: 'group', one_line_definition: 'people sharing a characteristic' };
const choose = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
async function open(words: Word[], peers: Word[] = [], user = 'one') {
  const view = render(<WordPractice words={words} peers={peers} user={user}/>);
  fireEvent.click(screen.getByText(/practice (this word|these words)$/));
  await screen.findByText(/^(word practice|another look) ·/);
  return view;
}

afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe('word practice', () => {
  it('starts collapsed and filters out duplicate and empty rows', async () => {
    const view = render(<WordPractice words={[]} user="one" />);
    expect(view.container.innerHTML).toBe('');
    view.rerender(<WordPractice words={[pair, pair, {...sample, term: ''}]} user="one"/>);
    expect(screen.getByText('practice this word')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('links definitions, explains a mismatch and returns in another format', async () => {
    const view = await open([pair], [sample, group]);
    expect(view.container.querySelectorAll('svg path').length).toBe(3);
    expect(screen.queryByText(sample.one_line_definition)).toBeNull();
    choose(/sample$/);
    expect(screen.getByRole('status').textContent).toContain(sample.one_line_definition);
    expect(localStorage.length).toBe(1);
    expect(JSON.parse(localStorage.getItem(localStorage.key(0)!)!)).toEqual({ count: 1, retry: true });
    choose('another way →');
    expect(screen.getByText('another look · self-check')).toBeTruthy();
    choose('compare with the lesson');
    expect(screen.getByText(pair.one_line_definition)).toBeTruthy();
    choose('got the idea');
    expect(JSON.parse(localStorage.getItem(localStorage.key(0)!)!)).toEqual({ count: 2, retry: false });
  });

  it('offers an ordered reconstruction, a purpose and a masked example', async () => {
    await open([pair], [sample]);
    choose(/pair$/);
    choose('another way →');
    choose('compare with the lesson');
    choose('got the idea');
    choose('another way →');
    choose('two');
    choose('undo');
    for (const part of pair.one_line_definition.split(' ')) choose(part);
    choose('check order');
    expect(screen.getByRole('status').textContent).toContain('yes.');
    choose('another way →');
    expect(screen.queryByText(pair.why_it_matters!)).toBeNull();
    choose('compare with the lesson');
    expect(screen.getByText(pair.why_it_matters!)).toBeTruthy();
    choose('got the idea');
    choose('another way →');
    expect(screen.getByText('a matched ____ belongs to the same record.')).toBeTruthy();
    expect(screen.queryByText(pair.example_in_sentence!)).toBeNull();
    choose(/pair$/);
    expect(screen.getByRole('status').textContent).toContain(pair.example_in_sentence!);
  });

  it('flags guesses and keeps account progress separate', async () => {
    await open([pair, sample, group]);
    fireEvent.click(screen.getByRole('checkbox'));
    choose(/pair$/);
    expect(screen.getByText('marked for another look')).toBeTruthy();
    choose('next word →');
    expect(screen.getByText('sample')).toBeTruthy();
    cleanup();
    await open([pair, sample, group], [], 'two');
    expect(screen.getByText('word practice · connect the meaning')).toBeTruthy();
    cleanup();
    await open([pair, sample, group]);
    expect(screen.getByText('another look · self-check')).toBeTruthy();
  });

  it('leaves room for other words before an unsure one returns', async () => {
    await open([pair, sample, group]);
    choose(/group$/);
    choose('next word →');
    expect(screen.getByText(sample.term)).toBeTruthy();
    choose('compare with the lesson');
    choose('got the idea');
    choose('next word →');
    expect(screen.getByText(group.term)).toBeTruthy();
    for (const part of group.one_line_definition.split(' ')) choose(part);
    choose('check order');
    choose('next word →');
    expect(screen.getByText('another look · self-check')).toBeTruthy();
    expect(screen.getByText('pair')).toBeTruthy();
  });

  it('masks a whole acronym in a lone example and reveals only the supplied expansion', async () => {
    await open([{
      id: 'id', term: 'ID', one_line_definition: 'an identifier',
      example_in_sentence: 'the resident checked the ID.',
      expansion: { parts: [{ abbr: 'ID', kind: 'letters', expansion: 'identification' }] },
    }]);
    choose('compare with the lesson');
    choose('got the idea');
    choose('another way →');
    expect(screen.getByText('the resident checked the ____.')).toBeTruthy();
    expect(screen.queryByText('ID')).toBeNull();
    for (let i = 0; i < 2; i++) {
      choose('compare with the lesson');
      choose('got the idea');
      choose('another way →');
    }
    expect(screen.queryByText('identification')).toBeNull();
    choose('compare with the lesson');
    expect(screen.getByText('identification')).toBeTruthy();
  });

  it('allows a lone word to continue in memory if saving fails', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('no storage'); });
    await open([{ id: 'id', term: 'ID', one_line_definition: 'an identifier' }]);
    choose('compare with the lesson');
    choose('bring it back');
    expect(screen.getByRole('alert')).toBeTruthy();
    choose('another way →');
    expect(screen.getByText('which word goes with this meaning?')).toBeTruthy();
    expect(screen.getByText('an identifier')).toBeTruthy();
  });
});
