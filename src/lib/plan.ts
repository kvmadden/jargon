// The plan: a goal is a course plus a date.
//
// Goals live on the device (localStorage, keyed by user) because the database
// has no plan column yet and this pass makes no schema change. A goal's own
// name ("the next interview") is typed by the learner and never leaves the
// device, so nothing personal is baked into the repo or the public export.
//
// Everything here is pure except loadGoals / saveGoals.

import { GUIDED_PROGRAMS, asGuidedProgramId, type GuidedProgramId } from './guided-programs';
import { LESSON_SIZE } from './lesson-engine';

export interface PlanGoal {
  id: string;
  programId: GuidedProgramId;
  /** The learner's own name for the goal. Null shows the course title. */
  name: string | null;
  /** YYYY-MM-DD, or null when no date is set yet. */
  targetDate: string | null;
  /** YYYY-MM-DD the goal was added. Pace is measured from here. */
  startedOn: string;
  /** Terms already mastered when the goal was added. */
  startMastered: number;
  source: 'you' | 'ascent';
}

export type GoalState = 'done' | 'no-date' | 'overdue' | 'behind' | 'on-pace';

export interface GoalStatus {
  goal: PlanGoal;
  title: string;
  total: number;
  mastered: number;
  remaining: number;
  percent: number;
  /** Whole days from today to the date. Null with no date. 0 is today. */
  daysLeft: number | null;
  /** New terms a day that finishes on time. Null when done or undated. */
  perDay: number | null;
  state: GoalState;
}

const STORAGE_PREFIX = 'jargon-plan:';
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(raw: unknown): raw is string {
  if (typeof raw !== 'string' || !DATE_RE.test(raw)) return false;
  const [y, m, d] = raw.split('-').map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m! - 1 && date.getUTCDate() === d;
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Whole days from one day key to another. Negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return Math.round((Date.UTC(ty!, tm! - 1, td!) - Date.UTC(fy!, fm! - 1, fd!)) / DAY_MS);
}

export function programTermIds(programId: GuidedProgramId): string[] {
  const seen = new Set<string>();
  for (const module of GUIDED_PROGRAMS[programId].modules) {
    for (const id of module.termIds) seen.add(id);
  }
  return [...seen];
}

function sanitizeGoal(raw: unknown): PlanGoal | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const programId = asGuidedProgramId(typeof r.programId === 'string' ? r.programId : null);
  if (!programId || typeof r.id !== 'string' || !r.id) return null;
  const name = typeof r.name === 'string' && r.name.trim() ? r.name.trim().slice(0, 60) : null;
  return {
    id: r.id,
    programId,
    name,
    targetDate: isDateKey(r.targetDate) ? r.targetDate : null,
    startedOn: isDateKey(r.startedOn) ? r.startedOn : dayKey(),
    startMastered: typeof r.startMastered === 'number' && Number.isFinite(r.startMastered) && r.startMastered >= 0 ? Math.floor(r.startMastered) : 0,
    source: r.source === 'ascent' ? 'ascent' : 'you',
  };
}

export function parseGoals(raw: string | null): PlanGoal[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as { goals?: unknown };
    if (!parsed || !Array.isArray(parsed.goals)) return [];
    const seen = new Set<string>();
    const goals: PlanGoal[] = [];
    for (const item of parsed.goals) {
      const goal = sanitizeGoal(item);
      if (!goal || seen.has(goal.id)) continue;
      seen.add(goal.id);
      goals.push(goal);
    }
    return goals;
  } catch {
    return [];
  }
}

export function loadGoals(userId: string): PlanGoal[] {
  try {
    return parseGoals(window.localStorage.getItem(STORAGE_PREFIX + userId));
  } catch {
    return [];
  }
}

/** Returns false when the device refused the write (private mode, full disk). */
export function saveGoals(userId: string, goals: PlanGoal[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify({ version: 1, goals }));
    return true;
  } catch {
    return false;
  }
}

export function makeGoal(input: {
  programId: GuidedProgramId;
  name?: string | null;
  targetDate?: string | null;
  mastered: number;
  today?: string;
  source?: 'you' | 'ascent';
}): PlanGoal {
  const today = input.today ?? dayKey();
  return {
    id: `${input.programId}:${today}:${Math.random().toString(36).slice(2, 8)}`,
    programId: input.programId,
    name: input.name?.trim() ? input.name.trim().slice(0, 60) : null,
    targetDate: isDateKey(input.targetDate) ? input.targetDate : null,
    startedOn: today,
    startMastered: Math.max(0, Math.floor(input.mastered)),
    source: input.source ?? 'you',
  };
}

