import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchAllTerms, fetchStreakLog, fetchUserProfile, fetchUserProgress } from './data';
import type { StreakLogRow, TermRow, UserProfileRow, UserProgressRow } from './database.types';
import { asGuidedProgramId } from './guided-programs';
import { dayKey, loadGoals, saveGoals, type PlanGoal } from './plan';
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
  /** Goals saved on this device. */
  goals: PlanGoal[];
  /** Saved goals plus the course pinned to the profile, when it has no goal yet. */
  planGoals: PlanGoal[];
  picture: StudyPicture | null;
  /** Saves to the device. False when the device refused the write. */
  setGoals: (goals: PlanGoal[]) => boolean;
  reload: () => void;
}

/** Terms, progress, streak, profile and the plan, loaded once for a screen. */
export function useStudyData(): StudyData {
  const user = useUserStore((s) => s.user);
  const [status, setStatus] = useState<StudyData['status']>('loading');
  const [terms, setTerms] = useState<TermRow[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgressRow>>({});
  const [profile, setProfile] = useState<UserProfileRow | null>(null);
  const [streakRows, setStreakRows] = useState<StreakLogRow[]>([]);
  const [goals, setGoalState] = useState<PlanGoal[]>([]);
  const [token, setToken] = useState(0);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setStatus('loading');
    setGoalState(loadGoals(userId));
    (async () => {
      try {
        const [t, p, s, pr] = await Promise.all([
          fetchAllTerms(),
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
  }, [userId, token]);

  const setGoals = useCallback(
    (next: PlanGoal[]) => {
      if (!userId) return false;
      const saved = saveGoals(userId, next);
      if (saved) setGoalState(next);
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
