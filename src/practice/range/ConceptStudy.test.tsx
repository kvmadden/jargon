import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ConceptStudy from './ConceptStudy';
import { readConceptResume, saveConceptResume } from './conceptResume';
import { readWordProgress } from './WordPractice';

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const picker = () => screen.getByRole('combobox') as HTMLSelectElement;
const change = (course: string) => fireEvent.change(picker(), { target: { value: course } });
const guess = () => {
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getAllByRole('button', { pressed: false })[0]);
};
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe('concept bookmarks', () => {
  it('keeps paused sets separate by path and account and restores committed feedback without scoring again', () => {
    const view = render(<ConceptStudy user="one" />);
    const first = picker().value;
    const second = picker().options[1].value;
    click('3');
    click('try 3 concepts →');
    guess();
    const checkpoint = readConceptResume('one')!;
    expect(checkpoint).toMatchObject({ course: first, committed: true, turn: 0, retry: [checkpoint.ids[0]] });
    expect(checkpoint.ids.length).toBe(3);
    change(second);
    click('try 5 concepts →');
    expect(readConceptResume('one')!.course).toBe(second);
    change(first);
    click('resume →');
    expect(screen.getByText(/already answered/)).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
    click('next word →');
    expect(readConceptResume('one')).toMatchObject({ current: checkpoint.ids[1], turn: 1, committed: false });
    view.unmount();

    const reopened = render(<ConceptStudy user="one" />);
    expect(picker().value).toBe(first);
    click('resume →');
    expect(screen.getByText('concept 2 of 3')).toBeTruthy();
    click(/pause/);
    click('finish here');
    expect(screen.getByText('1 practiced · 1 missed or guessed')).toBeTruthy();
    expect(readWordProgress('one', checkpoint.ids[0])).toEqual({ count: 1, retry: true });
    expect(readConceptResume('one')?.course).toBe(second);
    expect(readConceptResume('one', first)).toBeUndefined();
    reopened.rerender(<ConceptStudy user="two" />);
    expect(screen.queryByText('resume →')).toBeNull();
  });

  it('restores the same continuous turn and excludes untouched words from its finish summary', () => {
    const view = render(<ConceptStudy user="one" />);
    change(picker().options[2].value);
    click('practice continuously →');
    guess();
    click('next word →');
    const saved = readConceptResume('one')!;
    expect(saved).toMatchObject({ continuous: true, last: saved.ids[0], current: saved.ids[1], turn: 1 });
    view.unmount();
    render(<ConceptStudy user="one" />);
    expect(picker().value).toBe(saved.course);
    click('resume →');
    expect(readConceptResume('one')).toEqual(saved);
    click(/pause/);
    click('finish here');
    expect(screen.getByText('1 practiced · 1 to revisit')).toBeTruthy();
    expect(readConceptResume('one')).toBeUndefined();
  });

  it('guards malformed bookmarks and continues in the mounted path without storage', () => {
    render(<ConceptStudy user="one" />);
    click('try 5 concepts →');
    const saved = readConceptResume('one')!;
    expect(saveConceptResume('one', saved.course, { ...saved, current: 'unknown' })).toBe(false);
    expect(saveConceptResume('one', saved.course, { ...saved, turn: 20 })).toBe(false);
    expect(saveConceptResume('one', saved.course, { ...saved, retry: [saved.current] })).toBe(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error('blocked'); });
    guess();
    click(/pause/);
    expect(screen.getByRole('alert').textContent).toContain('keep this path open');
    click('resume →');
    expect(screen.getByText(/already answered/)).toBeTruthy();
  });
});

it('finishes a restored final answer without dropping its miss or counting it twice', () => {
  const view = render(<ConceptStudy user="one" />);
  click('try 5 concepts →');
  const saved = readConceptResume('one')!;
  view.unmount();
  saveConceptResume('one', saved.course, { ...saved, ids: [saved.current] });
  render(<ConceptStudy user="one" />);
  click('resume →');
  guess();
  click('pause');
  click('resume →');
  click('finish set →');
  expect(readConceptResume('one')).toBeUndefined();
  expect(readWordProgress('one', saved.current)).toEqual({ count: 1, retry: true });
  expect(screen.getByText('1 practiced · 1 missed or guessed')).toBeTruthy();
});

it('reopens an extended path once its vocabulary arrives and stores only IDs and state', () => {
  const rows = Array.from({length: 14}, (_, i) => ({ id: 'custom-' + i, path: 'networking' as const,
    term: 'technical phrase ' + i, one_line_definition: 'this is a private example ' + i }));
  const first = render(<ConceptStudy user="local" vocabulary={rows}/>);
  change('networking');
  click('10');
  click('try 10 concepts →');
  expect(readConceptResume('local')?.ids).toHaveLength(10);
  expect(JSON.stringify(localStorage)).not.toMatch(/technical phrase|private example/);
  first.unmount();
  const second = render(<ConceptStudy user="local" />);
  second.rerender(<ConceptStudy user="local" vocabulary={rows}/>);
  expect(picker().value).toBe('networking');
  click('resume →');
  expect(screen.getByText('concept 1 of 10')).toBeTruthy();
});
