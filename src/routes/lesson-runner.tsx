import { lessonPeers } from '../lib/lesson-peers';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { lessonSavedLocally, useLessonStore, type LessonOutcome } from '../stores/lesson-store';
import { useUserStore } from '../stores/user-store';
import { recordAnswer, fetchUserProgress, fetchPersonalizedRendering, fetchPathTerms, fetchAllTerms, displayableRendering } from '../lib/data';
import { pickLessonFormat, isFirstEncounter, RELEARN_CAP, type QuizType } from '../lib/lesson-engine';
import { buildLessonCrossword, type CrosswordPuzzle } from '../lib/crossword';
import { eligibleVisualTermIds, visualForTermId } from '../lib/visual-content';
import { buildXWorldQuestion, type XWorldQuestion } from '../lib/xworld';
import { XP } from '../lib/xp';
import { useToastStore } from '../components/toast';
import { QuizCardMc } from '../components/quiz-card-mc';
import { QuizCardFill } from '../components/quiz-card-fill';
import { QuizCardMatch } from '../components/quiz-card-match';
import { QuizCardSentence } from '../components/quiz-card-sentence';
import { QuizCardXWorld } from '../components/quiz-card-xworld';
import { QuizCardScenario } from '../components/quiz-card-scenario';
import { QuizCardTranscript } from '../components/quiz-card-transcript';
import { QuizCardVisual } from '../components/quiz-card-visual';
import { QuizCardCrossword, type CrosswordWordResult } from '../components/quiz-card-crossword';

type ScenarioModule = typeof import('../lib/scenario-content');
type TranscriptModule = typeof import('../lib/transcript-content');
import { LearnCard } from '../components/learn-card';
import { PathIntroCard } from '../components/path-intro-card';
import { XpFloater } from '../components/xp-floater';
import { Confetti } from '../components/confetti';
import { LessonQuestionButton } from '../components/lesson-question-button';
import { createLessonQuestionAnswerer } from '../lib/lesson-question-answerer';
import { supabase } from '../lib/supabase';
import {
  hasCelebratedFirstMastery,
  markFirstMasteryCelebrated,
} from '../lib/first-mastery-flag';
import {
  hasSeenPathIntro,
  markPathIntroSeen,
} from '../lib/path-intro-flag';
import type { PathId, TermRow, UserProgressRow } from '../lib/database.types';
import { PATH_META } from '../lib/database.types';
import { ErrorBoundary } from './error-boundary';

export default function LessonRunner() {
  const user = useUserStore(s => s.user);
  const ownerId = useLessonStore(s => s.ownerId);
  const sessionId = useLessonStore(s => s.sessionId);
  const navigate = useNavigate();
  useEffect(() => {
    if (user && user.id !== ownerId) navigate('/home', { replace: true });
  }, [user, ownerId, navigate]);
  if (!user || user.id !== ownerId) return null;
  return (
    <ErrorBoundary>
      <LessonRunnerContent key={sessionId} />
    </ErrorBoundary>
  );
}

