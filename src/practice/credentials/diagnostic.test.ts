import { expect, it } from 'vitest';
import { createRun, evaluate, reconcile, lock, respond, tally } from './engine';
import { checkpoint } from './checkpoint';

it('keeps the cold check independent and spreads reasonable answer positions', () => {
  expect(checkpoint.items).toHaveLength(12);
  expect(new Set(checkpoint.items.map((x) => x.prompt)).size).toBe(12);
  expect(tally(checkpoint.items)).toEqual([3, 3, 3, 3]);
  for (const q of checkpoint.items) {
    expect(new Set(q.options).size).toBe(4);
    expect(q.why.length).toBeGreaterThan(65);
  }
});
it('distinguishes uncertainty from flags and expires on the wall clock', () => {
  const t = 1000,
    state = createRun(checkpoint, t);
  const picked = respond(checkpoint, state, t + 500, { choice: checkpoint.items[0]!.key, guess: true });
  expect(picked.guess).toEqual([0]);
  expect(picked.flag).toEqual([]);
  const end = reconcile(checkpoint, picked, t + 1200000);
  expect(end.phase).toBe('done');
  expect(respond(checkpoint, end, t + 1200001, { choice: 1 })).toBe(end);
  expect(evaluate(checkpoint, end)).toMatchObject({
    score: 1,
    correct: 1,
    total: 12,
    uncertain: 1,
    unanswered: 11,
  });
  expect(lock(checkpoint, picked, t + 3000).phase).toBe('done');
});
import { full } from './full';
import { aigpLessons } from '../aigp/lessons';
import { domain, valid, skills } from './engine';

it('covers the public blueprint ranges with 85 scored items and separates 15 probes', () => {
  expect(full.items.length).toBe(100);
  expect(full.seconds).toBe(4950);
  const core = full.items.filter((x) => !x.probe);
  expect(core).toHaveLength(85);
  expect(['I', 'II', 'III', 'IV'].map((d) => core.filter((x) => domain(x.skill) === d).length)).toEqual([
    18, 21, 23, 23,
  ]);
  expect(Object.keys(skills).map((k) => core.filter((x) => x.skill === k).length)).toEqual([
    5, 6, 7, 5, 5, 7, 4, 7, 7, 9, 7, 6, 10,
  ]);
  const passages = new Set(full.items.filter((x) => x.passage).map((x) => x.passage));
  expect(passages.size).toBe(10);
  for (const p of passages) {
    const indexes = full.items.flatMap((x, i) => (x.passage === p ? [i] : []));
    expect(indexes).toHaveLength(3);
    expect(indexes[2] - indexes[0]).toBe(2);
    expect(Math.floor(indexes[0] / 50)).toBe(Math.floor(indexes[2] / 50));
  }
  const both = full.items.concat(checkpoint.items);
  expect(new Set(both.map((x) => x.prompt)).size).toBe(112);
  for (const it of both) {
    expect(new URL(it.source).protocol).toBe('https:');
    expect(it.options.length).toBe(4);
    expect(new Set(it.options).size).toBe(4);
    expect(it.options[it.key]?.trim()).toBeTruthy();
    expect(it.why.length).toBeGreaterThan(65);
    expect(
      aigpLessons.some((x) => x.id === it.lesson),
      it.topic,
    ).toBe(true);
    expect(Object.keys(skills)).toContain(it.skill);
    expect([it.prompt, it.why, ...it.options, it.passage || ''].join(' ')).not.toMatch(/[;—]/);
  }
});
it('checks avoidable answer cues and rejects a single-position or length shortcut', () => {
  const items = full.items;
  expect(tally(items)).toEqual([25, 25, 25, 25]);
  const length = (q: (typeof items)[number]) => q.options[q.key].length;
  for (const select of [Math.max, Math.min]) {
    expect(items.filter((q) => length(q) === select(...q.options.map((x) => x.length))).length).toBeLessThan(33);
  }
  const correct = items.reduce((n, x) => n + length(x), 0) / 100;
  const distractor = items.reduce((n, x) => n + x.options.join('').length - length(x), 0) / 300;
  expect(Math.abs(correct - distractor)).toBeLessThan(3);
});
it('locks halves even on a backgrounded device and never carries time to the next section', () => {
  const a = createRun(full, 0);
  const b = lock(full, a, 11000);
  expect(b.phase).toBe('break');
  expect(respond(full, b, 12000, { choice: 2 })).toBe(b);
  const c = lock(full, b, 45000);
  expect(c.deadline).toBe(45000 + 4950000);
  expect(c.index).toBe(50);
  expect(respond(full, c, 47000, { index: 49 })).toBe(c);
  expect(reconcile(full, a, 4950000).phase).toBe('break');
  expect(reconcile(full, a, 5850000).phase).toBe('second');
  const end = reconcile(full, a, 10800000);
  expect(end.phase).toBe('done');
  expect(end.spent).toBe(9900000);
  expect(valid(full, end)).toBe(true);
  expect(evaluate(full, end).unanswered).toBe(100);
  expect(valid(checkpoint, end)).toBe(false);
  expect(valid(full, { ...a, index: 57 })).toBe(false);
  expect(valid(full, { ...a, picks: [-1, 4] })).toBe(false);
  expect(valid(full, { ...a, deadline: NaN })).toBe(false);
});
it('preserves each half, separates review items and keeps ink out of scoring', () => {
  let r = createRun(full, 10);
  r = respond(full, r, 50, { choice: 0, ink: { note: 'private', marked: ['q0'] } });
  r = respond(full, r, 70, { ink: { strikes: [0] } });
  expect(r.picks[0]).toBe(-1);
  r = respond(full, r, 80, { choice: 0, pad: 'text' });
  expect(r.ink[0]?.strikes).toEqual([]);
  for (const [i, item] of full.items.entries()) {
    if (i === 50) r = lock(full, lock(full, r, 2000), 3000);
    r = respond(full, r, i < 50 ? 1000 : 4000, { index: i });
    r = respond(full, r, i < 50 ? 1100 : 4100, { choice: item.probe ? (item.key + 1) % 4 : item.key });
  }
  const done = lock(full, r, 5000);
  expect(done.ink[0].note).toBe('private');
  expect(done.pad).toBe('text');
  const score = evaluate(full, done);
  expect(score).toMatchObject({ score: 85, correct: 85, total: 85, unanswered: 0 });
  expect(score.priorities.length).toBeGreaterThan(0);
});