export function goalStatus(
  goal: PlanGoal,
  masteredTermIds: ReadonlySet<string>,
  today: string = dayKey(),
  startedTermIds: ReadonlySet<string> = masteredTermIds,
): GoalStatus {
  const ids = programTermIds(goal.programId);
  const total = ids.length;
  const mastered = ids.reduce((n, id) => n + (masteredTermIds.has(id) ? 1 : 0), 0);
  const remaining = Math.max(0, total - mastered);
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
  const title = goal.name ?? GUIDED_PROGRAMS[goal.programId].title;
  const base = { goal, title, total, mastered, remaining, percent };

  if (total > 0 && remaining === 0) {
    return { ...base, daysLeft: goal.targetDate ? daysBetween(today, goal.targetDate) : null, perDay: null, state: 'done' };
  }
  if (!goal.targetDate) {
    return { ...base, daysLeft: null, perDay: null, state: 'no-date' };
  }
  const daysLeft = daysBetween(today, goal.targetDate);
  if (daysLeft < 0) {
    return { ...base, daysLeft, perDay: remaining, state: 'overdue' };
  }
  // Today counts as a study day, so a goal due today still has one day.
  const studyDays = daysLeft + 1;
  const perDay = Math.ceil(remaining / studyDays);

  // On pace means the terms started have kept up with a straight line from
  // the day the goal was added to its date. It counts started, not mastered,
  // because mastery takes correct answers on several different days and would
  // call a learner who does the daily share behind in the first week. One
  // lesson of slack keeps a single missed day from flipping it.
  const started = ids.reduce((n, id) => n + (masteredTermIds.has(id) || startedTermIds.has(id) ? 1 : 0), 0);
  const span = Math.max(1, daysBetween(goal.startedOn, goal.targetDate) + 1);
  const elapsed = Math.min(span, Math.max(0, daysBetween(goal.startedOn, today)));
  const toLearn = Math.max(0, total - goal.startMastered);
  const expected = goal.startMastered + (toLearn * elapsed) / span;
  const state: GoalState = started + LESSON_SIZE >= expected ? 'on-pace' : 'behind';
  return { ...base, daysLeft, perDay, state };
}

const STATE_RANK: Record<GoalState, number> = { overdue: 0, behind: 1, 'on-pace': 2, 'no-date': 3, done: 4 };

/** Most urgent first: overdue, behind, on pace (nearest date), undated, done. */
export function rankGoals(statuses: GoalStatus[]): GoalStatus[] {
  return [...statuses].sort((a, b) => {
    const rank = STATE_RANK[a.state] - STATE_RANK[b.state];
    if (rank !== 0) return rank;
    const da = a.daysLeft ?? Number.MAX_SAFE_INTEGER;
    const db = b.daysLeft ?? Number.MAX_SAFE_INTEGER;
    if (da !== db) return da - db;
    return a.goal.id.localeCompare(b.goal.id);
  });
}

export interface TodaySession {
  reviews: number;
  newTerms: number;
  due: number;
  minutes: number;
  /** What the start button opens first. */
  first: 'review' | 'new' | 'none';
}

/**
 * What "continue" means right now. Reviews come first. New terms are the top
 * goal's daily pace (one lesson when there is no dated goal), less what was
 * already met for the first time today, and never more than what is left.
 * A card takes about a minute.
 */
export function todaySession(input: {
  reviewDue: number;
  perDay: number | null;
  newAvailable: number;
  newSeenToday: number;
}): TodaySession {
  const reviews = Math.max(0, Math.floor(input.reviewDue));
  const target = input.perDay && input.perDay > 0 ? input.perDay : LESSON_SIZE;
  const newTerms = Math.max(0, Math.min(input.newAvailable, target - Math.max(0, input.newSeenToday)));
  const due = reviews + newTerms;
  return {
    reviews,
    newTerms,
    due,
    minutes: due === 0 ? 0 : Math.max(1, due),
    first: reviews > 0 ? 'review' : newTerms > 0 ? 'new' : 'none',
  };
}

export function daysLeftLabel(daysLeft: number | null): string {
  if (daysLeft === null) return 'no date yet';
  if (daysLeft < 0) return daysLeft === -1 ? '1 day past' : `${-daysLeft} days past`;
  if (daysLeft === 0) return 'today';
  return daysLeft === 1 ? '1 day left' : `${daysLeft} days left`;
}

export function stateLabel(state: GoalState): string {
  switch (state) {
    case 'done': return 'done';
    case 'overdue': return 'past its date';
    case 'behind': return 'behind';
    case 'on-pace': return 'on pace';
    default: return 'no date';
  }
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export function shortDate(key: string | null): string {
  if (!isDateKey(key)) return '';
  const [, m, d] = key.split('-').map(Number);
  return `${MONTHS[m! - 1]} ${d}`;
}
