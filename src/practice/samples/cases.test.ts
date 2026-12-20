import { expect, it } from 'vitest';
import { samplesByTopic } from './cases';

// Independent answer key tied to the intended reasoning, never to the
// rendered letter. A moved answer still needs its own explanation.
const expected = {
  systems: [/each original order ID/, /quantity with three/, /17 · 17 · 18/, /total refunded/, /report IDs/, /one posting/],
  CPHQ: [/Lab B only/, /Met the target, check/, /Missed the target and stayed/, /on the new limit/,
    /second audit only/, /target line alone/, /8% to 32%/, /possible causes/],
  AIGP: [/24 ÷ 30/, /Precision of 75%/, /Precision falls and recall rises/, /A, which reaches/, /recall rose too/],
  PMP: [/Over budget and behind/, /CPI 0.90 · SPI 1.20/, /32,000/, /80% of the value due/],
  CSPO: [/one visit/, /all cases that started/, /Product Owner/, /Watch members/],
};
it('asks distinct questions with an explanation for each plausible error', () => {
  for (const [track, keys] of Object.entries(expected)) {
    const rows = samplesByTopic[track as keyof typeof expected];
    expect(rows.length).toBe(keys.length);
    expect(new Set(rows.map(q => q.prompt)).size).toBe(keys.length);
    expect(new Set(rows.map(q => q.answer)).size).toBeGreaterThanOrEqual(3);
    for (const [index, q] of rows.entries()) {
      expect(q.choices[q.answer][0]).toMatch(keys[index]);
      expect(new Set(q.choices.map(c => c[0])).size).toBe(q.choices.length);
      expect(new Set(q.choices.map(c => c[1])).size).toBe(q.choices.length);
      expect(q.choices.every(c => c[1].length > 30)).toBe(true);
      expect(JSON.stringify(q)).not.toMatch(/[;\u2014]/);
    }
  }
  const all = Object.values(samplesByTopic).flat();
  expect(all.filter(q => q.choices.every((c, i) => i === q.answer || c[0].length < q.choices[q.answer][0].length)).length)
    .toBeLessThan(all.length / 2);
});