it('keeps timeouts in the raw result without inventing study hours for skipped content', () => {
  const start = createRun(full, 0);
  const empty = evaluate(full, reconcile(full, start, 10800000));
  expect(empty).toMatchObject({ unanswered: 100, score: 0, blocks: 0, priorities: [] });
  const marked = respond(full, start, 100, { choice: full.items[0]!.key, guess: true });
  const partial = evaluate(full, reconcile(full, marked, 10800000));
  expect(partial).toMatchObject({ unanswered: 99, correct: 1, uncertain: 1, blocks: 1 });
  expect(partial.priorities).toHaveLength(1);
  expect(partial.priorities[0]).toMatchObject({ missed: 0, shaky: 1, weight: 1 });
});

it('resists choosing a list of factors on punctuation or conjunctions alone', () => {
  for (const cue of [
    (s: string) => (s.match(/[,().%]/g) || []).length,
    (s: string) => Number(/\band\b/i.test(s)),
  ]) {
    // Give tied options equal weight rather than breaking ties with the key.
    const expectedHits = full.items.reduce((total, item) => {
      const values = item.options.map(cue);
      const top = Math.max(...values);
      return total + (values[item.key] === top ? 1 / values.filter((x) => x === top).length : 0);
    }, 0);
    expect(expectedHits).toBeLessThan(33);
  }
});

it('moves every answer explanation with the corresponding option across forms and ordering', () => {
  const items = full.items.concat(checkpoint.items);
  const reasons = new Set<string>();
  for (const item of items) {
    expect(item.reasons).toHaveLength(4);
    expect(item.reasons[item.key]).toBe(item.why);
    for (const [i, reason] of item.reasons.entries()) {
      expect(reason.trim().length).toBeGreaterThan(35);
      expect(reason).not.toMatch(/[;—]/);
      if (i !== item.key) reasons.add(reason);
    }
  }
  expect(reasons.size).toBe(336);
  const rates = full.items.find((x) => x.topic === 'weighted precision')!;
  const byText = (text: string) => rates.reasons[rates.options.indexOf(text)];
  expect(byText('90%')).toContain('recall');
  expect(byText('96%')).toContain('overall accuracy');
  expect(byText('97%')).toContain('specificity');
  const standards = checkpoint.items.find((x) => x.topic === 'scope of a standard')!;
  expect(standards.reasons[standards.options.indexOf('ISO/IEC 22989')]).toContain('terminology');
});
