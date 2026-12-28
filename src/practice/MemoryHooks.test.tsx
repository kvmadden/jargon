import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { aigpLessons } from './aigp/lessons';
import { cphqLessons } from './cphq-lessons';
import { AigpStudy } from './aigp/AigpStudy';
import { saveCertStudy } from './aigp/progress';
import {
  memoryHooks,
  memoryHookFor,
  memoryHooksForIdentifiers,
  memoryHooksForTrack,
} from './memory-hooks';
import {
  dueMemoryHooks,
  readMemoryHookPrefs,
  recordMemoryHookReview,
} from './memory-hooks-store';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('gives every AIGP and CPHQ lesson identifier a complete memory hook with contrast, forward/reverse recall, and backup hook', () => {
  for (const lesson of [...aigpLessons, ...cphqLessons]) {
    expect(lesson.identifiers.length, lesson.id).toBeGreaterThan(0);
    const hooks = memoryHooksForIdentifiers(lesson.identifiers);
    expect(hooks.length, lesson.id).toBeGreaterThan(0);
    for (const id of lesson.identifiers) {
      const hook = memoryHookFor(id);
      expect(hook, `missing memory hook for ${id} in ${lesson.id}`).toBeTruthy();
      expect(hook!.primaryHook.trim().length).toBeGreaterThan(8);
      expect(hook!.fallbackHook.trim().length).toBeGreaterThan(8);
      expect(hook!.fallbackHook).not.toBe(hook!.primaryHook);
      expect(hook!.visual.trim().length).toBeGreaterThan(8);
      expect(['invented', 'real']).toContain(hook!.origin);
      expect(['invented', 'real']).toContain(hook!.fallbackOrigin);
      expect(hook!.contrast.length).toBeGreaterThan(0);
      expect(hook!.forwardPrompt.trim().length).toBeGreaterThan(5);
      expect(hook!.forwardAnswer.trim().length).toBeGreaterThan(3);
      expect(hook!.reversePrompt.trim().length).toBeGreaterThan(5);
      expect(hook!.reverseAnswer.trim().length).toBeGreaterThan(1);
    }
  }

  // Exact learner-requested anchors stay intact and explicitly labeled as invented.
  const iso42001 = memoryHookFor('ISO/IEC 42001');
  const iso42005 = memoryHookFor('ISO/IEC 42005');
  expect(iso42001?.primaryHook.toLowerCase()).toContain('one in charge');
  expect(iso42001?.origin).toBe('invented');
  expect(iso42005?.primaryHook.toLowerCase()).toContain('five fingers');
  expect(iso42005?.origin).toBe('invented');

  // CPHQ covers chart selection, statistical formulas, and quality frameworks.
  for (const id of ['p-chart', 'np-chart', 'c-chart', 'u-chart', 't-test', 'PDC', 'RPN', 'NNT', 'DMAIC', 'DMADV', 'PDSA', 'FMEA', 'RCA']) {
    expect(memoryHookFor(id), `missing CPHQ hook for ${id}`).toBeTruthy();
  }
  expect(memoryHooksForTrack('aigp').length).toBeGreaterThanOrEqual(15);
  expect(memoryHooksForTrack('cphq').length).toBeGreaterThanOrEqual(20);
  expect(memoryHooks.every(h => !/[;\u2014]/.test([h.primaryHook, h.fallbackHook, h.visual, ...h.contrast.flat()].join(' ')))).toBe(true);
});

