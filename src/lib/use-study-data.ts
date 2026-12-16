import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchAllTerms, fetchStreakLog, fetchUserProfile, fetchUserProgress } from './data';
import type { StreakLogRow, TermRow, UserProfileRow, UserProgressRow } from './database.types';
import { asGuidedProgramId } from './guided-programs';
import { backupPlanCopy, dayKey, loadPlanCopy, saveGoals, type PlanGoal } from './plan';
import { fetchRemotePlan, pushRemotePlan, reconcilePlans } from './plan-sync';
import { buildStudyPicture, type StudyPicture } from './study-picture';
import { computeCurrentStreak } from './streak-engine';
import { useUserStore } from '../stores/user-store';

export interface StudyData {
  status: 'loading' | 'error' | 'ready';
  terms: TermRow[];
  progress: Record<string, UserProgressRow>;
  profile: UserProfileRow | null;
  streakRows: StreakLogRow[];
  streakDays: number;
  /** The plan's goals: the device copy, brought up to date from the account copy on load. */
  goals: PlanGoal[];
  /** Saved goals plus the course pinned to the profile, when it has no goal yet. */
  planGoals: PlanGoal[];
  picture: StudyPicture | null;
  /** Saves to the device and the account. False when the device refused the write. */
  setGoals: (goals: PlanGoal[]) => boolean;
  reload: () => void;
}

export interface StudyDataOptions {
  /**
   * Use the dictionary already held in memory, however old, and fetch it only
   * when nothing is held. For a screen opened straight after a study sitting
   * (the lesson summary), where a refetch of every term is wasted work and the
   * words have not changed.
   */
  reuseTerms?: boolean;
}

/** Terms, progress, streak, profile and the plan, loaded once for a screen. */
export function useStudyData(options?: StudyDataOptions): StudyData {
  const reuseTerms = options?.reuseTerms ?? false;
  const user = useUserStore((s) => s.user);
  const [status, setStatus] = useState<StudyData['status']>('loading');
  const [terms, setTerms] = useState<TermRow[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgressRow>>({});
  const [profile, setProfile] = useState<UserProfileRow | null>(null);
  const [streakRows, setStreakRows] = useState<StreakLogRow[]>([]);
  const [goals, setGoalState] = useState<PlanGoal[]>([]);
  const [token, setToken] = useState(0);
  const userId = user?.id ?? null;
  // When the learner last changed the plan on this screen. A change made
  // while the account copy is still loading must never be overwritten by it.
  const editedAt = useRef<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setStatus('loading');
    editedAt.current = null;
    setGoalState(loadPlanCopy(userId).goals);
    // The account copy may be newer (set on another device). Read it beside
    // the rest and keep whichever copy changed last. Failures keep the device copy.
    void (async () => {
      const remote = await fetchRemotePlan(userId);
      if (cancelled || remote === 'unavailable') return;
      // Compare with the device copy as it is now, not as it was when the
      // screen opened: the learner may have saved while the read was out.
      const fresh = loadPlanCopy(userId);
      const result = reconcilePlans(fresh, remote);
      // Any save since the screen opened is the newest copy and was already pushed.
      const editedSinceLoad = editedAt.current !== null;
      if (result.saveLocal && remote !== 'none' && !editedSinceLoad) {
        // Before the account copy replaces different goals on this device, keep
        // the device's own goals aside. Two devices edited before the table went
        // live both carry times, so the older one would otherwise vanish.
        if (fresh.goals.length > 0 && JSON.stringify(fresh.goals) !== JSON.stringify(result.goals)) {
          backupPlanCopy(userId, fresh);
        }
        saveGoals(userId, result.goals, remote.updatedAt ?? undefined);
        setGoalState(result.goals);
      }
      if (result.pushRemote && !editedSinceLoad) void pushRemotePlan(userId, fresh);
    })();
    (async () => {
      try {
        const [t, p, s, pr] = await Promise.all([
          fetchAllTerms(reuseTerms ? { ttlMs: Number.POSITIVE_INFINITY } : undefined),
          fetchUserProgress(userId),
          fetchStreakLog(userId),
          fetchUserProfile(userId).catch(() => null),
        ]);
        if (cancelled) return;
        setTerms(t);
        setProgress(p);
        setStreakRows(s);
        setProfile(pr);
        setStatus('ready');
      } catch (err) {
        console.error('[study-data] fetch failed', err);
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, token, reuseTerms]);

  const setGoals = useCallback(
    (next: PlanGoal[]) => {
      if (!userId) return false;
      const updatedAt = new Date().toISOString();
      editedAt.current = updatedAt;
      const saved = saveGoals(userId, next, updatedAt);
      if (saved) setGoalState(next);
      // The account copy is written even when the device refused, so the plan is not lost.
      void pushRemotePlan(userId, { goals: next, updatedAt });
      return saved;
    },
    [userId],
  );
  const reload = useCallback(() => setToken((t) => t + 1), []);

  const planGoals = useMemo(() => withPinnedCourse(goals, profile?.guided_program_id), [goals, profile?.guided_program_id]);
  const picture = useMemo(
    () => (status === 'ready' ? buildStudyPicture({ terms, progress, profile, goals: planGoals }) : null),
    [status, terms, progress, profile, planGoals],
  );
  const streakDays = useMemo(() => computeCurrentStreak(streakRows.map((r) => r.local_date)), [streakRows]);

  return { status, terms, progress, profile, streakRows, streakDays, goals, planGoals, picture, setGoals, reload };
}

export const PINNED_GOAL_PREFIX = 'pinned:';

/**
 * The course pinned to the profile counts as a goal with no date until the
 * learner gives it one. It is not saved: setting a date on the plan screen
 * turns it into a saved goal.
 */
export function withPinnedCourse(goals: PlanGoal[], pinned: string | null | undefined): PlanGoal[] {
  const programId = asGuidedProgramId(pinned);
  if (!programId || goals.some((g) => g.programId === programId)) return goals;
  return [
    ...goals,
    { id: PINNED_GOAL_PREFIX + programId, programId, name: null, targetDate: null, startedOn: dayKey(), startMastered: 0, startStarted: 0, source: 'you' },
  ];
}