function LessonRunnerContent() {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const lesson = useLessonStore();
  const pushToast = useToastStore((s) => s.push);
  const answerer = useMemo(() => createLessonQuestionAnswerer(supabase), []);

  const [confirmExit, setConfirmExit] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [saving, setSaving] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const mounted = useRef(false);
  const inFlight = useRef(false);
  const session = lesson.sessionId;
  // A break is a one-time reminder. It must never shorten the review queue,
  // award completion XP, or interrupt a sentence follow-up on the same card.
  const reminderKey = 'jargon:break:' + lesson.ownerId;
  const [stopAt, setStopAt] = useState(() => {
    try {
      const data = JSON.parse(sessionStorage.getItem(reminderKey) ?? 'null');
      if (data?.session === session && Number.isSafeInteger(data.end)
        && data.end > lesson.currentIndex && data.end < lesson.terms.length) return Number(data.end);
    } catch { /* reminders still work with storage disabled */ }
    return 0;
  });
  function remind(end: number) {
    setStopAt(end);
    try {
      if (end) sessionStorage.setItem(reminderKey, JSON.stringify({ session, end }));
      else sessionStorage.removeItem(reminderKey);
    } catch { /* scoped to the open screen */ }
  }

  // Browser Back, reload and the explicit pause action all keep the same cursor.
  // A component being replaced must never pause the next session.
  useEffect(() => {
    mounted.current = true;
    function pause() {
      const current = useLessonStore.getState();
      if (current.sessionId === session) current.pause();
    }
    function resume() {
      const current = useLessonStore.getState();
      if (current.sessionId === session) current.resume();
    }
    resume();
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    return () => {
      mounted.current = false;
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', resume);
      pause();
    };
  }, [session]);
  useEffect(() => {
    if (!confirmExit || !dialog.current) return;
    const sheet = dialog.current;
    if (sheet.showModal) sheet.showModal();
    else sheet.open = true;
    return () => sheet.close?.();
  }, [confirmExit]);
  // The card this screen opened on, when it opened part way through a lesson.
  // The store reads its saved state before the first render, so a value above
  // zero here means the lesson really was interrupted and picked up again. The
  // "resumed" banner shows on that card only. It used to show on every card
  // after the first, in lessons that were never interrupted.
  const [resumedAtIndex] = useState<number | null>(() => (lesson.active && (lesson.currentIndex > 0 || lesson.pausedAt !== null) ? lesson.currentIndex : null));
  const [progress, setProgress] = useState<Record<string, UserProgressRow>>({});
  // Flips once, when the first progress fetch lands. The format picker reads
  // progress but must not re-run on every answer, so it keys on this instead.
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [scenarioModule, setScenarioModule] = useState<ScenarioModule | null>(null);
  const [transcriptModule, setTranscriptModule] = useState<TranscriptModule | null>(null);
  const [pathTerms, setPathTerms] = useState<TermRow[]>([]);
  const [pathTermsLoaded, setPathTermsLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [sc, tr] = await Promise.all([
          import('../lib/scenario-content'),
          import('../lib/transcript-content'),
        ]);
        if (!cancelled) {
          setScenarioModule(sc);
          setTranscriptModule(tr);
        }
      } catch {
        /* swallow */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch path terms (or all terms for review) to form candidate distractor pool
  // for fill & match cards (same-path / adjacent-difficulty confusables).
  useEffect(() => {
    let cancelled = false;
    setPathTermsLoaded(false);
    if (!lesson.pathId) {
      fetchAllTerms()
        .then((terms) => {
          if (!cancelled) setPathTerms(terms);
        })
        .catch(() => {
          if (!cancelled) setPathTerms([]);
        })
        .finally(() => {
          if (!cancelled) setPathTermsLoaded(true);
        });
    } else {
      fetchPathTerms(lesson.pathId as PathId)
        .then((terms) => {
          if (!cancelled) setPathTerms(terms);
        })
        .catch(() => {
          if (!cancelled) setPathTerms([]);
        })
        .finally(() => {
          if (!cancelled) setPathTermsLoaded(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [lesson.pathId]);

  const distractorPool = useMemo(() => {
    const map = new Map<string, TermRow>();
    for (const t of pathTerms) map.set(t.id, t);
    for (const t of lesson.terms) map.set(t.id, t);
    return Array.from(map.values());
  }, [pathTerms, lesson.terms]);

  // B+1.16 in-lesson micro-feedback. Two pieces:
  //   1) xpFloater — every correct-answer XP gain spawns a brief "+X" chip
  //      that floats up + fades out near the +xp running total. Each fire
  //      uses a fresh `id` so React mounts a new component (and re-runs the
  //      one-shot CSS animation) instead of merging state into the prior one.
  //   2) comboCount — consecutive correct answers since the last wrong.
  //      A "X in a row" pill appears in the header at >= 3 to give the
  //      lesson momentum + something to "protect."
  const [xpFloater, setXpFloater] = useState<{ value: number; id: number }>({
    value: 0,
    id: 0,
  });
  const [comboCount, setComboCount] = useState(() => lesson.results.reduce((n, r) =>
    r.outcome === 'wrong' ? 0 : r.outcome === 'ungraded' ? n : n + 1, 0));
  const [comboFlashId, setComboFlashId] = useState(0);
  // B+1.16: first-mastered-term celebration. One-shot per-user-per-device,
  // gated on a localStorage flag. When the user gets their VERY FIRST term
  // to mastered status, fire confetti + a special toast. Subsequent
  // masteries get the standard "mastered: foo (+50 XP)" treatment.
  const [firstMasteryConfetti, setFirstMasteryConfetti] = useState(false);

  // B+1.16: path-intro card. Shows ONCE per user × path before the first
  // quiz card / LearnCard so the user knows what they're starting before
  // being dropped into terms. Initial state computed from the localStorage
  // flag so it's already correct on first paint (no flash of intro that
  // immediately dismisses if the user has seen it). Local helper because
  // we read both `user` and `lesson.pathId` in the initializer.
  const [pathIntroOpen, setPathIntroOpen] = useState<boolean>(() => {
    if (!user || !lesson.pathId) return false;
    return !hasSeenPathIntro(user.id, lesson.pathId);
  });
  // If the user starts a NEW lesson in a different path mid-session, the
  // pathIntroOpen state needs to re-evaluate. Effect-based because the
  // initializer only runs on mount; switching paths changes lesson.pathId.
  useEffect(() => {
    if (!user || !lesson.pathId) {
      setPathIntroOpen(false);
      return;
    }
    setPathIntroOpen(!hasSeenPathIntro(user.id, lesson.pathId));
  }, [user, lesson.pathId, lesson.sessionId]);

  // B+1.7 — xworld card cache. Keyed by termId. Three states:
  //   undefined → not fetched yet (loading; renders MC fallback while the
  //               personalization fetch is in flight to avoid a blank screen)
  //   null      → fetched but not buildable (no personalization OR
  //               redaction failed). Permanent fallback to MC for this term.
  //   question  → buildable, ready to render
  const [xworldCache, setXworldCache] = useState<Record<string, XWorldQuestion | null>>({});

  // If there's no active lesson (direct navigation, or the session was cleared
  // out from under the runner), leave. Reactive so a mid-runner reset bounces home.
  useEffect(() => {
    if (!lesson.active) {
      navigate('/home', { replace: true });
    }
  }, [lesson.active, navigate]);

  // The cursor and outcome are saved together. A sentence detour records two
  // outcomes for one card, so results.length must never determine the cursor.
  const didReconcileRef = useRef(false);
  useEffect(() => {
    if (didReconcileRef.current) return;
    didReconcileRef.current = true;

    const s = useLessonStore.getState();
    if (!s.active) return; // handled by the reactive effect above

    // Guard against a corrupt/stale persisted blob (terms schema drift, empty
    // array with active:true, missing sessionId, etc.).
    const isCorrupt =
      !Array.isArray(s.terms) ||
      s.terms.length === 0 ||
      typeof s.currentIndex !== 'number' ||
      s.currentIndex < 0 ||
      !s.sessionId ||
      !s.terms.every((t) => t && typeof t === 'object' && typeof t.id === 'string');
    if (isCorrupt) {
      s.reset();
      navigate('/home', { replace: true });
      return;
    }

    // Finished session rehydrated (reload after the last card, or on the summary):
    // route to summary — where completion counts exactly once, or renders read-only
    // — instead of resuming an already-answered card. Otherwise trust currentIndex:
    // it already points at the card to show.
    if (s.currentIndex >= s.terms.length || s.hasCounted(s.sessionId)) {
      navigate('/lesson/summary', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    let live = true;
    fetchUserProgress(user.id)
      .then(rows => { if (live) setProgress(rows); })
      .catch(() => undefined)
      .finally(() => { if (live) setProgressLoaded(true); });
    return () => { live = false; };
  }, [user]);

  const currentTerm = lesson.terms[lesson.currentIndex];
  const frozenPuzzleRef = useRef<{ key: string; puzzle: CrosswordPuzzle | null } | null>(null);
  const frozenTypeRef = useRef<{ key: string; type: QuizType } | null>(null);
  // A crossword for this card: the current term plus terms the learner has
  // already met in this path. Null when too few have been seen, or when the
  // words do not interlock. Built per card so the puzzle is fixed while it is
  // on screen.
  const cardKey = `${lesson.sessionId}:${lesson.currentIndex}`;
  const crosswordPuzzle = useMemo(() => {
    if (!currentTerm || !progressLoaded || !pathTermsLoaded) return null;
    // One puzzle per card. A later fetch or a progress write must not hand a
    // card that is already on screen a different grid.
    if (frozenPuzzleRef.current?.key === cardKey) return frozenPuzzleRef.current.puzzle;
    const seen = new Set<string>();
    for (const row of Object.values(progress)) {
      if ((row.correct_count ?? 0) + (row.incorrect_count ?? 0) > 0) seen.add(row.term_id);
    }
    // Terms answered earlier in this lesson stay out. They were reviewed
    // minutes ago, and a second review now would stretch their schedule.
    const answered = new Set(useLessonStore.getState().results.map((r) => r.termId));
    answered.delete(currentTerm.id);
    const puzzle = buildLessonCrossword({
      primary: currentTerm,
      pool: distractorPool.filter((t) => !answered.has(t.id)),
      seenTermIds: seen,
      seed: `${lesson.sessionId}:${currentTerm.id}:${lesson.currentIndex}`,
    });
    frozenPuzzleRef.current = { key: cardKey, puzzle };
    return puzzle;
    // `progress` is left out on purpose, see the note on quizType below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTerm, cardKey, distractorPool, progressLoaded, pathTermsLoaded]);
  const crosswordReady = crosswordPuzzle !== null;

  const peers = useMemo(() => {
    if (!currentTerm) return [];
    const seen = progress[currentTerm.id];
    return lessonPeers(currentTerm, distractorPool, (seen?.correct_count ?? 0) + (seen?.incorrect_count ?? 0));
  }, [currentTerm, distractorPool, progress]);
  const peerNames = useMemo(() => peers.map(t => t.term), [peers]);

  const quizType = useMemo(() => {
    if (!currentTerm) return 'mc';
    // v0.1 brand: "now use it →" runtime loop. When the user has tapped the
    // secondary CTA after a correct MC/Fill/Match, force-render the SAME term
    // in sentence-mode so they immediately get a chance to flex the muscle.
    // The flag clears on advance, so the next card flows back into the
    // normal quiz-type rotation.
    if (lesson.sentenceModeFor === currentTerm.id) return 'sentence';
    // Once everything the pick depends on has loaded, the pick for this card
    // is final. A fetch that lands later cannot swap the card under the learner.
    if (frozenTypeRef.current?.key === cardKey) return frozenTypeRef.current.type;
    // The lesson mix: rotate across formats, and lean on applied ones once a
    // term has been seen. History is read straight from the store, at the
    // moment this card appears, for the same reason `progress` is not a dep.
    const results = useLessonStore.getState().results;
    const picked = pickLessonFormat({
      termIndex: lesson.currentIndex,
      hasFillBlank: peers.length === 3 && !!currentTerm.fill_in_blank_sentence,
      progress: progress[currentTerm.id] ?? null,
      history: results.map((r) => r.quizType),
      termHistory: results.filter(r => r.termId === currentTerm.id).map(r => r.quizType),
      canMatch: peers.length === 3,
      eligible: {
        scenario: !!scenarioModule?.eligibleScenarioTermIds.has(currentTerm.id),
        transcript: !!transcriptModule?.eligibleTranscriptTermIds.has(currentTerm.id),
        visual: eligibleVisualTermIds.has(currentTerm.id),
        crossword: crosswordReady,
      },
    });
    if (progressLoaded && pathTermsLoaded && scenarioModule && transcriptModule) {
      frozenTypeRef.current = { key: cardKey, type: picked };
    }
    return picked;
    // Once resolved, the frozen pick survives progress and peer updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTerm, cardKey, lesson.currentIndex, lesson.sentenceModeFor, scenarioModule, transcriptModule, progressLoaded, pathTermsLoaded, crosswordReady, peers]);

  // B+1.7 — when the picker selects xworld for a term we haven't built a
  // question for yet, fetch the personalized rendering and try to build.
  // Cache the result (or null) so re-encounters in the same lesson don't
  // re-fetch. Personalization disabled / no cache row → null → MC fallback.
  useEffect(() => {
    if (!currentTerm || quizType !== 'xworld') return;
    if (xworldCache[currentTerm.id] !== undefined) return;
    const termId = currentTerm.id;
    let cancelled = false;
    void (async () => {
      try {
        const result = await fetchPersonalizedRendering(termId);
        if (cancelled) return;
        // Quiz material comes only from a fresh rendering. A stale one was
        // accepted by an older check or reported by the learner.
        const shown = displayableRendering(result);
        const personalized = shown
          ? {
              long_definition: shown.long_definition,
              example_in_sentence: shown.example_in_sentence,
            }
          : null;
        const question = buildXWorldQuestion(currentTerm, personalized, lesson.terms);
        setXworldCache((prev) => ({ ...prev, [termId]: question }));
      } catch {
        if (!cancelled) {
          setXworldCache((prev) => ({ ...prev, [termId]: null }));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentTerm, quizType, xworldCache, lesson.terms]);

  if (!currentTerm || !user) {
    return saving ? <p className="p-6 text-text-secondary" role="status">saving your last card…</p> : null;
  }

  // Show the LearnCard prelude when (a) this is the user's first encounter with
  // the term AND (b) we haven't already shown it earlier in this lesson session.
  // The second guard means navigating back via swipe re-renders the LearnCard
  // for an unseen term but never re-shows one the user already dismissed.
  const showLearnCard =
    isFirstEncounter(currentTerm.id, progress) &&
    !lesson.learnCardSeenForTerm[currentTerm.id];

  function currentSession() {
    const s = useLessonStore.getState();
    return mounted.current && s.active && s.sessionId === session && s.ownerId === useUserStore.getState().user?.id;
  }

  async function handleAnswer(outcome: LessonOutcome, graderXp?: number, sentence = false, crossword?: CrosswordWordResult[]) {
    const state = useLessonStore.getState();
    if (!currentTerm || !user || !currentSession() || inFlight.current || state.pausedAt !== null
      || state.currentIndex !== lesson.currentIndex || state.sentenceModeFor !== lesson.sentenceModeFor) return;
    inFlight.current = true;
    setSaving(true);
    const retry = outcome === 'wrong' && (lesson.relearnCount[currentTerm.id] ?? 0) < RELEARN_CAP;

    let xpEarned = 0;
    if (outcome === 'ungraded') {
      xpEarned = 0;
    } else if (quizType === 'sentence') {
      xpEarned = graderXp ?? 0;
    } else if (outcome === 'correct') {
      xpEarned = XP.CORRECT_ANSWER;
    }

    // B+1.16 in-lesson feedback. Spawn a fresh XpFloater on positive XP
    // (correct + sentence-pass + sentence-partial all qualify). Track combo
    // count for the "X in a row" pill — increments on correct/partial,
    // resets on wrong. partial counts toward combo because the user DID
    // know enough to spell it out — translator-not-professor view.
    if (xpEarned > 0) {
      setXpFloater((prev) => ({ value: xpEarned, id: prev.id + 1 }));
    }
    if (outcome === 'wrong') {
      setComboCount(0);
    } else if (outcome !== 'ungraded') {
      setComboCount((c) => {
        const next = c + 1;
        if (next >= 3) {
          // Force a fresh combo-flash key so the pill re-runs its animation
          // even when the count was already >=3 (e.g. 3 → 4).
          setComboFlashId((id) => id + 1);
        }
        return next;
      });
    }

    // Checkpoint *before* any network work. A reload while recording this
    // answer cannot offer the same card for XP again, even on the final card.
    lesson.submitCard({ termId: currentTerm.id, outcome, xpEarned, quizType },
      sentence ? 'sentence' : retry ? 'retry' : 'advance');
    try {
      if (crossword) await recordCrosswordReviews(crossword);
      if (outcome === 'ungraded') return;
      const { row, mastered } = await recordAnswer({
        userId: user.id,
        term: currentTerm,
        outcome,
        prev: progress[currentTerm.id],
      });
      if (!currentSession()) return;
      // W2 — keep local progress in sync so a second encounter of this same term within
      // the same lesson uses the freshly-updated EMA / SRS interval, not the stale row
      // that was loaded once at mount.
      setProgress((prev) => ({ ...prev, [currentTerm.id]: row }));
      if (mastered) {
        // B+1.16: special celebration for the user's VERY FIRST mastery.
        // Confetti burst + a different toast that names the moment. After
        // this fires once, the localStorage flag is set so subsequent
        // masteries get the standard treatment. Per-device, intentionally —
        // a small extra dopamine hit on a second device is fine.
        const isFirst = !hasCelebratedFirstMastery(user.id);
        if (isFirst) {
          markFirstMasteryCelebrated(user.id);
          setFirstMasteryConfetti(true);
          pushToast(
            `first term mastered: ${currentTerm.term} (+${XP.TERM_MASTERED} XP)`,
            'success',
          );
        } else {
          pushToast(`mastered: ${currentTerm.term} (+${XP.TERM_MASTERED} XP)`, 'success');
        }
        // B+1.6 — also record on the lesson store so the summary screen
        // can render the `// mastered` chip strip. Toast is the in-the-
        // moment recognition; the chip is the lasting one.
        lesson.recordMastery(currentTerm.id);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[lesson-runner] recordAnswer failed:', err);
    } finally {
      inFlight.current = false;
      if (currentSession()) {
        setSaving(false);
        const next = useLessonStore.getState();
        if (next.currentIndex >= next.terms.length) navigate('/lesson/summary', { replace: true });
        else if (stopAt && next.currentIndex >= stopAt) {
          remind(0);
          setDiscard(false);
          setConfirmExit(true);
        }
      }
    }
  }

  /**
   * A finished crossword is a review of every word in it. The current term
   * goes through handleAnswer like any other card. The other words are terms
   * the learner has met before, so each one is recorded as a review too and
   * its next review date moves. A word with no progress row is skipped.
   */
  async function recordCrosswordReviews(results: CrosswordWordResult[]) {
    if (!currentTerm || !user) return;
    const termById = new Map(distractorPool.map((t) => [t.id, t] as const));
    // The puzzle already leaves out terms answered this lesson. This second
    // check covers a lesson resumed with results the puzzle did not see.
    const answered = new Set(useLessonStore.getState().results.map((r) => r.termId));
    const others = results.filter((r) => r.termId !== currentTerm.id && !answered.has(r.termId));
    const written = await Promise.all(
      others.map(async (r) => {
        const term = termById.get(r.termId);
        const prev = progress[r.termId];
        if (!term || !prev || (prev.correct_count ?? 0) + (prev.incorrect_count ?? 0) === 0) return null;
        try {
          const { row } = await recordAnswer({ userId: user.id, term, outcome: r.outcome, prev });
          return row;
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('[lesson-runner] crossword review write failed:', err);
          return null;
        }
      }),
    );
    const rows = written.filter((row): row is UserProgressRow => row !== null);
    if (rows.length > 0) {
      setProgress((prev) => {
        const next = { ...prev };
        for (const row of rows) next[row.term_id] = row;
        return next;
      });
    }
  }

  function handleCrosswordComplete(results: CrosswordWordResult[]) {
    const mine = results.find(r => r.termId === currentTerm?.id);
    return handleAnswer(mine?.outcome ?? 'correct', undefined, false, results);
  }

  function handleUseInSentence() {
    if (lesson.sentenceModeFor !== currentTerm?.id) return handleAnswer('correct', undefined, true);
  }

  // U10 fix: Stable progress denominator based on initial distinct-term count.
  // Relearn requeues append extra cards to `terms`, but `initialTermsCount` stays
  // constant so progress is strictly monotonic and never retreats.
  const stableDenominator =
    lesson.initialTermsCount > 0
      ? lesson.initialTermsCount
      : lesson.terms.length > 0
        ? lesson.terms.length
        : 1;
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round((lesson.currentIndex / stableDenominator) * 100)),
  );
  const xpSoFar = lesson.results.reduce((s, r) => s + r.xpEarned, 0);
  const totalCards = Math.max(stableDenominator, lesson.terms.length);
  const cardNumber = Math.min(lesson.currentIndex + 1, totalCards);

  const inRetry = lesson.currentIndex >= stableDenominator;
  const pendingRetries = totalCards - Math.max(stableDenominator, lesson.currentIndex);
  const isReview = lesson.mode === 'review';

  // Which card the user is looking at when they tap "ask a question" — so the
  // saved question carries the right context back to the /questions inbox.
  // path-intro / learn precede the quiz rotation; otherwise it's the live
  // quizType. (QuizType ⊂ LessonQuestionCardMode, so this is type-safe.)
  const questionCardMode = pathIntroOpen
    ? 'path-intro'
    : showLearnCard
      ? 'learn'
      : quizType;

  return (
    <div className="min-h-screen flex flex-col bg-bg-base safe-top relative">
      {/* v2: drop bottom border on header — the progress bar IS the divider. */}
      <header className="px-4 py-3 bg-bg-base/95 backdrop-blur lg:px-0">
        {/* On desktop the controls line up with the app bar above, which
            uses the same max-w-6xl column with px-8 inside it. */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 lg:px-8">
        <button
          type="button"
          onClick={() => { setDiscard(false); setConfirmExit(true); }}
          className="bg-bg-base flex items-center justify-center text-text-secondary text-lg rounded-md active:bg-surface-card transition-colors min-w-[44px] min-h-[44px]"
          aria-label={isReview ? 'pause or exit review' : 'pause or exit lesson'}
          aria-haspopup="dialog"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="4" y="2" rx="1" width="4" height="16"/><rect x="12" y="2" rx="1" width="4" height="16"/></svg>
        </button>
        <div className="flex-1 flex flex-wrap items-center justify-center gap-x-2">
          {/* Review eyebrow — only renders in review mode. Keeps the
              "1 / 5" cardCount as the dominant numeral for both modes,
              with the eyebrow as a quiet mode marker so the user always
              knows whether they're learning or refreshing. */}
          {isReview && (
            <span
              className="text-sm font-mono text-accent-jargon-hi"
              aria-label="review session"
            >
              review
            </span>
          )}
          <span className="text-sm font-mono text-text-secondary tabular-nums">
            {cardNumber} / {totalCards}
            {stopAt > lesson.currentIndex && <span className="ml-2 text-accent-jargon-hi">break at {stopAt}</span>}
          </span>
        </div>
        {/* B+1.16 in-lesson momentum cluster:
            - combo pill (only at >= 3 in a row) — gives the lesson stakes
            - +xp running total — relative parent so XpFloater can absolutely
              position over it on each correct-answer fire */}
        <div className="flex items-center gap-2 shrink-0">
          {comboCount >= 3 && (
            <span
              key={comboFlashId}
              className="text-sm font-mono text-accent-jargon-hi bg-accent-jargon/[0.18] border border-accent-jargon rounded-full px-2 py-1 leading-none animate-combo-flash motion-reduce:animate-none"
              aria-label={`${comboCount} correct in a row`}
            >
              <span className="tabular-nums">{comboCount}</span>
              <span className="ml-1 hidden sm:inline">in a row</span><span className="sm:hidden">×</span>
            </span>
          )}
          <div className="relative text-sm font-mono text-text-secondary tabular-nums min-w-[40px] text-right">
            +{xpSoFar}
            {xpFloater.value > 0 && (
              <XpFloater
                key={xpFloater.id}
                value={xpFloater.value}
                onComplete={() => setXpFloater({ value: 0, id: xpFloater.id })}
              />
            )}
          </div>
          {/* In-lesson "ask a question" on-ramp — saves a question about the
              current card to the local queue (reviewable at /questions). The
              primary entry point; sits top-right as a quiet contextual action
              so it never competes with the answer controls below. */}
          <LessonQuestionButton
            userId={user.id}
            context={{
              lessonId: lesson.sessionId,
              sessionMode: lesson.mode,
              pathId: lesson.pathId,
              termId: currentTerm.id,
              term: currentTerm.term,
              cardMode: questionCardMode,
            }}
            answerer={answerer}
          />
        </div>
        </div>
      </header>

      {/* Progress bar sits flush below the header and acts as the divider.
          Gradient fill (Layer 4) animates 300ms ease-out on width changes.
          P5: bumped from h-1 (4pt) to h-4 (16pt) to match v2 spec — barely-visible
          hairline becomes a clear progress strip and proper visual divider.
          On desktop it is a thin 4pt line again, so the wide screen stays calm
          (Kevin, 2026-11-03). */}
      <div className="h-4 lg:h-1 w-full bg-border-default overflow-hidden">
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{
            width: `${progressPct}%`,
            backgroundImage:
              'linear-gradient(90deg, var(--accent-jargon), var(--accent-jargon-hi))',
          }}
        />
      </div>

      {((resumedAtIndex !== null && lesson.currentIndex === resumedAtIndex) || pendingRetries > 0) && (
        <p role="status" data-testid={lesson.currentIndex === resumedAtIndex ? 'resumed-banner' : undefined}
          className="bg-accent-jargon/[0.12] px-4 py-2 text-center text-sm text-accent-jargon-hi">
          {lesson.currentIndex === resumedAtIndex && `resumed at card ${cardNumber} of ${totalCards}`}
          {lesson.currentIndex === resumedAtIndex && pendingRetries > 0 && ' · '}
          {pendingRetries > 0 && (inRetry ? `first pass done · ${pendingRetries} to retry` : `${pendingRetries} to retry after the first pass`)}
        </p>
      )}

      {/* Lesson body wrapper — caps the quiz card at a comfortable reading
          width on tablet/desktop so the focus mode reads as INTENTIONAL (a
          centered card on a dark stage), not "phone app stretched across
          1920px." On mobile (< md) `max-w-2xl` is unreached because viewport
          is narrower; the constraint only kicks in at tablet+. The flex+items
          stay so the card still fills available height. */}
      <div className="flex-1 flex flex-col min-h-0 w-full max-w-2xl mx-auto">
        {/* B+1.16 orientation pass: PathIntroCard fires BEFORE LearnCard
            and quiz cards on the user's first lesson in any path. one-shot
            per user × path via the localStorage flag. tap "let's go →"
            writes the flag + dismisses; subsequent lessons in the same
            path skip the intro entirely (already seen). */}
        {saving ? (
          <p role="status" className="p-4 text-text-secondary">saving your answer…</p>
        ) : pathIntroOpen && lesson.pathId ? (
          <PathIntroCard
            key={`path-intro-${lesson.pathId}`}
            pathId={lesson.pathId as PathId}
            termCount={lesson.terms.length}
            onReady={() => {
              if (user && lesson.pathId) {
                markPathIntroSeen(user.id, lesson.pathId);
              }
              setPathIntroOpen(false);
            }}
          />
        ) : !progressLoaded ? (
          <p role="status" className="p-4 text-text-secondary">loading your progress…</p>
        ) : showLearnCard ? (
          <LearnCard
            learner={user.id}
            key={`learn-${currentTerm.id}`}
            term={currentTerm}
            onReady={() => lesson.markLearnCardSeen(currentTerm.id)}
          />
        ) : !pathTermsLoaded ? (
          <p role="status" className="p-4 text-text-secondary">loading related terms…</p>
        ) : (
          <>
            {quizType === 'mc' && (
              <QuizCardMc
                peers={peers}
                key={currentTerm.id + lesson.currentIndex}
                term={currentTerm}
                onAnswer={handleAnswer}
                onUseInSentence={handleUseInSentence}
              />
            )}
            {quizType === 'fill' && (
              <QuizCardFill
                key={currentTerm.id + lesson.currentIndex}
                term={currentTerm}
                distractorTerms={peerNames}
                onAnswer={handleAnswer}
                onUseInSentence={handleUseInSentence}
              />
            )}
            {quizType === 'match' && (
              <QuizCardMatch
                key={currentTerm.id + lesson.currentIndex}
                primaryTerm={currentTerm}
                pool={peers}
                onAnswer={handleAnswer}
                onUseInSentence={handleUseInSentence}
              />
            )}
            {/* B+1.7 — xworld branch. Three states based on cache:
                  loading (undefined) → render MC as a graceful placeholder
                                        rather than a blank screen
                  failed  (null)       → permanent MC fallback for this term
                  ready  (question)   → render the xworld card
                The MC fallback uses the same key + onAnswer so the runner's
                advance/recordResult flow doesn't notice the swap. */}
            {quizType === 'xworld' &&
              (xworldCache[currentTerm.id] === undefined || xworldCache[currentTerm.id] === null ? (
                <QuizCardMc
                  peers={peers}
                  key={currentTerm.id + lesson.currentIndex}
                  term={currentTerm}
                  onAnswer={handleAnswer}
                  onUseInSentence={handleUseInSentence}
                />
              ) : (
                <QuizCardXWorld
                  key={currentTerm.id + lesson.currentIndex + '-xw'}
                  term={currentTerm}
                  question={xworldCache[currentTerm.id]!}
                  onAnswer={handleAnswer}
                  onUseInSentence={handleUseInSentence}
                />
              ))}
            {/* Scenario card — application-tier quiz. Eligibility is gated
                by `eligibleScenarioTermIds` at the picker layer, so this
                branch only fires when scenarioForTermId() is guaranteed
                to return a value. The defensive `scenario ?? null` +
                MC fallback covers the case where someone reorders the
                content layer in a future PR and forgets to keep the
                eligibility set in sync — never blank-card. */}
            {quizType === 'scenario' &&
              (() => {
                const scenario = scenarioModule?.scenarioForTermId(currentTerm.id);
                if (!scenario) {
                  return (
                    <QuizCardMc
                      peers={peers}
                      key={currentTerm.id + lesson.currentIndex}
                      term={currentTerm}
                      onAnswer={handleAnswer}
                      onUseInSentence={handleUseInSentence}
                    />
                  );
                }
                return (
                  <QuizCardScenario
                    key={currentTerm.id + lesson.currentIndex + '-sc'}
                    term={currentTerm}
                    scenario={scenario}
                    onAnswer={handleAnswer}
                    onUseInSentence={handleUseInSentence}
                  />
                );
              })()}
            {/* Transcript card — "spotted in the wild" recognition.
                Mirrors the scenario branch's defensive shape: same
                `eligibleTranscriptTermIds` gate at the picker layer means
                this branch only fires when getTranscript() is guaranteed
                to return a value, but a defensive null-guard + MC
                fallback covers any future content-layer drift. Never
                blank-card. */}
            {quizType === 'transcript' &&
              (() => {
                const transcript = transcriptModule?.getTranscript(currentTerm.id);
                if (!transcript) {
                  return (
                    <QuizCardMc
                      peers={peers}
                      key={currentTerm.id + lesson.currentIndex}
                      term={currentTerm}
                      onAnswer={handleAnswer}
                      onUseInSentence={handleUseInSentence}
                    />
                  );
                }
                return (
                  <QuizCardTranscript
                    key={currentTerm.id + lesson.currentIndex + '-tr'}
                    term={currentTerm}
                    transcript={transcript}
                    onAnswer={handleAnswer}
                    onUseInSentence={handleUseInSentence}
                  />
                );
              })()}
            {/* Visual card: a diagram of how this term connects to its
                neighbours, with one small job (order the steps, or tap the
                matching box). Gated on eligibleVisualTermIds by the picker,
                with the same never-blank MC fallback as scenario. */}
            {quizType === 'visual' &&
              (() => {
                const visual = visualForTermId(currentTerm.id);
                if (!visual) {
                  return (
                    <QuizCardMc
                      peers={peers}
                      key={currentTerm.id + lesson.currentIndex}
                      term={currentTerm}
                      onAnswer={handleAnswer}
                      onUseInSentence={handleUseInSentence}
                    />
                  );
                }
                return (
                  <QuizCardVisual
                    key={currentTerm.id + lesson.currentIndex + '-vz'}
                    term={currentTerm}
                    spec={visual}
                    onAnswer={handleAnswer}
                  />
                );
              })()}
            {/* Mini crossword: this term plus terms already met in the path. */}
            {quizType === 'crossword' &&
              (crosswordPuzzle ? (
                <QuizCardCrossword
                  key={currentTerm.id + lesson.currentIndex + '-cw'}
                  puzzle={crosswordPuzzle}
                  sourceLabel={PATH_META[currentTerm.path]?.label ?? 'terms you have met'}
                  onComplete={handleCrosswordComplete}
                />
              ) : (
                <QuizCardMc
                  peers={peers}
                  key={currentTerm.id + lesson.currentIndex}
                  term={currentTerm}
                  onAnswer={handleAnswer}
                  onUseInSentence={handleUseInSentence}
                />
              ))}
            {quizType === 'sentence' && (
              <QuizCardSentence
                // Suffix the key with `-use` when this is the "now use it →"
                // sentence override so React unmounts the previous quiz card
                // (MC/Fill/Match) and mounts a fresh sentence card with no
                // stale state. For the natural sentence-quiz at index 3, the
                // key reduces to the original `id+index`.
                key={
                  lesson.sentenceModeFor === currentTerm.id
                    ? `${currentTerm.id}-${lesson.currentIndex}-use`
                    : currentTerm.id + lesson.currentIndex
                }
                term={currentTerm}
                onAnswer={(o, xp) => handleAnswer(o, xp)}
              />
            )}
          </>
        )}
      </div>

      {confirmExit && (
        <dialog ref={dialog} aria-labelledby="pause-heading" onCancel={() => setConfirmExit(false)}
          className="fixed inset-0 m-auto max-h-[90vh] overflow-y-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-border-default bg-surface-card-hi p-4 sm:p-6 text-text-primary backdrop:bg-black/60">
          <h2 className="text-lg font-semibold" id="pause-heading">
            {discard ? `discard this ${lesson.mode}?` : `pause ${lesson.mode}?`}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {discard ? 'this clears your place and ends the session without a completion bonus. recorded reviews stay on your account.' :
              `${lesson.currentIndex} of ${totalCards} cards complete. resume at card ${cardNumber} from Today on this device. unfinished answers restart.`}
          </p>
          {!lessonSavedLocally() && <p role="alert" className="mt-2 text-sm">storage unavailable. stay in this tab to keep your place.</p>}
          <div className="mt-4 grid gap-2">
            <button type="button" disabled={saving}
              className={`min-h-[48px] rounded-lg font-semibold ${discard ? 'bg-accent-triage' : 'bg-accent-jargon'}`}
              onClick={() => {
                if (!currentSession() || inFlight.current) return;
                if (discard) lesson.reset();
                else lesson.pause();
                navigate('/home', { replace: true });
              }}>
              {discard ? 'discard and exit' : 'pause and return to Today'}
            </button>
            <button type="button" className="min-h-[44px] rounded-lg border border-border-default bg-bg-base"
              onClick={() => setConfirmExit(false)}>keep going</button>
            {!discard && (stopAt > lesson.currentIndex || totalCards - lesson.currentIndex > 3) &&
              <div className="mt-2 space-y-2 border-t border-border-default pt-3">
                <p className="text-sm text-text-secondary">{stopAt > lesson.currentIndex
                  ? 'break after card ' + stopAt + ' · change reminder' : 'or remind me to pause after…'}</p>
                <div className="flex flex-wrap gap-2">
                  {[3,5,10].filter(n => n + lesson.currentIndex < totalCards).map(n =>
                    <button type="button" key={n} disabled={saving}
                      className="min-h-[44px] flex-1 rounded-lg border border-border-default bg-bg-base px-2 text-sm"
                      onClick={() => { remind(lesson.currentIndex + n); setConfirmExit(false); }}>
                      {n} cards
                    </button>)}
                  {!!stopAt && <button type="button" className="min-h-[44px] rounded-lg bg-surface-card-hi px-2 text-sm text-accent-jargon-hi"
                    onClick={() => { remind(0); setConfirmExit(false); }}>clear reminder</button>}
                </div>
              </div>}
            {!discard && <button type="button" className="min-h-[44px] rounded-lg bg-surface-card-hi text-sm text-text-secondary"
              onClick={() => setDiscard(true)}>discard this session…</button>}
          </div>
        </dialog>
      )}

      {/* B+1.16: first-mastered-term confetti. One-shot per user-device.
          Mounted at the runner level so it overlays the quiz card without
          interrupting the auto-advance flow. The flag is set in handleAnswer
          BEFORE the celebration fires so a defensive double-fire (StrictMode,
          fast double-tap) doesn't trigger twice. */}
      <Confetti
        active={firstMasteryConfetti}
        onComplete={() => setFirstMasteryConfetti(false)}
      />
    </div>
  );
}

