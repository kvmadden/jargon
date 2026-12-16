import { PracticeResume } from '../practice/PracticeResume';
import { PracticeEntry } from '../practice/entry';
import { lessonTarget } from '../practice/lesson-target';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../stores/user-store';
import { useSettingsStore } from '../stores/settings-store';
import { ErrorBoundary } from './error-boundary';
import { fetchWeeklyPortraitData } from '../lib/data';
import type { WeeklyPortraitData } from '../lib/data';
import type { PathId } from '../lib/database.types';
import { STUDY_PATH } from '../lib/app-chrome';
import { dayKey } from '../lib/plan';
import { continueDetail, continueHeadline } from '../lib/study-picture';
import { useStudyData } from '../lib/use-study-data';
import { ErrorCard } from '../components/error-card';
import { GoalCard } from '../components/goal-card';
import { LessonQuestionUpdateNotice } from '../components/lesson-question-update-notice';
import { lessonQuestionSummary } from '../lib/lesson-question-service';
import { lessonInProgress } from './study';

// Today (2026-12-08). The screen answers one question, "what do I study now?",
// with one card: how much is due and about how long it takes. The plan sits
// under it in a few lines. The path grid that used to fill this screen lives
// on the words screen.
//
// The card's action is a solid filled button at every size (Kevin,
// 2026-12-08, second pass): full width on a phone, where it is the biggest
// target on the screen, and sized to its label on a wide one. The first pass
// left it a plain text link on a phone and it read as a footnote.
//
// A wide screen has room for more than the phone's one column, so it also
// shows what the next session holds and a few other ways in. Those two cards
// stay off the phone, which keeps its one idea: continue.

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function todayLine(now: Date): string {
  return `${WEEKDAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;
}

/** The last seven days, oldest first, true where a lesson was logged. */
export function weekDots(studiedDays: readonly string[], now: Date = new Date()): boolean[] {
  const studied = new Set(studiedDays);
  const dots: boolean[] = [];
  for (let back = 6; back >= 0; back -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    dots.push(studied.has(dayKey(day)));
  }
  return dots;
}

export default function Home() {
  return (
    <ErrorBoundary>
      <HomeContent />
    </ErrorBoundary>
  );
}

const PAGE = 'mx-auto w-full max-w-md px-4 py-6 md:max-w-2xl lg:max-w-6xl lg:px-8 lg:py-8';
const EYEBROW = 'font-mono text-xs text-text-secondary';
const SIDE_DOOR =
  'inline-flex min-h-[44px] items-center rounded-full border border-border-default px-4 text-sm text-text-secondary transition-colors hover:border-accent-jargon/60 hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon';

function HomeContent() {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.update);
  const data = useStudyData();
  const [weeklyPortrait, setWeeklyPortrait] = useState<WeeklyPortraitData | null>(null);
  const [portraitDismissedLocally, setPortraitDismissedLocally] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchWeeklyPortraitData(user.id)
      .then((wp) => {
        if (!cancelled) setWeeklyPortrait(wp);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [user]);

  const picture = data.picture;
  const now = useMemo(() => new Date(), []);

  const newTermCount = useMemo(() => {
    if (!picture?.hasAnyProgress) return 0;
    if (!settings?.last_seen_whats_new_at) return 0;
    const since = new Date(settings.last_seen_whats_new_at).getTime();
    if (Number.isNaN(since)) return 0;
    const active = new Set<string>(picture.activePaths);
    return data.terms.filter((t) => {
      const ts = t.created_at ? new Date(t.created_at).getTime() : NaN;
      return active.has(t.path as PathId) && !Number.isNaN(ts) && ts > since;
    }).length;
  }, [data.terms, settings?.last_seen_whats_new_at, picture]);

  const savedQuestions = useMemo(() => (user?.id ? lessonQuestionSummary(user.id)?.active ?? 0 : 0), [user?.id]);

  // B+1.18: the end-of-week recap shows on a Sunday the first time, then
  // weekly after it is dismissed, and never for a week with no new terms.
  const shouldShowSelfPortrait = useMemo(() => {
    if (portraitDismissedLocally) return false;
    if (!weeklyPortrait || weeklyPortrait.newTerms === 0) return false;
    if (!settings) return false;
    const last = settings.last_seen_self_portrait_at;
    const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' }).format(new Date());
    const isSunday = weekday === 'Sun';
    if (last === null) return isSunday;
    const lastMs = new Date(last).getTime();
    if (Number.isNaN(lastMs)) return isSunday;
    return Date.now() - lastMs >= 7 * 24 * 60 * 60 * 1000;
  }, [weeklyPortrait, settings, portraitDismissedLocally]);

  async function handleDismissSelfPortrait() {
    setPortraitDismissedLocally(true);
    if (!user) return;
    try {
      await updateSettings(user.id, { last_seen_self_portrait_at: new Date().toISOString() });
    } catch (err) {
      console.error('[home] dismiss self-portrait failed', err);
    }
  }

  const resumable = lessonInProgress();
  const resumeLabel = resumable?.summary ? `view ${resumable.mode} results` :
    resumable ? `resume ${resumable.mode} · card ${resumable.card} of ${resumable.total}` : '';
  const resumeLink = resumable && <Link className={SIDE_DOOR + ' mb-4'} to={resumable.to}>{resumeLabel} →</Link>;

  const practice = user && <PracticeResume user={user.id} />;

  if (data.status === 'loading') {
    return (
      <div className={PAGE} aria-label="loading home">
        {resumeLink}{practice}
        <div className="grid gap-4 lg:grid-cols-[5fr_4fr] lg:gap-8" aria-busy="true">
          <div className="h-[192px] animate-pulse rounded-xl border border-border-default bg-surface-card motion-reduce:animate-none" />
          <div className="flex flex-col gap-3">
            <div className="h-[96px] animate-pulse rounded-xl border border-border-default bg-surface-card motion-reduce:animate-none" />
            <div className="h-[96px] animate-pulse rounded-xl border border-border-default bg-surface-card motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    );
  }

  if (data.status === 'error' || !picture) {
    return <>{(resumeLink || practice) && <div className={PAGE}>{resumeLink}{practice}</div>}<ErrorCard title="couldn't load today" onRetry={data.reload} /></>;
  }

  const session = picture.session;
  const caughtUp = !resumable && session.due === 0;
  const canKeepGoing = caughtUp && picture.more.kind !== 'none';
  const headline = resumable?.summary ? `${resumable.mode} complete` :
    resumable ? `card ${resumable.card} of ${resumable.total}` : continueHeadline(session);
  const detail = resumable?.summary ? 'your results are ready. open them to finish this session.' : resumable
    ? `${resumable.card - 1} complete · ${resumable.total - resumable.card + 1} left in this ${resumable.mode}.`
    : caughtUp
      ? `${picture.nextReviewText ? `${picture.nextReviewText}. ` : ''}${
          picture.more.kind === 'lesson'
            ? "today's count is met. one more lesson is there if you want it."
            : canKeepGoing
              ? 'every term here is mastered. a review keeps them sharp.'
              : 'nothing to study here yet.'
        }`
      : continueDetail(session, picture.newFrom, picture.practice);
  const cardTo = resumable ? resumable.to : caughtUp ? (canKeepGoing ? `${STUDY_PATH}?more=1` : '/words') : STUDY_PATH;
  const cardAction = resumable?.summary ? 'view results' : resumable
    ? `resume ${resumable.mode}`
    : caughtUp
      ? picture.more.kind === 'lesson'
        ? 'keep going'
        : canKeepGoing
          ? 'review anyway'
          : 'browse words'
      : 'start';
  const dots = weekDots(data.streakRows.map((r) => r.local_date), now);
  // Two goals on a phone, up to four where there is room.
  const shownGoals = picture.goals.filter((g) => g.state !== 'done').slice(0, 4);
  const upcoming = resumable ? null : picture.next.kind !== 'none' ? picture.next : picture.more.kind !== 'none' ? picture.more : null;
  const crosswordPath = picture.hasAnyProgress ? picture.featuredPath ?? picture.activePaths[0] ?? null : null;
  const weekLetters = dots.map((_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return WEEKDAYS[day.getDay()]!.charAt(0);
  });
  const studiedThisWeek = dots.filter(Boolean).length;

  return (
    <div className={PAGE}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className={EYEBROW}>// {todayLine(now)}</p>
        {data.streakDays > 0 && (
          <p
            className="rounded-full border border-border-default bg-surface-card px-3 py-1 text-xs text-text-secondary"
            aria-label={`${data.streakDays} day streak`}
          >
            <span className="font-mono tabular-nums text-accent-jargon-hi">{data.streakDays}</span> day streak
          </p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[5fr_4fr] lg:items-start lg:gap-x-8">
        <div className="flex flex-col gap-4">
          <Link
            to={cardTo}
            aria-label={resumeLabel || `continue: ${headline}. ${cardAction}`}
            className="group block rounded-xl border border-accent-jargon/60 p-6 transition-colors hover:border-accent-jargon focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon-hi lg:p-8"
            style={{ backgroundImage: 'linear-gradient(160deg, var(--accent-jargon-30), var(--accent-jargon-tint))' }}
          >
            <p className="font-mono text-xs text-accent-jargon-hi">{caughtUp ? 'today' : 'continue'}</p>
            <h1 className="mt-2 text-2xl font-semibold text-text-primary lg:text-display">{headline}</h1>
            <p className="mt-2 text-sm leading-relaxed text-text-primary/80 lg:text-base">{detail}</p>
            <span
              data-testid="continue-action"
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-accent-jargon px-8 text-base font-semibold text-text-primary transition-colors group-hover:bg-accent-jargon-hi group-active:bg-accent-jargon-lo lg:mt-6 lg:inline-flex lg:w-auto lg:min-w-[192px]"
            >
              {cardAction}
              <span aria-hidden="true">→</span>
            </span>
          </Link>

          {practice}

          {shouldShowSelfPortrait && weeklyPortrait && (
            <SelfPortraitPanel data={weeklyPortrait} onDismiss={handleDismissSelfPortrait} />
          )}

          {user && <LessonQuestionUpdateNotice userId={user.id} onOpenTerm={(termId) => navigate(lessonTarget(termId).href)} />}

          {(newTermCount > 0 || savedQuestions > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {newTermCount > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/whats-new')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-accent-jargon/40 px-4 text-sm text-accent-jargon-hi transition-colors hover:bg-accent-jargon/[0.12]"
                  aria-label={`${newTermCount} new terms`}
                >
                  <span className="font-mono tabular-nums">+{newTermCount}</span>
                  <span>new</span>
                </button>
              )}
              {savedQuestions > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/questions')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-accent-jargon/40 px-4 text-sm text-accent-jargon-hi transition-colors hover:bg-accent-jargon/[0.12]"
                  aria-label={`${savedQuestions} saved lesson questions`}
                >
                  <span className="font-mono tabular-nums">{savedQuestions}</span>
                  <span>lesson questions</span>
                </button>
              )}
            </div>
          )}

          {upcoming && (
            <section aria-label="next up" data-testid="next-up" className="hidden rounded-xl border border-border-default bg-surface-card p-6 lg:block">
              <h2 className={EYEBROW}>// next up</h2>
              <p className="mt-2 text-base font-semibold text-text-primary">
                {upcoming.kind === 'review'
                  ? `${Math.max(picture.reviewDue, upcoming.terms.length)} to review${picture.reviewDue > upcoming.terms.length ? `, starting with these ${upcoming.terms.length}` : ''}`
                  : `${upcoming.terms.length} ${upcoming.terms.length === 1 ? 'term' : 'terms'}${picture.newFrom ? ` from ${picture.newFrom}` : ''}`}
              </p>
              {/* Names only. A definition here would hand over the answers. */}
              <ul className="mt-4 flex flex-wrap gap-2">
                {upcoming.terms.map((t) => (
                  <li key={t.id} className="rounded-full border border-border-default px-3 py-1 font-mono text-sm text-accent-jargon-hi">
                    {t.term}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-label="something else" className="hidden rounded-xl border border-border-default bg-surface-card p-6 lg:block">
            <h2 className="text-sm font-semibold text-text-primary">pick something else</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {!resumable && picture.reviewDue > 0 && (
                <Link to="/review" className={SIDE_DOOR}>
                  review only
                </Link>
              )}
              {crosswordPath && (
                <Link to={`/crossword/${crosswordPath}`} className={SIDE_DOOR}>
                  a crossword
                </Link>
              )}
              <Link to="/words" className={SIDE_DOOR}>
                browse words
              </Link>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
        <section aria-label="your plan" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className={EYEBROW}>// your plan</h2>
            {picture.goals.length > 0 && (
              <Link to="/plan" className="inline-flex min-h-[44px] items-center px-2 text-sm text-accent-jargon-hi">
                the whole plan →
              </Link>
            )}
          </div>
          {shownGoals.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-default p-4">
              <p className="text-sm font-semibold text-text-primary">
                {picture.goals.length > 0 ? 'every goal is done.' : 'no plan yet.'}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                pick what you are studying for and a date. jargon works out how much to do each day.
              </p>
              <Link
                to="/plan"
                className="mt-3 inline-flex min-h-[44px] items-center rounded-lg border border-accent-jargon/60 px-4 text-sm font-semibold text-accent-jargon-hi"
              >
                set a goal →
              </Link>
            </div>
          ) : (
            shownGoals.map((status, index) => (
              <Link
                key={status.goal.id}
                to="/plan"
                className={`rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon ${index >= 2 ? 'hidden lg:block' : 'block'}`}
              >
                <GoalCard status={status} lead={picture.topGoal?.goal.id === status.goal.id} />
              </Link>
            ))
          )}
        </section>

        <PracticeEntry program={picture.topGoal?.goal.programId} words={upcoming?.terms} />
        <section aria-label="this week" className="rounded-xl border border-border-default bg-surface-card p-4 lg:p-6">
          <h2 className="text-sm font-semibold text-text-primary">this week</h2>
          <div className="mt-3 flex items-end gap-2 lg:gap-3" aria-hidden="true">
            {dots.map((on, i) => (
              <span key={i} className="flex flex-col items-center gap-1">
                <span className={`h-3 w-3 rounded-full lg:h-4 lg:w-4 ${on ? 'bg-accent-jargon' : 'bg-border-default'}`} />
                <span className={`font-mono text-2xs ${i === 6 ? 'text-text-primary' : 'text-text-secondary'}`}>{weekLetters[i]}</span>
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-text-secondary lg:text-sm">
            {studiedThisWeek === 0 && picture.masteredCount === 0
              ? 'your first lesson starts the count.'
              : `studied ${studiedThisWeek} of the last 7 days · ${picture.masteredCount} ${picture.masteredCount === 1 ? 'term' : 'terms'} mastered`}
          </p>
        </section>
        </div>
      </div>
    </div>
  );
}

interface SelfPortraitPanelProps {
  data: WeeklyPortraitData;
  onDismiss: () => void;
}

/**
 * End-of-week "self-portrait" — a factual recap of the user's
 * personalized renderings this week.
 *
 * EVERY NUMBER IN THIS PANEL COMES FROM A REAL personalize_log ROW.
 * The breakdown lines suppress themselves when their underlying value
 * is zero (e.g. if every term used analogies, the "plain english" line
 * doesn't render). Domain attribution (job/interest/heritage) is
 * deliberately NOT surfaced here — `personalize_log` does not yet
 * record which profile-domain the analogy was drawn from, and inventing
 * a breakdown would violate the operating principle ("do not lie. do
 * not hallucinate."). v2 follow-up when the Edge Function gains a
 * `chosen_domain` field on Pass 1's output.
 *
 * Voice: lowercase except proper nouns. No emoji, no exclamation, no
 * marketing fluff. Eyebrow + headline carry the moment; body is the
 * factual breakdown; footer dismisses to next week.
 */
function SelfPortraitPanel({ data, onDismiss }: SelfPortraitPanelProps) {
  const { newTerms, usedAnalogy, plainEnglish } = data;

  return (
    <section
      aria-label="your week"
      className="relative bg-surface-card border border-border-default rounded-lg p-4 flex flex-col gap-3"
      style={{
        // Subtle hi-tint inner top-edge highlight — same vocabulary as
        // the featured card, marking this as elevated/notable without
        // crossing into marketing-glossy. Resolves to accent-jargon-hi
        // at 20% via globals.css.
        boxShadow: 'inset 0 1px 0 0 var(--accent-jargon-hi-20)',
      }}
    >
      {/* Eyebrow — mono violet, lowercase, slash-prefix matches the
          // jargon wordmark voice. */}
      <p className="text-2xs font-mono uppercase tracking-wider text-accent-jargon-hi">
        // your week
      </p>

      {/* Headline — large text, plain English, the X comes from a real
          row count. Plural handled inline (1 new term vs 2 new terms). */}
      <h2 className="text-xl font-semibold text-text-primary leading-snug">
        you learned{' '}
        <span className="font-mono tabular-nums">{newTerms}</span>{' '}
        new {newTerms === 1 ? 'term' : 'terms'} this week.
      </h2>

      {/* Body — factual breakdown lines. Each line conditionally renders
          on its underlying count being non-zero so we never write "0 of
          X used analogies" (technically true but reads like a defeat).
          Intentional flat list, no bullets — keeps the voice as a
          report rather than a feature pitch. */}
      <div className="flex flex-col gap-1 text-sm text-text-secondary leading-relaxed">
        {usedAnalogy > 0 && (
          <p>
            <span className="font-mono tabular-nums text-text-primary">
              {usedAnalogy}
            </span>{' '}
            of{' '}
            <span className="font-mono tabular-nums text-text-primary">
              {newTerms}
            </span>{' '}
            used domain analogies
          </p>
        )}
        {plainEnglish > 0 && (
          <p>
            <span className="font-mono tabular-nums text-text-primary">
              {plainEnglish}
            </span>{' '}
            of{' '}
            <span className="font-mono tabular-nums text-text-primary">
              {newTerms}
            </span>{' '}
            were taught in plain english
          </p>
        )}
      </div>

      {/* Footer — single dismiss button, full-width align-end, 44pt
          touch target. Mono violet voice matches the eyebrow. */}
      <div className="flex justify-end mt-1">
        <button
          type="button"
          onClick={onDismiss}
          className="text-2xs font-mono text-accent-jargon-hi hover:text-text-primary active:text-text-primary transition-colors min-h-[44px] px-3 inline-flex items-center gap-1"
          aria-label="dismiss until next week"
        >
          // next week
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
