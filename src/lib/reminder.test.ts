import { describe, expect, it } from 'vitest';
import { isPushServiceEndpoint, reminderDueCount, reminderMessage, reminderMinutes } from './reminder';
import { countReviewDue } from './lesson-engine';
import type { TermRow, UserProgressRow } from './database.types';

const now = new Date('2026-12-08T13:00:00Z');
const row = (over: Partial<UserProgressRow>) =>
  ({ mastery_score: 0.9, correct_count: 4, next_review_at: '2026-12-01T00:00:00Z', ...over }) as UserProgressRow;

describe('reminderDueCount', () => {
  it('counts mastered terms whose review date has arrived', () => {
    const rows = [
      row({}),
      row({ next_review_at: '2026-12-08T13:00:00Z' }),
      row({ next_review_at: '2026-12-09T00:00:00Z' }), // not yet
      row({ mastery_score: 0.2 }), // not mastered
      row({ correct_count: 1 }), // not mastered
      row({ next_review_at: null }),
      row({ next_review_at: 'not a date' }),
    ];
    expect(reminderDueCount(rows, now)).toBe(2);
  });

  it('agrees with the home screen count on the same rows', () => {
    const rows = [
      row({ term_id: 'a' }),
      row({ term_id: 'b', next_review_at: '2027-01-01T00:00:00Z' }),
      row({ term_id: 'c', mastery_score: 0.1 }),
      row({ term_id: 'd', correct_count: 0 }),
      row({ term_id: 'e', next_review_at: '2026-12-08T12:59:59Z' }),
    ];
    const terms = rows.map((r) => ({ id: r.term_id }) as TermRow);
    const byId = Object.fromEntries(rows.map((r) => [r.term_id, r]));
    expect(reminderDueCount(rows, now)).toBe(countReviewDue(terms, byId, now));
  });

  it('survives junk', () => {
    expect(reminderDueCount(null as never, now)).toBe(0);
    expect(reminderDueCount([null as never, row({})], new Date('nope'))).toBeGreaterThanOrEqual(0);
  });
});

describe('reminderMessage', () => {
  it('says how many terms and about how long', () => {
    expect(reminderMessage(12)).toEqual({ title: 'jargon', body: '12 terms due, about 5 min.', url: '/review' });
    expect(reminderMessage(1)!.body).toBe('1 term due, about 1 min.');
    expect(reminderMessage(5)!.body).toBe('5 terms due, about 2 min.');
  });

  it('sends nothing when nothing is due', () => {
    for (const n of [0, -1, NaN, Infinity]) expect(reminderMessage(n)).toBeNull();
  });

  it('never promises less than a minute', () => {
    expect(reminderMinutes(0)).toBe(1);
    expect(reminderMinutes(100)).toBe(40);
  });

  it('keeps the house style: lowercase, no exclamation, no semicolon or em dash', () => {
    const { body } = reminderMessage(7)!;
    expect(body).toBe(body.toLowerCase());
    expect(body).not.toMatch(/[!;—]/);
  });
});

describe('isPushServiceEndpoint', () => {
  it('accepts the push services browsers use', () => {
    for (const url of [
      'https://web.push.apple.com/QGk3abc',
      'https://fcm.googleapis.com/fcm/send/abc',
      'https://updates.push.services.mozilla.com/wpush/v2/abc',
      'https://db5p.notify.windows.com/w/?token=abc',
    ]) expect(isPushServiceEndpoint(url)).toBe(true);
  });

  it('refuses everything else', () => {
    for (const url of [
      'https://push.example/a',
      'http://web.push.apple.com/a',
      'https://web.push.apple.com.evil.example/a',
      'https://evil.example/web.push.apple.com',
      'https://user:pass@fcm.googleapis.com/a',
      'https://169.254.169.254/latest',
      'not a url',
      '',
    ]) expect(isPushServiceEndpoint(url)).toBe(false);
  });
});
