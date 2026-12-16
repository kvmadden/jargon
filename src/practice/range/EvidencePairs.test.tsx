import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EvidencePairs, evidencePairs } from './EvidencePairs';
import type { Word } from './WordPractice';

afterEach(cleanup);
const pool: Word[] = [
  {id:'t1', path:'git-cli',term:'fetch',example_in_sentence:'I ran fetch to update my remote references.',
    one_line_definition:'Get remote changes without integrating them.'},
  {id:'t2', path:'git-cli',term:'merge',example_in_sentence:'Can I merge both branches to combine their histories?',
    one_line_definition:'Bring two lines of development together.'},
  {id:'t3', path:'git-cli',term:'push',example_in_sentence:'Run push to update the branch on the server.',
    one_line_definition:'Send local changes to the remote.'},
  {id:'other',path:'databases',term:'table',one_line_definition:'Store data in rows and columns.'},
];

it('keeps the evidence in scope, masks names and survives missing blanks', () => {
  for (let i=0; i<6; ++i) {
    const p = evidencePairs(pool[0],pool,i)!;
    expect(p.rows).toHaveLength(3);
    expect(p.rows.every(r => r.row.path === 'git-cli')).toBe(true);
    expect(p.rows.find(r=>r.row.id==='t1')?.line).not.toContain('fetch');
    expect(new Set(p.order)).toEqual(new Set(p.options));
  }
  expect(evidencePairs(pool[0],pool.slice(0,1),0)).toBeNull();
});

it('reviews crossed pairs only after the learner has connected every clue', () => {
  const p = evidencePairs(pool[0],pool,0)!;
  const onDone = vi.fn();
  render(<EvidencePairs pairs={p} onDone={onDone} onNext={vi.fn()} retry={false} single />);
  const click = (n: number) => fireEvent.click(screen.getByRole('button',{name:new RegExp(p.rows[p.order[n]].row.term+'$')}));
  click(1);
  click(0);
  fireEvent.click(screen.getByText('check connections'));
  expect(onDone).not.toHaveBeenCalled();
  expect(screen.queryByRole('status')).toBeNull();
  click(2);
  fireEvent.click(screen.getByText('check connections'));
  expect(onDone).toHaveBeenCalledWith(true);
  expect(screen.getByRole('status').textContent).toContain('1 of 3');
  expect(screen.getByRole('status').textContent).toContain(pool[0].one_line_definition);
});
