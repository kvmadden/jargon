import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TermRow } from '../lib/database.types';
import { useUserStore } from './user-store';

/**
 * 'ungraded' is a sentence the grader could not grade. It writes no progress,
 * does not count as correct, and is left out of accuracy.
 */
export type LessonOutcome = 'correct' | 'wrong' | 'partial' | 'ungraded';

export interface CardResult {
  termId: string;
  outcome: LessonOutcome;
  xpEarned: number;
  timeMs: number;
  quizType: 'mc' | 'match' | 'fill' | 'sentence' | 'xworld' | 'scenario' | 'transcript' | 'visual' | 'crossword';
}

/**
 * Distinguishes a normal lesson from a dedicated /review session. Drives
 * runner header copy ("review" vs "lesson") + summary screen header copy
 * + "next" CTA destination on summary. Default `lesson` keeps the
 * existing /lesson flow untouched.
 */
export type LessonMode = 'lesson' | 'review';

interface LessonState {
  active: boolean;
  ownerId: string | null;
  pausedAt: number | null;
  pause: () => void;
  resume: () => void;
  /** Move the cursor in the same persisted update as the answer. */
  submitCard: (answer: Omit<CardResult, 'timeMs'>, next: 'advance' | 'retry' | 'sentence') => void;
  pathId: string | null;
  /**
   * Which surface kicked off this session. 'lesson' (default) is the
   * normal /lesson path; 'review' is a /review session that pulled only
   * SRS-due previously-mastered terms across the active domain.
   * Reset to 'lesson' on `reset()` so a stale flag never bleeds across
   * sessions.
   */
  mode: LessonMode;
  /**
   * A per-lesson UUID — regenerated on every `start`. Used by lesson-summary to make
   * the streak-bump idempotent across React StrictMode's double-invoked effects: only
   * the first effect run for a given sessionId will bump `lessons_completed`.
   */
  sessionId: string;
  terms: TermRow[];
  /**
   * Initial count of distinct terms in the lesson when `start()` was called.
   * Provides a stable denominator for progress calculation so relearn requeues
   * don't cause the progress bar to regress.
   */
  initialTermsCount: number;
  currentIndex: number;
  results: CardResult[];
  startedAt: number;
  cardStartedAt: number;
  /** termId → true once the user has dismissed that term's LearnCard prelude. */
  learnCardSeenForTerm: Record<string, boolean>;
  /**
   * B+1.6 — list of term IDs that hit mastery during this lesson, in the
   * order they tipped over. Used by the lesson summary to render the
   * `// mastered` chip strip below the stats. Cleared on `reset` /
   * `start` along with the rest of the per-lesson state.
   */
  masteredThisLesson: string[];
  /**
   * B+1.46 session-local relearn queue. Maps termId → how many times it has
   * been re-appended to `terms` after a wrong answer THIS session. The runner
   * re-drills a missed term later in the same lesson (Anki-style "again")
   * instead of letting it vanish for a day. Capped by the caller so a term
   * the user keeps missing doesn't loop forever. Reset on start/reset.
   */
  relearnCount: Record<string, number>;
  /**
   * v0.1 brand — "now use it →" runtime loop. When the user taps the secondary
   * CTA after a correct MC/Fill/Match, this gets set to that term's id. The
   * lesson runner reads it and overrides `pickLessonFormat` to render `sentence`
   * for that one card, then clears the flag on advance. Idempotent — repeat
   * taps for the same termId are a no-op.
   */
  sentenceModeFor: string | null;
  /**
   * Start a session. `mode` defaults to 'lesson' so existing call sites
   * (home, lesson-summary, what's-new, path-detail) compile unchanged.
   * Pass `mode: 'review'` from /review to flip the runner + summary copy.
   * `pathId` for review sessions is null — review pulls across all paths
   * in the active domain.
   */
  /**
   * Persisted list of session IDs whose summary completion has already been counted.
   * Caps at ~50 session IDs. Outlives reset() / start() calls so a page reload on summary
   * never re-counts XP or lessons completed.
   */
  countedSessionIds: string[];
  markCounted: (sessionId: string) => void;
  hasCounted: (sessionId: string) => boolean;
  start: (pathId: string | null, terms: TermRow[], mode?: LessonMode) => void;
  recordResult: (r: Omit<CardResult, 'timeMs'>) => void;
  advance: () => void;
  /** Re-append a missed term to the end of the lesson for same-session
   *  relearn, bumping its relearn counter. The cap lives in the caller. */
  requeueTerm: (term: TermRow) => void;
  markLearnCardSeen: (termId: string) => void;
  requestSentenceMode: (termId: string) => void;
  clearSentenceMode: () => void;
  /** B+1.6 — record a term that just hit mastery this lesson. Idempotent. */
  recordMastery: (termId: string) => void;
  reset: () => void;
  totals: () => { xp: number; correct: number; total: number; ungraded: number; accuracy: number; avgTimeMs: number };
}