it('renders labeled invented memory hooks in AIGP standards lesson, switches to backup hook, and saves per-user edits', () => {
  saveCertStudy('learner', { version: 1, track: 'aigp', minutes: 120, lessonId: 'standards', stage: 'teach', updated: Date.now() });
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);

  const section = screen.getByRole('region', { name: /memory hooks/i });
  expect(within(section).getByText(/number ONE in charge/i)).toBeTruthy();
  expect(within(section).getByText(/five fingers leave an impact/i)).toBeTruthy();
  expect(within(section).getAllByText(/invented memory hook/i).length).toBeGreaterThan(0);

  // Switch ISO/IEC 42001 to its backup hook.
  const card42001 = within(section).getByRole('article', { name: /ISO\/IEC 42001/i });
  fireEvent.click(within(card42001).getByRole('button', { name: /try backup hook/i }));
  expect(within(card42001).queryByText(/number ONE in charge/i)).toBeNull();
  expect(within(card42001).getByText(memoryHookFor('ISO/IEC 42001')!.fallbackHook)).toBeTruthy();

  // Edit hook and verify per-user persistence without leaking to another user.
  fireEvent.click(within(card42001).getByRole('button', { name: /edit hook/i }));
  const input = within(card42001).getByLabelText(/your memory hook/i);
  fireEvent.change(input, { target: { value: '42001 is boss one running the AI program' } });
  fireEvent.click(within(card42001).getByRole('button', { name: /save hook/i }));
  expect(within(card42001).getByText('42001 is boss one running the AI program')).toBeTruthy();
  expect(within(card42001).getByText(/your custom hook/i)).toBeTruthy();

  expect(readMemoryHookPrefs('learner')['iso-42001']?.customHook).toBe('42001 is boss one running the AI program');
  expect(readMemoryHookPrefs('other')['iso-42001']).toBeUndefined();
});

it('runs forward and reverse unaided recall, surfaces the backup hook on a miss, and schedules delayed retrieval', () => {
  saveCertStudy('learner', { version: 1, track: 'cphq', minutes: 120, lessonId: 'cphq-spc', stage: 'teach', updated: Date.now() });
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);

  const section = screen.getByRole('region', { name: /memory hooks/i });
  const cardPChart = within(section).getByRole('article', { name: /p-chart/i });
  fireEvent.click(within(cardPChart).getByRole('button', { name: /test recall/i }));

  // Forward prompt hides the answer until revealed.
  const pHook = memoryHookFor('p-chart')!;
  expect(within(cardPChart).getByText(pHook.forwardPrompt)).toBeTruthy();
  expect(within(cardPChart).queryByText(pHook.forwardAnswer)).toBeNull();

  fireEvent.click(within(cardPChart).getByRole('button', { name: /reveal answer/i }));
  expect(within(cardPChart).getByText(pHook.forwardAnswer)).toBeTruthy();
  fireEvent.click(within(cardPChart).getByRole('button', { name: /got it/i }));

  // Moves to reverse prompt (meaning -> identifier) and hides the identifier until revealed.
  expect(within(cardPChart).getByText(pHook.reversePrompt)).toBeTruthy();
  expect(within(cardPChart).queryByText(pHook.reverseAnswer)).toBeNull();
  fireEvent.click(within(cardPChart).getByRole('button', { name: /reveal answer/i }));
  expect(within(cardPChart).getAllByText(pHook.reverseAnswer).length).toBeGreaterThanOrEqual(1);

  // Marking missed automatically switches to the backup hook and schedules an early re-check.
  fireEvent.click(within(cardPChart).getByRole('button', { name: /missed/i }));
  expect(within(cardPChart).getByText(pHook.fallbackHook)).toBeTruthy();
  const saved = readMemoryHookPrefs('learner')['p-chart'];
  expect(saved?.useFallback).toBe(true);
  expect(saved?.misses).toBe(1);
  expect(typeof saved?.dueAt).toBe('number');
});

it('tracks delayed retrieval due items across sessions and keeps lesson recall stage free of answer leaks', () => {
  const now = 1_800_000_000_000;
  recordMemoryHookReview('learner', 'iso-42001', { remembered: false, now });
  expect(dueMemoryHooks('learner', 'aigp', now + 1000)).toEqual([]);
  expect(dueMemoryHooks('learner', 'aigp', now + 10 * 60 * 1000).map(h => h.id)).toContain('iso-42001');

  // When a hook IS due, AigpStudy surfaces a delayed retrieval prompt on teach stage.
  saveCertStudy('learner', { version: 1, track: 'aigp', minutes: 120, lessonId: 'organizations', stage: 'teach', updated: now });
  recordMemoryHookReview('learner', 'iso-42001', { remembered: false, now: Date.now() - 10 * 60 * 1000 });
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  expect(screen.getByText(/due for delayed recall/i)).toBeTruthy();

  // Entering lesson recall stage still withholds answer cues.
  fireEvent.click(screen.getByRole('button', { name: /recall without looking/i }));
  expect(screen.queryByRole('region', { name: /memory hooks/i })).toBeNull();
});
