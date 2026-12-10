// The plan: a goal is a course plus a date.
//
// Goals live on the device (localStorage, keyed by user) and, since phase 2a
// (2026-12-09), also in the learner's own row of public.user_plans so the
// plan follows the account. plan-sync.ts decides which copy wins. A goal's
// own name ("the next interview") is typed by the learner and stays in their
// private row, never in the repo or the public export.
//
// Everything here is pure except loadGoals / loadPlanCopy / saveGoals.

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
  /** Terms already mastered when the goal was added. Kept for goals saved before 2026-12-08. */
  startMastered: number;
  /** Terms already started (met at least once) when the goal was added. Pace is measured from here. */
  startStarted: number;
  source: 'you' | 'ascent';
}

export type GoalState = 'done' | 'no-date' | 'overdue' | 'behind' | 'on-pace';

export interface GoalStatus {
  goal: PlanGoal;
  title: string;
  total: number;
  mastered: number;
  remaining: number;
  /** Terms met at least once, mastered ones included. The base for pace and the daily share. */
  started: number;
  /** Terms not met yet. */
  toStart: number;
  percent: number;
  /** Whole days from today to the date. Null with no date. 0 is today. */
  daysLeft: number | null;
  /** New terms to start each day to have met every term by the date. Null when done or undated. 0 once every term is started. */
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
  const count = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
  const startMastered = count(r.startMastered) ?? 0;
  return {
    id: r.id,
    programId,
    name,
    targetDate: isDateKey(r.targetDate) ? r.targetDate : null,
    startedOn: isDateKey(r.startedOn) ? r.startedOn : dayKey(),
    startMastered,
    // Goals saved before pace moved to terms started only know the mastered
    // count. Every mastered term is a started term, so it is a safe floor.
    startStarted: Math.max(startMastered, count(r.startStarted) ?? 0),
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
  return loadPlanCopy(userId).goals;
}

/** The device copy with the time it last changed (null for copies saved before sync). */
export function loadPlanCopy(userId: string): { goals: PlanGoal[]; updatedAt: string | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + userId);
    let updatedAt: string | null = null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { updatedAt?: unknown };
        if (typeof parsed?.updatedAt === 'string' && Number.isFinite(Date.parse(parsed.updatedAt))) updatedAt = parsed.updatedAt;
      } catch {
        updatedAt = null;
      }
    }
    return { goals: parseGoals(raw), updatedAt };
  } catch {
    return { goals: [], updatedAt: null };
  }
}

/**
 * Returns false when the device refused the write (private mode, full disk).
 * `updatedAt` defaults to now. Pass the account copy's time when saving a
 * copy that came from the account, so the two stay equal.
 */
export function saveGoals(userId: string, goals: PlanGoal[], updatedAt: string = new Date().toISOString()): boolean {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify({ version: 1, updatedAt, goals }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Keeps a copy of a device plan that is about to be replaced by the account
 * copy for the first time, so goals made on this device before sync existed
 * are never lost outright. One backup per learner, written once: later syncs
 * never replace it, or one ordinary round of edits would erase the original.
 */
export function backupPlanCopy(userId: string, copy: { goals: PlanGoal[]; updatedAt: string | null }): void {
  try {
    const key = 'jargon-plan-backup:' + userId;
    if (window.localStorage.getItem(key) !== null) return;
    window.localStorage.setItem(key, JSON.stringify({ version: 1, savedAt: new Date().toISOString(), ...copy }));
  } catch {
    // A full or private device keeps nothing. The account copy still loads.
  }
}

export function makeGoal(input: {
  programId: GuidedProgramId;
  name?: string | null;
  targetDate?: string | null;
  mastered: number;
  /** Terms of the course already met. Defaults to the mastered count. */
  started?: number;
  today?: string;
  source?: 'you' | 'ascent';
}): PlanGoal {
  const today = input.today ?? dayKey();
  const startMastered = Math.max(0, Math.floor(input.mastered));
  return {
    id: `${input.programId}:${today}:${Math.random().toString(36).slice(2, 8)}`,
    programId: input.programId,
    name: input.name?.trim() ? input.name.trim().slice(0, 60) : null,
    targetDate: isDateKey(input.targetDate) ? input.targetDate : null,
    startedOn: today,
    startMastered,
    startStarted: Math.max(startMastered, Math.floor(input.started ?? 0)),
    source: input.source ?? 'you',
  };
}

export function goalStatus(
  goal: PlanGoal,
  masteredTermIds: ReadonlySet<string>,
  today: string = dayKey(),
  startedTermIds: ReadonlySet<string> = masteredTermIds,
  /** Course terms met for the first time today. Keeps the day's ask steady. */
  startedToday = 0,
): GoalStatus {
  const ids = programTermIds(goal.programId);
  const total = ids.length;
  const mastered = ids.reduce((n, id) => n + (masteredTermIds.has(id) ? 1 : 0), 0);
  const remaining = Math.max(0, total - mastered);
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
  const title = goal.name ?? GUIDED_PROGRAMS[goal.programId].title;
  // One base for the plan (Kevin, 2026-12-08): terms STARTED, meaning met at
  // least once. The pace chip and the daily share both read it.
  //
  // Why started and not mastered: mastery takes correct answers on several
  // different days, so it always trails. Measured on mastery, a learner who
  // does every daily share is called behind for the whole first week, and the
  // share ("3 new terms a day") would keep counting terms that are already in
  // review. Started is the one thing a day of study moves right away. Later
  // lessons and reviews carry started terms to mastered, and the progress bar
  // still shows mastered, because that is the finish line.
  //
  // Before this, the share divided unmastered terms while pace counted
  // started terms, so the two could disagree: on pace, yet with a share that
  // never shrank.
  const started = ids.reduce((n, id) => n + (masteredTermIds.has(id) || startedTermIds.has(id) ? 1 : 0), 0);
  const toStart = Math.max(0, total - started);
  const base = { goal, title, total, mastered, remaining, started, toStart, percent };

  if (total > 0 && remaining === 0) {
    return { ...base, daysLeft: goal.targetDate ? daysBetween(today, goal.targetDate) : null, perDay: null, state: 'done' };
  }
  if (!goal.targetDate) {
    return { ...base, daysLeft: null, perDay: null, state: 'no-date' };
  }
  const daysLeft = daysBetween(today, goal.targetDate);
  if (daysLeft < 0) {
    return { ...base, daysLeft, perDay: toStart + Math.max(0, startedToday), state: 'overdue' };
  }
  // Today counts as a study day, so a goal due today still has one day.
  const studyDays = daysLeft + 1;
  // The ask is worked out from the count as the day began. Divided by what
  // is left right now, it would shrink with every term started, and a due
  // day with 6 to go would call itself done after 3.
  const perDay = Math.ceil((toStart + Math.max(0, startedToday)) / studyDays);

  // On pace means the terms started have kept up with a straight line from
  // the day the goal was added to its date. One lesson of slack keeps a
  // single missed day from flipping it.
  const span = Math.max(1, daysBetween(goal.startedOn, goal.targetDate) + 1);
  const elapsed = Math.min(span, Math.max(0, daysBetween(goal.startedOn, today)));
  const startStarted = Math.min(total, Math.max(goal.startMastered || 0, goal.startStarted || 0));
  const expected = startStarted + ((total - startStarted) * elapsed) / span;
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