/** Use Web Crypto when available, fall back to a Math.random hex blob for jsdom/tests. */
function makeSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function emptyLesson() {
  return {
    active: false,
    ownerId: null,
    pausedAt: null,
    pathId: null,
    mode: 'lesson' as LessonMode,
    sessionId: '',
    terms: [],
    initialTermsCount: 0,
    currentIndex: 0,
    results: [],
    startedAt: 0,
    cardStartedAt: 0,
    learnCardSeenForTerm: {},
    sentenceModeFor: null,
    masteredThisLesson: [],
    relearnCount: {},
  };
}

const storagePrefix = 'jargon-lesson-session';
const lessonKey = (id?: string) => id ? `${storagePrefix}:${encodeURIComponent(id)}` : storagePrefix;
const account = () => useUserStore.getState?.().user?.id;

let saved = true;
export function lessonSavedLocally() { return saved; }

// A completed cursor may still be waiting for the summary to award the
// session. Browser Back during the final progress write is one way to get here.
export function lessonCheckpoint(s: LessonState, owner: string | null | undefined) {
  if (!owner || s.ownerId !== owner || !s.active || s.hasCounted(s.sessionId) ||
    !Array.isArray(s.terms) || !s.terms.length || !Number.isSafeInteger(s.currentIndex) ||
    s.currentIndex < 0 || s.currentIndex > s.terms.length) return null;
  const summary = s.currentIndex === s.terms.length;
  if (summary && !s.results.length) return null;
  return {
    summary, mode: s.mode, total: s.terms.length, card: Math.min(s.currentIndex + 1, s.terms.length),
    to: summary ? '/lesson/summary' : '/lesson',
  };
}

