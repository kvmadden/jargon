import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { AigpShortExam } from './AigpShortExam';
import { AigpStudy } from './AigpStudy';
import { AigpTimedExam } from './AigpTimedExam';
import { aigpShortExam, aigpShortExamFacts, aigpShortSets, scoreAigpShortSet, shortExamDomains } from './short-exam';
import { aigpTimedExam, aigpTimedExamFacts, scoreAigpTimedExam, timedExamCompetencies } from './timed-exam';

afterEach(() => { cleanup(); localStorage.clear(); });

it('has 100 original timed items across all four domains and 13 competencies', () => {
  expect(aigpTimedExam).toHaveLength(100);
  expect(aigpTimedExamFacts.questions).toBe(100);
  expect(aigpTimedExamFacts.minutes).toBe(165);
  expect(aigpTimedExamFacts.label).toMatch(/not an official IAPP exam/);
  expect(new Set(aigpTimedExam.map(item => item.id)).size).toBe(100);
  expect(timedExamCompetencies().sort()).toEqual([
    'I.A', 'I.B', 'I.C', 'II.A', 'II.B', 'II.C', 'II.D', 'III.A', 'III.B', 'III.C', 'IV.A', 'IV.B', 'IV.C',
  ]);
  expect(new Set(aigpTimedExam.map(item => item.domain))).toEqual(new Set(['I', 'II', 'III', 'IV']));
  for (const item of aigpTimedExam) {
    expect(item.options).toHaveLength(4);
    expect(item.answer).toBeGreaterThanOrEqual(0);
    expect(item.answer).toBeLessThan(4);
    expect(item.explanation.length).toBeGreaterThan(40);
    expect(item.source.startsWith('https://')).toBe(true);
    expect(item.prompt).not.toMatch(/official IAPP exam item/i);
  }
});

it('scores unanswered items as incorrect and reports domain totals', () => {
  const first = aigpTimedExam[0]!;
  const score = scoreAigpTimedExam({ [first.id]: first.answer });
  expect(score.correct).toBe(1);
  expect(score.answered).toBe(1);
  expect(score.total).toBe(100);
  expect(score.domains.reduce((sum, row) => sum + row.total, 0)).toBe(100);
});

it('starts a timed set, records an answer, and shows explanations after submit', () => {
  render(<AigpTimedExam user="learner" onLeave={() => undefined} />);
  expect(screen.getByText(/not an official IAPP exam/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'start timed practice' }));
  expect(screen.getByText(/time left/)).toBeTruthy();
  const first = aigpTimedExam[0]!;
  fireEvent.click(screen.getByLabelText(first.options[first.answer]!));
  fireEvent.click(screen.getByRole('button', { name: 'submit practice set' }));
  expect(screen.getByRole('status').textContent).toMatch(/1 correct of 100/);
  expect(screen.getByText(first.explanation)).toBeTruthy();
});

it('opens the timed set from the AIGP study path', () => {
  render(<MemoryRouter initialEntries={['/practice?q=AIGP']}><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'timed 100-question practice' }));
  expect(screen.getByRole('heading', { name: 'timed 100-question practice' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'start timed practice' })).toBeTruthy();
});

it('has four original 5-question short sets covering all four domains, with an 8-minute timer', () => {
  expect(aigpShortSets).toHaveLength(4);
  expect(aigpShortExamFacts.questionsPerSet).toBe(5);
  expect(aigpShortExamFacts.sets).toBe(4);
  expect(aigpShortExamFacts.minutes).toBe(8);
  expect(aigpShortExamFacts.label).toMatch(/not an official IAPP exam/);
  expect(aigpShortExam).toHaveLength(20);
  expect(new Set(aigpShortExam.map(item => item.id)).size).toBe(20);
  expect(shortExamDomains().sort()).toEqual(['I', 'II', 'III', 'IV']);
  const longPrompts = new Set(aigpTimedExam.map(item => item.prompt));
  for (const set of aigpShortSets) {
    expect(set.items).toHaveLength(5);
    expect(new Set(set.items.map(item => item.domain)).size).toBeGreaterThanOrEqual(4);
  }
  for (const item of aigpShortExam) {
    expect(item.options).toHaveLength(4);
    expect(item.answer).toBeGreaterThanOrEqual(0);
    expect(item.answer).toBeLessThan(4);
    expect(item.explanation.length).toBeGreaterThan(40);
    expect(item.source.startsWith('https://')).toBe(true);
    expect(item.prompt).not.toMatch(/official IAPP exam item/i);
    expect(longPrompts.has(item.prompt)).toBe(false);
  }
  expect(aigpTimedExam).toHaveLength(100);
});

it('scores unanswered short items as incorrect and reports domain totals', () => {
  const set = aigpShortSets[0]!;
  const first = set.items[0]!;
  const score = scoreAigpShortSet(set.items, { [first.id]: first.answer });
  expect(score.correct).toBe(1);
  expect(score.answered).toBe(1);
  expect(score.total).toBe(5);
  expect(score.domains.reduce((sum, row) => sum + row.total, 0)).toBe(5);
});

it('starts a short set, records an answer, and shows explanations after submit', () => {
  render(<MemoryRouter initialEntries={['/practice?q=AIGP&set=short&n=1']}><AigpShortExam user="learner" onLeave={() => undefined} /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'short set 1' })).toBeTruthy();
  expect(screen.getByText(/not an official IAPP exam/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'start short practice' }));
  expect(screen.getByText(/time left/)).toBeTruthy();
  expect(screen.getByRole('heading', { name: /question 1 of 5/ })).toBeTruthy();
  const first = aigpShortSets[0]!.items[0]!;
  fireEvent.click(screen.getByLabelText(first.options[first.answer]!));
  fireEvent.click(screen.getByRole('button', { name: 'submit practice set' }));
  expect(screen.getByRole('status').textContent).toMatch(/1 correct of 5/);
  expect(screen.getByText(first.explanation)).toBeTruthy();
});

it('opens the short sets from the AIGP study path and from the direct route', () => {
  render(<MemoryRouter initialEntries={['/practice?q=AIGP']}><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'short 5-question practice' }));
  expect(screen.getByRole('heading', { name: 'short 5-question practice' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'short set 1' })).toBeTruthy();
  cleanup();
  render(<MemoryRouter initialEntries={['/practice?q=AIGP&set=short']}><AigpStudy user="learner" /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'short 5-question practice' })).toBeTruthy();
});
