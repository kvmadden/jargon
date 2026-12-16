import { pathCases, pathIds } from './paths';
import { describe, expect, it } from 'vitest';
import { GUIDED_PROGRAM_IDS } from '../../lib/guided-programs';
import { cases, matches } from '../catalog';
import { question, scenarios } from '../analytics/questions';
import {
  attempts, chooseTopic, domainSummary, readHistory, record, saveHistory, topics, variants, type History,
} from '../analytics/sequence';
import { bank } from './bank';
import type { Model } from './model';
import { models } from './models';
import { caseByKey, catalogAreas, concept, inScope, weave } from './registry';

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
const all = weave(catalogAreas);

function checkModel(id: string, model: Model) {
  expect(model.ask.trim(), id).toBeTruthy();
  if (model.kind === 'gate') {
    for (const [label, a, b] of [model.a, model.b]) {
      expect([label, a, b].every(s => s.trim()), id).toBe(true);
      expect(normalize(a), id).not.toBe(normalize(b));
    }
    expect(model.results, id).toHaveLength(4);
    expect(model.lanes, id).toHaveLength(4);
    expect(new Set(model.lanes), id).toEqual(new Set([0, 1]));
    for (const [outcome, note] of model.results) {
      expect(outcome.trim().length, id).toBeGreaterThan(0);
      expect(outcome.length, id).toBeLessThanOrEqual(18);
      expect(note.trim(), id).toBeTruthy();
    }
  } else {
    expect(model.points.length, id).toBeGreaterThanOrEqual(4);
    expect(model.points.flat().every(Number.isFinite), id).toBe(true);
    expect(model.points.every(([x], i) => !i || x > model.points[i - 1][0]), id).toBe(true);
    expect(new Set(model.points.map(([, y]) => y)).size, id).toBeGreaterThan(1);
    if (model.reference !== undefined) expect(Number.isFinite(model.reference), id).toBe(true);
    expect([model.label, model.result, model.note].every(s => s.trim()), id).toBe(true);
  }
}

describe('practice across the catalog', () => {
  it('maps every case once and gives each non-CPHQ topic a usable model', () => {
    expect(cases).toHaveLength(100);
    expect(GUIDED_PROGRAM_IDS).toHaveLength(7);
    expect(caseByKey.size).toBe(cases.length);
    expect(all.slice().sort()).toEqual([...caseByKey.keys()].sort());
    expect(Object.keys(bank)).toHaveLength(79);
    expect(Object.keys(models).sort()).toEqual(Object.keys(bank).sort());
    expect([...topics, ...Object.keys(bank)].sort()).toEqual(all.slice().sort());
    for (const [id, model] of Object.entries(models)) checkModel(id, model);
  });

  it('checks both length shortcuts across the applied bank with fractional credit for ties', () => {
    const rows = all.flatMap(t => scenarios(t));
    for (const metric of [(s: string) => s.length, (s: string) => normalize(s).split(' ').length]) {
      for (const extreme of [Math.max, Math.min]) {
        let hits = 0;
        for (const [,choices,correct] of rows) {
          const sizes = choices.map(metric);
          const pick = extreme(...sizes);
          if (sizes[correct] === pick) hits += 1 / sizes.filter(n => n === pick).length;
        }
        expect(hits / rows.length).toBeLessThan(.31);
      }
    }
  });

  it('keeps 800 distinct decisions and their rationales aligned across shuffled passes', () => {
    const prompts = new Set<string>();
    for (const t of all) {
      const rows = scenarios(t);
      expect(rows, t).toHaveLength(8);
      rows.forEach(([prompt, choices, key, why], i) => {
        expect(normalize(prompt), t).toBeTruthy();
        expect(prompts.has(normalize(prompt)), prompt).toBe(false);
        prompts.add(normalize(prompt));
        expect(choices, prompt).toHaveLength(4);
        expect(new Set(choices.map(normalize)).size, prompt).toBe(4);
        expect(choices.every(s => s.trim()) && !!choices[key] && !!why.trim(), prompt).toBe(true);
        for (const n of [i, i + variants]) {
          const q = question(t, n);
          expect([...q.choices].sort(), t).toEqual([...choices].sort());
          expect([q.prompt, q.choices[q.correct], q.why], t).toEqual([prompt, choices[key], why]);
        }
      });
    }
    expect(prompts.size).toBe(800);
  });

  it('does not repeat a prompt while a fresh one remains in the mixed catalog', () => {
    let history: History = {};
    const seen = new Set<string>();
    for (let i = 0; i < all.length * variants; i++) {
      const t = chooseTopic(history, all);
      seen.add(question(t, history[t]?.count ?? 0).prompt);
      history = record(history, t, i % 5 !== 0, i % 7 === 0);
    }
    expect(seen.size).toBe(800);
    const areas = domainSummary(history, catalogAreas);
    expect(areas.every(a => a.total === a.seen)).toBe(true);
    expect(areas.reduce((sum, a) => sum + a.right, 0)).toBe(640);
  });

  it.each(pathIds)('offers a usable set of related cases for %s', id => {
    const ids = pathCases(id);
    expect(ids.length).toBeGreaterThan(1);
    expect(weave(inScope(ids))).toHaveLength(ids.length);
  });

  it.each(GUIDED_PROGRAM_IDS)('keeps mixed practice inside %s even with a due question elsewhere', program => {
    const ids = cases.filter(c => matches(c, program)).map(c => c.id);
    const scope = inScope(ids);
    const pool = weave(scope);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.slice().sort()).toEqual(ids.map(concept).sort());
    const outside = all.find(t => !pool.includes(t))!;
    let history = record({}, outside, false, false);
    const seen = new Set<string>();
    for (let i = 0; i < pool.length * variants; i++) {
      const t = chooseTopic(history, pool);
      expect(pool).toContain(t);
      seen.add(question(t, history[t]?.count ?? 0).prompt);
      history = record(history, t, true, false);
    }
    expect(seen.size).toBe(pool.length * variants);
    expect(attempts(history, pool)).toBe(seen.size);
    expect(domainSummary(history, scope).every(a => a.seen === a.right && !a.review.length)).toBe(true);
    expect(history[outside]?.revisit).toBe(true);
  });

  it('restores one mixed history without changing the CPHQ review or leaking to another learner', () => {
    const history = record(record({}, 'orders', false, false), 'exam-fhir', true, true);
    try {
      expect(saveHistory('catalog-test', history)).toBe(true);
      const restored = readHistory('catalog-test');
      expect(restored).toEqual(history);
      expect(readHistory('other-test')).toEqual({});
      expect(domainSummary(restored).flatMap(d => d.review)).toEqual(['orders']);
      const scope = inScope(['exam-fhir']);
      expect(domainSummary(restored, scope)[0]).toMatchObject({ seen: 1, right: 1, review: ['exam-fhir'] });
    } finally {
      localStorage.clear();
    }
  });
});
