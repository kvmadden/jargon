import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PATH_META } from '../../lib/database.types';
import { GUIDED_PROGRAMS } from '../../lib/guided-programs';
import type { Word } from './WordPractice';
import { PathPlan, pathGoals, planSession } from './PathPlan';

const word = (id: string): Word => ({ id, term: 'term ' + id, one_line_definition: 'meaning ' + id });
const words = Array.from({length: 8}, (_,i) => word(String(i)));
const key = (id: string, user = 'one') => 'jargon:practice:word:v1:' + JSON.stringify([user, id]);
const save = (id: string, count: number, retry = false) => {
  localStorage.setItem(key(id), JSON.stringify({ count, retry }));
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('short practice plans', () => {
  it('has a distinct applied goal for every registered path', () => {
    expect(Object.keys(pathGoals).sort()).toEqual(Object.keys(PATH_META).sort());
    expect(new Set(Object.values(pathGoals)).size).toBe(Object.keys(pathGoals).length);
    for (const path of Object.keys(PATH_META) as Array<keyof typeof PATH_META>) {
      const plan = planSession(words.map(w => ({ ...w, path })), 'one')!;
      expect(plan.goal).toBe(pathGoals[path]);
      expect(plan.ids).toHaveLength(5);
    }
  });

  it('uses a specific module goal even with just the built-in IDs', () => {
    const goals = new Set<string>();
    const modules = Object.values(GUIDED_PROGRAMS).flatMap(p => p.modules);
    for (const module of modules) {
      const plan = planSession(module.termIds.map(word), 'one')!;
      expect(Object.values(pathGoals)).not.toContain(plan.goal);
      expect(plan.ids.every(id => module.termIds.includes(id))).toBe(true);
      goals.add(plan.goal);
    }
    expect(goals.size).toBe(modules.length);
  });

  it('puts misses first and leaves room to learn even with a retry backlog', () => {
    save('0', 4, true);
    for (const id of ['1','2','3','4']) save(id, 1, true);
    const plan = planSession(words, 'one')!;
    expect(plan).toMatchObject({ retry: 3, fresh: 2, review: 0, ids: ['1','2','3','5','6'] });
    expect(planSession(words, 'two')!.fresh).toBe(5);
    expect(localStorage.length).toBe(5);
  });

  it('uses related terms as a tie breaker and favors the least practiced on later rounds', () => {
    const pool = [{ ...words[0], related_terms: ['7'] }, ...words.slice(1)];
    expect(planSession(pool, 'one')!.ids.slice(0,2)).toEqual(['0','7']);
    for (const w of pool) save(w.id, 2);
    save('7', 6);
    save('5', 1);
    const review = planSession(pool, 'one')!;
    expect(review.ids[0]).toBe('5');
    expect(review.ids).not.toContain('7');
    expect(review.review).toBe(5);
  });

  it('avoids duplicate names in one set while letting a second ID return later', () => {
    const repeated = { ...words[2], term: '  TERM  0 ' };
    const pool = [words[0], words[0], repeated, words[1], { ...word('bad'), term: '' }];
    expect(planSession(pool, 'one')!.ids).toEqual(['0','1']);
    save('0', 1);
    expect(planSession(pool, 'one')!.ids).toEqual(['2','1']);
    expect(planSession([], 'one')).toBeNull();
    expect(planSession(pool, '')).toBeNull();
  });

  it('tolerates invalid history and storage blocked by the browser', () => {
    localStorage.setItem(key('1'), 'bad json');
    localStorage.setItem(key('2'), '{"count":-3,"retry":true}');
    expect(planSession(words, 'one')!.fresh).toBe(5);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw Error('blocked'); });
    expect(planSession(words, 'one')!.ids).toHaveLength(5);
  });

  it('starts only on request without revealing terms or writing progress', () => {
    const onStart = vi.fn();
    const view = render(<PathPlan words={words} user="one" onStart={onStart}/>);
    expect(onStart).not.toHaveBeenCalled();
    expect(view.container.textContent).not.toContain('term 0');
    fireEvent.click(screen.getByRole('button', {name:/try 5 concepts/}));
    expect(onStart).toHaveBeenCalledWith(['0','1','2','3','4']);
    expect(localStorage.length).toBe(0);
    save('1', 1, true);
    view.rerender(<PathPlan words={[words[1]]} user="one" onStart={onStart}/>);
    expect(screen.getByText('1 to revisit')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name:/try 1 concept/}));
    expect(onStart).toHaveBeenLastCalledWith(['1']);
  });
});

it('scales a session to three or ten concepts and keeps room for discovery', () => {
  const pool = Array.from({ length: 14 }, (_, i) => word(String(i)));
  for (let i = 0; i < 8; i++) save(String(i), 1, true);
  const start = vi.fn();
  render(<PathPlan words={pool} user="one" onStart={start}/>);
  for (const [n, retry] of [[3, 2], [10, 6], [5, 3]]) {
    fireEvent.click(screen.getByRole('button', { name: String(n) }));
    expect(screen.getByText(new RegExp(retry + ' to revisit'))).toBeTruthy();
    fireEvent.click(screen.getByText('try ' + n + ' concepts →'));
    expect(start.mock.calls.at(-1)?.[0]).toHaveLength(n);
  }
});
