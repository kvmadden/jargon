// The daily review reminder: what it says and when it is worth sending.
// Pure, and shared by the daily job (api/cron/daily-reminder.ts) and the
// settings screen, so the notification and its preview cannot drift apart.

// The .js ending is on purpose. The daily job runs this file on Vercel as a
// plain ES module, where an import with no file ending does not resolve.
import { MASTERED_CORRECT_MIN, MASTERY_SCORE_MIN } from './lesson-engine.js';

/** Rough time for one review card. Five cards take about two minutes. */
export const REMINDER_MINUTES_PER_TERM = 0.4;

/** When the daily job runs. 13:00 UTC is 8 AM Eastern in winter, 9 AM in summer. */
export const REMINDER_CRON = '0 13 * * *';
export const REMINDER_TIME_LABEL = 'about 8 AM Eastern';

export interface ReminderProgressRow {
  mastery_score: number | null;
  correct_count: number | null;
  next_review_at: string | null;
}

/**
 * How many terms are due for review. The same rule as the "due to review"
 * count on the home screen (`countReviewDue`): mastered, with a review date
 * that has arrived.
 */
export function reminderDueCount(rows: readonly ReminderProgressRow[], now: Date = new Date()): number {
  const at = now instanceof Date && !isNaN(now.getTime()) ? now.getTime() : Date.now();
  let count = 0;
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || !row.next_review_at) continue;
    if ((row.mastery_score ?? 0) < MASTERY_SCORE_MIN || (row.correct_count ?? 0) < MASTERED_CORRECT_MIN) continue;
    const due = new Date(row.next_review_at).getTime();
    if (!isNaN(due) && due <= at) count += 1;
  }
  return count;
}

export function reminderMinutes(due: number): number {
  return Math.max(1, Math.ceil(Math.max(0, due) * REMINDER_MINUTES_PER_TERM));
}

export interface ReminderMessage {
  title: string;
  body: string;
  /** Where a tap on the notification lands. */
  url: string;
}

/**
 * The notification for a learner with `due` terms waiting, or null when
 * nothing is due. No reminder goes out on a day with nothing to review.
 */
export function reminderMessage(due: number): ReminderMessage | null {
  if (typeof due !== 'number' || !isFinite(due) || due < 1) return null;
  const n = Math.floor(due);
  return {
    title: 'jargon',
    body: `${n} ${n === 1 ? 'term' : 'terms'} due, about ${reminderMinutes(n)} min.`,
    url: '/review',
  };
}

/** The push services browsers hand out endpoints for: Apple, Google, Mozilla and Microsoft. */
const PUSH_SERVICE_HOSTS = [/^web\.push\.apple\.com$/, /(^|\.)push\.apple\.com$/, /^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];

/**
 * True when a stored endpoint is an https address at a real push service.
 * The daily job posts to these addresses, so anything else is refused.
 */
export function isPushServiceEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && !url.username && !url.password && PUSH_SERVICE_HOSTS.some((re) => re.test(url.hostname));
  } catch {
    return false;
  }
}
