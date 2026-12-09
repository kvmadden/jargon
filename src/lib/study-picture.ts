// One answer to "what do I study now?", worked out the same way for today,
// plan, the study action and the session summary. Pure.

import { PATH_META, type PathId, type TermRow, type UserProgressRow, type UserProfileRow } from './database.types';
import { asDomain, recommendedFirstPath } from './domains';
import { GUIDED_PROGRAMS, pathsForLearningContext, type GuidedProgram } from './guided-programs';
import {
  LESSON_SIZE, computeStartingDifficulty, countReviewDue, isMastered,
  selectLessonTerms, selectReviewTerms,
} from './lesson-engine';
import { dayKey, goalStatus, programTermIds, rankGoals, todaySession, type GoalStatus, type PlanGoal, type TodaySession } from './plan';

export interface PathStat {
  total: number;
  mastered: number;
  avgScore: number;
  fullyMastered: boolean;
}

export type NextStep =
  | { kind: 'review'; terms: TermRow[] }
  | { kind: 'lesson'; pathId: PathId; terms: TermRow[] }
  | { kind: 'none' };

export interface StudyPicture {
  activePaths: PathId[];
  pathStats: Record<string, PathStat>;
  masteredIds: Set<string>;
  masteredCount: number;
  hasAnyProgress: boolean;
  goals: GoalStatus[];
  /** The goal today's new terms come from. Null with no open goal. */
  topGoal: GoalStatus | null;
  /** Used when there is no open goal. */
  featuredPath: PathId | null;
  /** Where today's new terms come from, in words. */
  newFrom: string | null;
  reviewDue: number;
  session: TodaySession;
  next: NextStep;
  /** One more session past today's count: a lesson, or a review of what is known when nothing is left to learn. */
  more: NextStep;
  /** "next review tomorrow", when something is scheduled and nothing is due. */
  nextReviewText: string | null;
}

export function pickProgramLesson(
  program: GuidedProgram,
  termsById: ReadonlyMap<string, TermRow>,
  progress: Record<string, UserProgressRow>,
): TermRow[] {
  for (const module of program.modules) {
    const terms = module.termIds.map((id) => termsById.get(id)).filter((t): t is TermRow => Boolean(t));
    const unmastered = terms.filter((t) => !isMastered(progress[t.id]));
    if (unmastered.length === 0) continue;
    return [...unmastered]
      .sort((a, b) => {
        const delta = (progress[a.id]?.correct_count ?? 0) - (progress[b.id]?.correct_count ?? 0);
        if (delta !== 0) return delta;
        if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
        return a.id.localeCompare(b.id);
      })
      .slice(0, LESSON_SIZE);
  }
  return [];
}

function localDayOf(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : dayKey(date);
}

