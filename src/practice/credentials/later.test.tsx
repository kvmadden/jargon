import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Study from './Study';
import { courses, sections, studyTracks, home } from './catalog';
import { questions, assignReviews, nextReview } from './later';
import { readMark, saveMark } from './saves';
import { answerRound, localDay, dueDay } from '../recall';

const now = new Date(2026, 11, 20, 20).getTime();
const user = 'later-reader';
const day = (n: number) => new Date(2026, 11, 20 + n, 7).getTime();
const group = courses.AIGP.chapters[0]!;
const seen = group.cards.map((c) => c.id);
const start = () =>
  render(
    <MemoryRouter initialEntries={[home]}>
      <Study user={user} offline />
    </MemoryRouter>,
  );
const hit = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  localStorage.clear();
  vi.setSystemTime(now);
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

describe('returning to a chapter later', () => {
  it('uses three different questions tied to specific pages in each chapter', () => {
    for (const track of studyTracks) {
      for (const chapter of courses[track].chapters) {
        const text = questions[track][chapter.cards[0]!.id]!;
        expect(text?.length).toBe(3);
        expect(new Set(text.map((row) => row[1])).size).toBe(3);
        for (const [id, prompt, answer] of text) {
          expect(
            chapter.cards.some((c) => c.id === id),
            track + ' ' + id,
          ).toBe(true);
          expect(prompt.length).toBeGreaterThan(18);
          expect(answer.length).toBeGreaterThan(25);
          expect(answer).not.toMatch(/[;—]/);
        }
      }
    }
  });
  it('only schedules a complete chapter once and waits for the right calendar day', () => {
    const a = assignReviews('AIGP', {}, seen.slice(1), now, false);
    expect(Object.keys(a)).toHaveLength(0);
    const b = assignReviews('AIGP', a, seen, now, false);
    expect(Object.keys(b)).toEqual(['label']);
    expect(dueDay(b.label!)).toBe(localDay(now) + 2);
    expect(assignReviews('AIGP', b, seen, day(2), true)).toEqual(b);
    const r = answerRound(b.label!, false, localDay(day(2)));
    expect(r.left).toEqual([1, 2, 0]);
    expect(dueDay(r)).toBe(localDay(day(3)));
    expect(answerRound(r, true, localDay(day(2)))).toEqual(r);
  });
  it('schedules a hint for tomorrow and hides every cover and source during a later attempt', () => {
    const m = readMark(user, 'AIGP');
    const withReview = {
      ...m,
      id: sections.AIGP[seen.length]!.card.id,
      seen,
      rounds: assignReviews('AIGP', {}, seen, now, true),
    };
    expect(saveMark(user, 'AIGP', withReview, m)).toBe('saved');
    expect(nextReview({ AIGP: withReview }, day(1))?.due).toBe(localDay(day(1)));
    start();
    expect(screen.queryByRole('button', { name: /from memory/i })).toBeNull();
    cleanup();
    vi.setSystemTime(day(1));
    const { container } = start();
    hit(/from memory/i);
    expect(container.querySelector('.std-book,.lr-track,.std-symbol,.identifier-entry,a[href^="http"]')).toBeNull();
    expect(screen.queryByText(/42001/)).toBeNull();
    hit(/see the answer/i);
    expect(screen.getByText(/42001/)).toBeTruthy();
    hit(/needed help/i);
    expect(readMark(user, 'AIGP').rounds.label?.retry).toBe(true);
    expect(readMark(user, 'AIGP').id).toBe(withReview.id);
    expect(readMark(user, 'AIGP').readAt).toBe(withReview.readAt);
    expect(readMark('other', 'AIGP').rounds).toEqual({});
    cleanup();
    start();
    expect(screen.queryByRole('button', { name: /from memory/i })).toBeNull();
  });
});
