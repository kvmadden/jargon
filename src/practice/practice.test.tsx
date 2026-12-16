import { workCases } from './range/newCases';
import { careerCases } from './career-cases';
import { appliedEvidenceCases } from './applied-evidence';
import { qualityVariants } from './quality-variants';
import { variantCases } from './variants';
import { customerCases } from './customer';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { guidedProgram } from '../lib/guided-programs';
import { cases, groups, matches, weeks } from './catalog';
import { Question } from './challenge';
import { coverageRows, Exhibit } from './evidence';
import { examCases } from './exams';
import { managedCareCases } from './managed-care';
import { launchCases } from './launch';
import { methodsCases } from './methods';
import { advance, fresh, isCorrect, markMiss, mergePractice, numberValue, preferred, readPractice, savePractice, storageKey } from './progress';
import { qualityCases } from './quality';
import { qualityDepthCases } from './quality-depth';
import { transferCases } from './transfer';
import { systemsCases } from './systems';
import { technologyCases } from './technology';
import type { Challenge, Evidence } from './types';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('practice catalog', () => {
  it('lists each authored case exactly once and orders all seven weeks', () => {
    const source = [...careerCases, ...qualityCases, ...launchCases, ...managedCareCases, ...examCases, ...methodsCases, ...systemsCases, ...technologyCases,
      ...qualityDepthCases, ...qualityVariants, ...variantCases, ...customerCases, ...appliedEvidenceCases, ...transferCases, ...workCases];
    expect(cases.map(c => c.id).sort()).toEqual(source.map(c => c.id).sort());
    expect(new Set(cases.map(c => c.id)).size).toBe(cases.length);
    expect(groups.every(g => g.items.length)).toBe(true);
    expect(cases.filter(c => c.week !== undefined)).toEqual([...weeks, ...managedCareCases]);
    expect([...new Set(weeks.map(c => c.week))]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(weeks.map(c => c.week)).toEqual(weeks.map(c => c.week).sort());
  });

  it.each(cases)('$id links only to its own programs and has usable challenges', c => {
    const terms = c.programIds.flatMap(id => {
      const program = guidedProgram(id);
      expect(program, id).toBeTruthy();
      return program!.modules.flatMap(m => m.termIds);
    });
    for (const id of c.termIds) expect(terms).toContain(id);
    expect(c.id).toMatch(/^[a-z0-9-]+$/);
    expect(c.challenges.length).toBeGreaterThanOrEqual(2);
    for (const text of [c.title, c.topic, c.concept, c.example, c.takeaway]) expect(text.trim()).toBeTruthy();
    for (const q of c.challenges) {
      expect(q.prompt.trim()).toBeTruthy();
      expect(q.hint.trim()).toBeTruthy();
      const exhibit = q.evidence ?? c.evidence;
      expect(exhibit.caption.trim()).toBeTruthy();
      if (exhibit.kind === 'table') {
        expect(exhibit.rows.length).toBeGreaterThan(0);
        for (const row of exhibit.rows) expect(row).toHaveLength(exhibit.headers.length);
      }
      if (q.kind === 'choice') {
        expect(q.choices.length).toBeGreaterThanOrEqual(2);
        expect(q.choices[q.correct]).toBeDefined();
        q.choices.forEach((a, i) => {
          expect(a.text.trim() && a.why.trim()).toBeTruthy();
          expect(isCorrect(q, String(i))).toBe(i === q.correct);
        });
      } else if (q.kind === 'number') {
        expect(q.why.trim()).toBeTruthy();
        expect(isCorrect(q, String(q.answer))).toBe(true);
      } else {
        expect(q.criteria.length).toBeGreaterThan(0);
        expect(q.example.trim()).toBeTruthy();
        expect(isCorrect(q, q.example)).toBe(false);
      }
    }
  });

  it('filters course and term entry points without suggesting unrelated cases', () => {
    const coverage = cases.find(c => c.id === 'coverage')!;
    expect(matches(coverage)).toBe(true);
    expect(matches(coverage, 'payer-pbm')).toBe(true);
    expect(matches(coverage, 'copilot-studio-lab')).toBe(false);
    expect(matches(coverage, undefined, ['unrelated', 'pbm-pdc'])).toBe(true);
    expect(matches(coverage, 'payer-pbm', ['phc-hub-services'])).toBe(false);
    expect(matches(coverage, undefined, [])).toBe(false);
  });
});

describe('responses', () => {
  it('accepts signed decimals and percentages while rejecting blanks, partial numbers and overflow', () => {
    expect(numberValue(' −40 % ')).toBe(-40);
    expect(numberValue('+.25')).toBe(0.25);
    expect(numberValue('0')).toBe(0);
    for (const s of ['', ' ', '.', '-', '5 days', '12%%', '1.2.3', 'Infinity', '9'.repeat(400)]) {
      expect(numberValue(s)).toBeNull();
    }
  });

  it('uses inclusive tolerance and requires an actual number for zero', () => {
    const q: Challenge = { kind: 'number', answer: 0, unit: '%', prompt: 'Change?', hint: 'Subtract', why: 'Equal' };
    expect(isCorrect(q, '')).toBe(false);
    expect(isCorrect(q, '0%')).toBe(true);
    expect(isCorrect({ ...q, unit: 'records' }, '0%')).toBe(false);
    expect(isCorrect(q, '0.01')).toBe(false);
    expect(isCorrect({ ...q, tolerance: 0.25 }, '-.25')).toBe(true);
    expect(isCorrect({ ...q, tolerance: 0.25 }, '.251')).toBe(false);
  });

  it('uses question evidence and the selected distractor’s feedback, then retains the miss on correction', () => {
    const onMiss = vi.fn();
    const onNext = vi.fn();
    const q: Challenge = {
      kind: 'choice', prompt: 'Which source?', hint: 'Check the date.', correct: 0,
      evidence: { kind: 'flow', caption: 'Current data', steps: ['Today'] },
      choices: [{ text: 'New', why: 'Current source' }, { text: 'Old', why: 'Outdated source' }],
    };
    render(<Question q={q} evidence={{ kind: 'flow', caption: 'Old data', steps: ['Yesterday'] }}
      last={false} onMiss={onMiss} onNext={onNext} />);
    expect(screen.queryByText('Old data')).toBeNull();
    expect(screen.getByText('Current data')).toBeTruthy();
    const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    fireEvent.click(screen.getByRole('radio', { name: 'Old' }));
    click('check my answer');
    expect(screen.getByText('Outdated source')).toBeTruthy();
    expect(onNext).not.toHaveBeenCalled();
    click('try again');
    fireEvent.click(screen.getByRole('radio', { name: 'New' }));
    click('check my answer');
    click('next question →');
    expect(onMiss).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledWith(true);
  });
});

describe('practice progress', () => {
  const [first, second, third] = cases;

  it('keeps work on other cases from a second tab, with newer progress taking precedence', () => {
    const a = { ...fresh(), cursor: 1, updated: 10 };
    const b = { ...fresh(), done: true, updated: 20 };
    const c = { ...fresh(), missed: [0], updated: 30 };
    expect(mergePractice({ a, b, c }, { a: b, c: a, d: b })).toEqual({ a: b, b, c, d: b });
  });

  it('round trips each learner’s progress independently', () => {
    const a = { [first.id]: { ...fresh(), updated: 42, cursor: 1, missed: [0] } };
    const b = { [first.id]: { ...fresh(), done: true } };
    expect(savePractice('a', a)).toBe(true);
    expect(readPractice('b', cases)).toEqual({});
    expect(savePractice('b', b)).toBe(true);
    expect(readPractice('a', cases)).toEqual(a);
    expect(readPractice('b', cases)).toEqual(b);
    expect(readPractice('a', [second])).toEqual({});
  });

  it('recovers from malformed storage, drops obsolete records and validates missed indexes', () => {
    localStorage.setItem(storageKey('a'), '{');
    expect(readPractice('a', cases)).toEqual({});
    localStorage.setItem(storageKey('a'), JSON.stringify({
      [first.id]: { ...fresh(), missed: [1, 1, -1, 0.5, '0', 0, first.challenges.length], done: 'true', draft: 'discard' },
      [second.id]: { ...fresh(), cursor: second.challenges.length },
      [third.id]: { ...fresh(), updated: null },
      removed: fresh(),
    }));
    expect(readPractice('a', cases)).toEqual({ [first.id]: { ...fresh(), missed: [1, 0] } });
  });

  it('reports unavailable storage without throwing', () => {
    vi.stubGlobal('localStorage', { getItem() { throw Error(); }, setItem() { throw Error(); }, clear() {} });
    expect(readPractice('a', cases)).toEqual({});
    expect(savePractice('a', {})).toBe(false);
  });

  it('queues each miss once and clears it only on a clean pass', () => {
    const missed = markMiss(markMiss(fresh(), 0), 0);
    const partial = advance(missed, 0, 2, false, true);
    expect(partial).toMatchObject({ cursor: 1, done: false, missed: [0] });
    const retry = advance(partial, 0, 2, true, false);
    expect(retry).toMatchObject({ cursor: 1, done: false, missed: [] });
    const completed = advance(partial, 1, 2, false, true);
    expect(completed).toMatchObject({ cursor: 0, done: true, missed: [0, 1] });
    const again = advance(completed, 1, 2, true, true);
    expect(again.missed).toEqual([0, 1]);
    expect(advance(again, 0, 2, true, false)).toMatchObject({ cursor: 0, done: true, missed: [1] });
    expect(partial.missed).toEqual([0]);
  });

  it('prefers recent unfinished work, then new cases, then missed work within the selected pool', () => {
    const pool = [first, second, third];
    const done = { ...fresh(), done: true };
    const pending = { ...done, missed: [0], updated: 30 };
    const progress = { [first.id]: pending, [second.id]: { ...fresh(), updated: 10 }, [third.id]: { ...fresh(), updated: 20 } };
    expect(preferred(pool, progress)).toBe(third);
    expect(preferred([first, second], progress)).toBe(second);
    expect(preferred(pool, { [first.id]: pending })).toBe(second);
    expect(preferred([first, second], { [first.id]: pending, [second.id]: done })).toBe(first);
    expect(preferred([first], { [first.id]: done })).toBeUndefined();
    expect(preferred([], progress)).toBeUndefined();
  });
});

describe('coverage timeline', () => {
  it('moves an early refill forward without counting gaps or extending beyond the window', () => {
    const data: Evidence = { kind: 'timeline', days: 100, fills: [[1, 30], [24, 30], [76, 30]], caption: 'Refills' };
    const rows = coverageRows(data, true);
    expect(rows.map(r => [r.start, r.end])).toEqual([[1, 30], [31, 60], [76, 100]]);
    expect(rows.reduce((sum, r) => sum + r.end - r.start + 1, 0)).toBe(85);
    expect(coverageRows(data, false)[1]).toMatchObject({ start: 24, end: 53 });
  });

  it('switches between observed and adjusted ranges in the worked example', () => {
    render(<Exhibit data={cases.find(c => c.id === 'coverage')!.evidence} />);
    expect(screen.getByText('days 8–17')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'carry overlap forward' }));
    expect(screen.getByText('days 11–20')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'as filled' }));
    expect(screen.getByText('days 8–17')).toBeTruthy();
  });
});