export function buildStudyPicture(input: {
  terms: TermRow[];
  progress: Record<string, UserProgressRow>;
  profile: Pick<UserProfileRow, 'active_domain' | 'guided_program_id'> | null;
  goals: PlanGoal[];
  now?: Date;
}): StudyPicture {
  const now = input.now ?? new Date();
  const today = dayKey(now);
  const { terms, progress } = input;
  const domain = asDomain(input.profile?.active_domain);
  const activePaths = pathsForLearningContext(domain, input.profile?.guided_program_id);

  const pathStats: Record<string, PathStat> = {};
  const sums: Record<string, number> = {};
  for (const path of activePaths) {
    pathStats[path] = { total: 0, mastered: 0, avgScore: 0, fullyMastered: false };
    sums[path] = 0;
  }
  const masteredIds = new Set<string>();
  const termsById = new Map<string, TermRow>();
  for (const term of terms) {
    termsById.set(term.id, term);
    const p = progress[term.id];
    const mastered = isMastered(p);
    if (mastered) masteredIds.add(term.id);
    const stat = pathStats[term.path];
    if (!stat) continue;
    stat.total += 1;
    sums[term.path]! += p?.mastery_score ?? 0;
    if (mastered) stat.mastered += 1;
  }
  for (const path of activePaths) {
    const stat = pathStats[path]!;
    stat.avgScore = stat.total > 0 ? sums[path]! / stat.total : 0;
    stat.fullyMastered = stat.total > 0 && stat.mastered === stat.total;
  }
  const masteredCount = activePaths.reduce((n, p) => n + pathStats[p]!.mastered, 0);
  const hasAnyProgress = activePaths.some((p) => pathStats[p]!.avgScore > 0);

  // Pace is judged on terms started. Mastery needs correct answers spread
  // over several days, so it always trails the daily share.
  const startedIds = new Set(Object.keys(progress));
  const goals = rankGoals(input.goals.map((g) => goalStatus(g, masteredIds, today, startedIds)));
  const topGoal = goals.find((g) => g.state !== 'done' && g.total > 0) ?? null;

  // Reviews count across the paths on screen and every goal's course, so a
  // goal in another world still gets its reviews.
  const reviewPaths = new Set<string>(activePaths);
  for (const g of goals) reviewPaths.add(GUIDED_PROGRAMS[g.goal.programId].pathId);
  const reviewPool = terms.filter((t) => reviewPaths.has(t.path));
  const reviewDue = countReviewDue(reviewPool, progress, now);

  const candidates = activePaths.filter((p) => !pathStats[p]!.fullyMastered && pathStats[p]!.total > 0);
  let featuredPath: PathId | null = null;
  if (candidates.length > 0) {
    if (!candidates.some((p) => pathStats[p]!.avgScore > 0)) {
      const recommended = recommendedFirstPath(domain);
      featuredPath = candidates.includes(recommended) ? recommended : candidates[0]!;
    } else {
      featuredPath = candidates.reduce((best, p) => (pathStats[p]!.avgScore > pathStats[best]!.avgScore ? p : best), candidates[0]!);
    }
  }

  let lessonTerms: TermRow[] = [];
  let lessonPath: PathId | null = null;
  let sourceIds: string[] = [];
  let newAvailable = 0;
  let newFrom: string | null = null;
  if (topGoal) {
    const program = GUIDED_PROGRAMS[topGoal.goal.programId];
    lessonTerms = pickProgramLesson(program, termsById, progress);
    lessonPath = program.pathId;
    sourceIds = programTermIds(topGoal.goal.programId);
    newAvailable = topGoal.remaining;
    newFrom = topGoal.title;
  } else if (featuredPath) {
    const pathTerms = terms.filter((t) => t.path === featuredPath);
    lessonTerms = selectLessonTerms({
      pathId: featuredPath,
      pathTerms,
      progressByTermId: progress,
      difficulty: computeStartingDifficulty(pathTerms, progress),
      now,
    });
    lessonPath = featuredPath;
    sourceIds = pathTerms.map((t) => t.id);
    newAvailable = pathStats[featuredPath]!.total - pathStats[featuredPath]!.mastered;
    newFrom = PATH_META[featuredPath].label;
  }
  if (lessonTerms.length === 0) newAvailable = 0;
  const lessonLeft = newAvailable;

  // Today's share counts every term of this course studied today, new or
  // seen before. A term first met last week still takes a turn today, and
  // counting only brand new rows would leave the day forever unfinished.
  let newSeenToday = 0;
  for (const id of sourceIds) {
    const row = progress[id];
    if (!row) continue;
    if (localDayOf(row.updated_at ?? row.created_at) === today) newSeenToday += 1;
  }

  const session = todaySession({
    reviewDue,
    perDay: topGoal?.perDay ?? null,
    newAvailable: lessonLeft,
    newSeenToday,
  });

  let next: NextStep = { kind: 'none' };
  if (session.first === 'review') {
    const picked = selectReviewTerms({ pathTerms: reviewPool, progressByTermId: progress, now });
    if (picked.length > 0) next = { kind: 'review', terms: picked };
  }
  if (next.kind === 'none' && session.newTerms > 0 && lessonPath && lessonTerms.length > 0) {
    next = { kind: 'lesson', pathId: lessonPath, terms: lessonTerms };
  }

  let more: NextStep = { kind: 'none' };
  if (lessonPath && lessonTerms.length > 0) {
    more = { kind: 'lesson', pathId: lessonPath, terms: lessonTerms };
  } else {
    // Nothing new is left. Offer the soonest reviews early instead.
    const seen = reviewPool.filter((t) => {
      const p = progress[t.id];
      return p && (p.correct_count > 0 || p.mastery_score > 0);
    });
    const dueAt = (t: TermRow) => {
      const at = progress[t.id]?.next_review_at;
      return at ? new Date(at).getTime() : Number.MAX_SAFE_INTEGER;
    };
    const picked = [...seen].sort((a, b) => dueAt(a) - dueAt(b) || a.id.localeCompare(b.id)).slice(0, LESSON_SIZE);
    if (picked.length > 0) more = { kind: 'review', terms: picked };
  }

  let soonest: number | null = null;
  for (const t of reviewPool) {
    const at = progress[t.id]?.next_review_at;
    if (!at) continue;
    const ms = new Date(at).getTime();
    if (Number.isNaN(ms) || ms <= now.getTime()) continue;
    if (soonest === null || ms < soonest) soonest = ms;
  }
  let nextReviewText: string | null = null;
  if (soonest !== null) {
    const hours = (soonest - now.getTime()) / (60 * 60 * 1000);
    const days = Math.round(hours / 24);
    nextReviewText = hours < 1 ? 'next review in under an hour' : dayKey(new Date(soonest)) === today ? 'next review later today' : hours < 20 ? 'next review tomorrow' : days <= 1 ? 'next review in about a day' : `next review in about ${days} days`;
  }

  return {
    activePaths, pathStats, masteredIds, masteredCount, hasAnyProgress,
    goals, topGoal, featuredPath, newFrom, reviewDue, session, next, more, nextReviewText,
  };
}

/** "7 due, about 7 min" */
export function continueHeadline(session: TodaySession): string {
  if (session.due === 0) return 'done for today';
  return `${session.due} due, about ${session.minutes} min`;
}

/** "2 reviews, then 5 new from pl-300 power bi" */
export function continueDetail(session: TodaySession, newFrom: string | null): string {
  const reviews = session.reviews > 0 ? `${session.reviews} ${session.reviews === 1 ? 'review' : 'reviews'}` : '';
  const fresh = session.newTerms > 0 ? `${session.newTerms} new${newFrom ? ` from ${newFrom}` : ''}` : '';
  if (reviews && fresh) return `${reviews}, then ${fresh}`;
  return reviews || fresh || 'nothing is due. come back tomorrow, or keep going.';
}