export const useLessonStore = create<LessonState>()(
  persist(
    (set, get) => ({
      ...emptyLesson(),
      countedSessionIds: [],

      markCounted: (sessionId: string): void => {
        if (!sessionId) return;
        set((s) => {
          const list = Array.isArray(s.countedSessionIds) ? s.countedSessionIds : [];
          if (list.includes(sessionId)) return s;
          return { countedSessionIds: [...list, sessionId].slice(-50) };
        });
      },

      hasCounted: (sessionId: string): boolean => {
        if (!sessionId) return false;
        const list = get().countedSessionIds;
        return Array.isArray(list) ? list.includes(sessionId) : false;
      },

      start: (pathId: string | null, terms: TermRow[], mode: LessonMode = 'lesson'): void => {
        const ownerId = useUserStore.getState().user?.id ?? null;
        const prior = get();
        // Other entry points also start a lesson before routing to /lesson.
        // Preserve a paused lesson and the final unclaimed summary.
        const checkpoint = lessonCheckpoint(prior, ownerId);
        if (checkpoint && (prior.pausedAt !== null || checkpoint.summary)) return;
        const validTerms = Array.isArray(terms) ? terms : [];
        const now = Date.now();
        set({
          active: true,
          ownerId,
          pausedAt: null,
          pathId: pathId ?? null,
          mode,
          sessionId: makeSessionId(),
          terms: validTerms,
          initialTermsCount: validTerms.length,
          currentIndex: 0,
          results: [],
          startedAt: now,
          cardStartedAt: now,
          learnCardSeenForTerm: {},
          sentenceModeFor: null,
          masteredThisLesson: [],
          relearnCount: {},
        });
      },

      pause: () => {
        const s = get();
        if (s.active && s.pausedAt === null && s.currentIndex < s.terms.length) {
          set({ pausedAt: Date.now() });
        }
      },

      resume: () => {
        const s = get();
        if (s.pausedAt === null || !s.active || s.ownerId !== useUserStore.getState().user?.id) return;
        const idle = Math.max(0, Date.now() - s.pausedAt);
        set({ pausedAt: null, startedAt: s.startedAt + idle, cardStartedAt: s.cardStartedAt + idle });
      },

      submitCard: (answer, next) => {
        const s = get();
        const term = s.terms[s.currentIndex];
        if (!s.active || s.pausedAt !== null || !term || term.id !== answer.termId
          || s.ownerId !== useUserStore.getState().user?.id) return;
        const now = Date.now();
        const timeMs = Math.max(0, now - (s.cardStartedAt || now));
        set({
          results: [...s.results, { ...answer, timeMs }],
          currentIndex: s.currentIndex + Number(next !== 'sentence'),
          sentenceModeFor: next === 'sentence' ? term.id : null,
          cardStartedAt: now,
          ...(next === 'retry' ? {
            terms: [...s.terms, term],
            relearnCount: { ...s.relearnCount, [term.id]: (s.relearnCount[term.id] ?? 0) + 1 },
          } : {}),
        });
      },

      recordResult: (r: Omit<CardResult, 'timeMs'>): void => {
        if (!r || !r.termId) return;
        const now = Date.now();
        const cardStartedAt = get().cardStartedAt || now;
        const timeMs = Math.max(0, now - cardStartedAt);
        set((s) => ({
          results: [...s.results, { ...r, timeMs }],
        }));
      },

      advance: (): void => {
        set((s) => ({
          currentIndex: s.currentIndex + 1,
          cardStartedAt: Date.now(),
          // Always clear sentence-mode on advance — the next card is a fresh term
          // and we don't want a stale flag bleeding into it.
          sentenceModeFor: null,
        }));
      },

      requeueTerm: (term: TermRow): void => {
        if (!term || !term.id) return;
        set((s) => ({
          terms: [...s.terms, term],
          relearnCount: { ...s.relearnCount, [term.id]: (s.relearnCount[term.id] ?? 0) + 1 },
        }));
      },

      markLearnCardSeen: (termId: string): void => {
        if (!termId) return;
        set((s) => ({
          learnCardSeenForTerm: { ...s.learnCardSeenForTerm, [termId]: true },
          // Reset the per-card timer so the quiz that follows is timed from the
          // moment the user lands on it, not from when they opened the LearnCard.
          cardStartedAt: Date.now(),
        }));
      },

      requestSentenceMode: (termId: string): void => {
        if (!termId) return;
        set((s) => {
          // Defensive idempotency — repeat taps for the same termId are a no-op so
          // double-taps don't reset the per-card timer or thrash the quiz card.
          if (s.sentenceModeFor === termId) return s;
          return {
            sentenceModeFor: termId,
            // Reset the per-card timer so the sentence card is timed from when it
            // appears, not from the original MC/Fill/Match landing.
            cardStartedAt: Date.now(),
          };
        });
      },

      clearSentenceMode: (): void => {
        set({ sentenceModeFor: null });
      },

      recordMastery: (termId: string): void => {
        if (!termId) return;
        set((s) => {
          // Defensive idempotency — same term shouldn't appear twice even if
          // the runner double-fires (StrictMode, retry path, etc.).
          if (s.masteredThisLesson.includes(termId)) return s;
          return { masteredThisLesson: [...s.masteredThisLesson, termId] };
        });
      },

      reset: () => set(emptyLesson()),

      totals: (): { xp: number; correct: number; total: number; ungraded: number; accuracy: number; avgTimeMs: number } => {
        const { results } = get();
        const total = results.length;
        const ungraded = results.filter((r) => r.outcome === 'ungraded').length;
        const graded = total - ungraded;
        const correct = results.filter((r) => r.outcome === 'correct' || r.outcome === 'partial').length;
        const xp = results.reduce((sum, r) => sum + r.xpEarned, 0);
        // Accuracy is over graded answers only. An answer nobody graded is
        // neither right nor wrong.
        const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : 0;
        const avgTimeMs = total > 0 ? Math.round(results.reduce((s, r) => s + r.timeMs, 0) / total) : 0;
        return { xp, correct, total, ungraded, accuracy, avgTimeMs };
      },
    }),
    {
      name: lessonKey(account()),
      // Real localStorage in the browser so an interrupted lesson resumes; an
      // ephemeral in-memory store under vitest (MODE==='test') — real
      // localStorage bled state across tests and stalled the parallel suite.
      storage: createJSONStorage(() => {
        const mem = new Map<string, string>();
        const local = typeof window !== 'undefined' && import.meta.env.MODE !== 'test';
        return {
          getItem(k) {
            // Never claim an old shared-device snapshot for the next sign-in.
            if (k === storagePrefix) return null;
            try {
              const value = local ? window.localStorage.getItem(k) : mem.get(k) ?? null;
              // Catch malformed JSON here so even a broken slot hydrates as
              // empty instead of leaving the previous account in memory.
              if (value !== null) JSON.parse(value);
              return value;
            } catch { saved = false; return null; }
          },
          setItem(k, v) {
            if (k === storagePrefix) return;
            try {
              if (local) window.localStorage.setItem(k, v);
              else mem.set(k, v);
              saved = true;
            } catch { saved = false; }
          },
          removeItem(k) {
            if (k === storagePrefix) return;
            try {
              if (local) window.localStorage.removeItem(k);
              else mem.delete(k);
            } catch { saved = false; }
          },
        };
      }),
      merge: (snapshot, current) => {
        // Zustand normally overlays saved fields on the current account. Here
        // even a missing or partial snapshot must start with a clean slate.
        const blank = { ...current, ...emptyLesson(), countedSessionIds: [] };
        const owner = account();
        const data = snapshot as Partial<LessonState> | undefined;
        if (!owner || !data || (data.ownerId != null && data.ownerId !== owner)) return blank;
        if (data.active && (data.ownerId !== owner || !Array.isArray(data.results) ||
          !Array.isArray(data.terms) || !data.terms.length ||
          typeof data.currentIndex !== 'number' || !Number.isSafeInteger(data.currentIndex) ||
          data.currentIndex < 0 || data.currentIndex > data.terms.length ||
          typeof data.sessionId !== 'string' || !data.sessionId ||
          !data.terms.every(t => t && typeof t.id === 'string'))) return blank;
        return {
          ...blank, ...data,
          countedSessionIds: Array.isArray(data.countedSessionIds) ? data.countedSessionIds : [],
        };
      },
      partialize: (state) => ({
        active: state.active,
        ownerId: state.ownerId,
        pausedAt: state.pausedAt,
        cardStartedAt: state.cardStartedAt,
        pathId: state.pathId,
        mode: state.mode,
        sessionId: state.sessionId,
        terms: state.terms,
        initialTermsCount: state.initialTermsCount,
        currentIndex: state.currentIndex,
        results: state.results,
        startedAt: state.startedAt,
        learnCardSeenForTerm: state.learnCardSeenForTerm,
        masteredThisLesson: state.masteredThisLesson,
        relearnCount: state.relearnCount,
        sentenceModeFor: state.sentenceModeFor,
        countedSessionIds: Array.isArray(state.countedSessionIds) ? state.countedSessionIds : [],
      }),
    }
  )
);

// Auth initializes asynchronously. The storage adapter is synchronous, so the
// next route sees only its own slot, including any pending final summary.
useUserStore.subscribe?.(({ user }, previous) => {
  if (user?.id === previous.user?.id) return;
  const current = useLessonStore.getState();
  if (current.ownerId === previous.user?.id) current.pause();
  saved = true;
  useLessonStore.persist.setOptions({ name: lessonKey(user?.id) });
  void useLessonStore.persist.rehydrate();
});
