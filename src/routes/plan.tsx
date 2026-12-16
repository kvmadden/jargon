import { PracticeEntry } from '../practice/entry';
import { ErrorCard } from '../components/error-card';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBoundary } from './error-boundary';
import { GoalCard } from '../components/goal-card';
import { useToastStore } from '../components/toast';
import { ascentReadMessage, readAscentPlan, type AscentPlanRead } from '../lib/ascent-plan';
import { GUIDED_PROGRAMS, GUIDED_PROGRAM_IDS, type GuidedProgramId } from '../lib/guided-programs';
import { dayKey, isDateKey, makeGoal, programTermIds, type GoalStatus, type PlanGoal } from '../lib/plan';
import { PINNED_GOAL_PREFIX, useStudyData } from '../lib/use-study-data';

// Plan (2026-12-08). A goal is a course plus a date. This screen shows each
// goal's pace and lets the learner add one, date it, or bring the courses in
// from an Ascent cert plan export. Goals are saved on this device.

const PAGE = 'mx-auto w-full max-w-md px-4 py-6 md:max-w-2xl lg:max-w-6xl lg:px-8 lg:py-8';
const EYEBROW = 'font-mono text-xs text-text-secondary';
const FIELD =
  'min-h-[44px] w-full rounded-lg border border-border-default bg-bg-base px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-jargon focus:outline-none';
const QUIET_BUTTON =
  'inline-flex min-h-[44px] items-center rounded-lg border border-border-default px-4 text-sm text-text-primary transition-colors hover:border-accent-jargon/60';
const STRONG_BUTTON =
  'inline-flex min-h-[44px] items-center justify-center rounded-lg border border-accent-jargon/60 px-4 text-sm font-semibold text-accent-jargon-hi transition-colors hover:bg-accent-jargon/[0.12] disabled:opacity-40';

// A date typed on a keyboard arrives one digit at a time, and the half-typed
// values are real dates in the year 2 or 202. The field keeps its own draft
// and saves only a whole date that is today or later. Leaving the field empty
// clears the date, and anything else falls back to what was saved.
function GoalDateField({ today, saved, label, onSave }: { today: string; saved: string; label: string; onSave: (value: string) => void }) {
  const [draft, setDraft] = useState(saved);
  useEffect(() => setDraft(saved), [saved]);
  return (
    <input
      type="date"
      min={today}
      value={draft}
      onChange={(e) => {
        const value = e.target.value;
        setDraft(value);
        if (isDateKey(value) && value >= today && value !== saved) onSave(value);
      }}
      onBlur={() => {
        if (draft === '' && saved !== '') onSave('');
        else if (draft !== saved) setDraft(saved);
      }}
      aria-label={label}
      className={FIELD}
    />
  );
}

export default function Plan() {
  return (
    <ErrorBoundary>
      <PlanContent />
    </ErrorBoundary>
  );
}

function PlanContent() {
  const data = useStudyData();
  const pushToast = useToastStore((s) => s.push);
  const [adding, setAdding] = useState(false);
  const [course, setCourse] = useState<GuidedProgramId | null>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [pasted, setPasted] = useState('');
  const [ascentOpen, setAscentOpen] = useState(false);
  const [ascent, setAscent] = useState<AscentPlanRead | null>(null);
  const today = dayKey();

  const picture = data.picture;
  const taken = useMemo(() => new Set(data.planGoals.map((g) => g.programId)), [data.planGoals]);
  const openCourses = GUIDED_PROGRAM_IDS.filter((id) => !taken.has(id));

  function masteredIn(programId: GuidedProgramId): number {
    if (!picture) return 0;
    return programTermIds(programId).reduce((n, id) => n + (picture.masteredIds.has(id) ? 1 : 0), 0);
  }

  function startedIn(programId: GuidedProgramId): number {
    return programTermIds(programId).reduce((n, id) => n + (data.progress[id] ? 1 : 0), 0);
  }

  function save(next: PlanGoal[], done: string) {
    if (data.setGoals(next)) pushToast(done, 'success');
    else pushToast("couldn't save the plan on this device.", 'error');
  }

  function addGoal(programId: GuidedProgramId, opts: { name?: string; targetDate?: string | null; source?: 'you' | 'ascent' } = {}) {
    if (data.goals.some((g) => g.programId === programId)) return;
    const goal = makeGoal({
      programId,
      name: opts.name,
      targetDate: opts.targetDate ?? null,
      mastered: masteredIn(programId),
      started: startedIn(programId),
      source: opts.source,
    });
    save([...data.goals, goal], `added ${goal.name ?? GUIDED_PROGRAMS[programId].title} to your plan.`);
  }

  function setGoalDate(status: GoalStatus, value: string) {
    const targetDate = isDateKey(value) ? value : null;
    const goal = status.goal;
    if (goal.id.startsWith(PINNED_GOAL_PREFIX)) {
      // The pinned course becomes a saved goal the moment it gets a date.
      if (!targetDate) return;
      addGoal(goal.programId, { targetDate });
      return;
    }
    save(
      data.goals.map((g) => (g.id === goal.id ? { ...g, targetDate } : g)),
      targetDate ? 'date saved.' : 'date cleared.',
    );
  }

  function removeGoal(status: GoalStatus) {
    save(data.goals.filter((g) => g.id !== status.goal.id), `removed ${status.title} from your plan. your progress is kept.`);
  }

  function submitNew(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    addGoal(course, { name, targetDate: isDateKey(date) ? date : null });
    setAdding(false);
    setCourse(null);
    setName('');
    setDate('');
  }

  if (data.status === 'loading') {
    return (
      <div className={PAGE} aria-busy="true" aria-label="loading plan">
        <div className="h-[128px] animate-pulse rounded-xl border border-border-default bg-surface-card motion-reduce:animate-none" />
      </div>
    );
  }
  if (data.status === 'error' || !picture) {
    return <ErrorCard title="couldn't load your plan" onRetry={data.reload} />;
  }

  const goals = picture.goals;

  return (
    <div className={PAGE}>
      <h1 className="text-2xl font-semibold text-text-primary">your plan</h1>
      <p className="mt-1 text-sm text-text-secondary">a goal is a course and a date. jargon works out the daily pace.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[5fr_4fr] lg:gap-8">
        <div className="flex flex-col gap-3">
          {goals.length === 0 && (
            <div className="rounded-xl border border-dashed border-border-default p-4">
              <p className="text-sm font-semibold text-text-primary">no goals yet.</p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                add the course you are studying for and the day you need it by.
              </p>
            </div>
          )}
          {goals.map((status) => {
            const pinned = status.goal.id.startsWith(PINNED_GOAL_PREFIX);
            return (
              <GoalCard key={status.goal.id} status={status} lead={picture.topGoal?.goal.id === status.goal.id}>
                <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border-default pt-4">
                  <label className="flex min-w-[160px] flex-1 flex-col gap-1 text-xs text-text-secondary">
                    need it by
                    <GoalDateField
                      today={today}
                      saved={status.goal.targetDate ?? ''}
                      label={`date for ${status.title}`}
                      onSave={(value) => setGoalDate(status, value)}
                    />
                  </label>
                  <Link to={`/program/${status.goal.programId}`} className={QUIET_BUTTON}>
                    open the course →
                  </Link>
                  {!pinned && (
                    <button type="button" onClick={() => removeGoal(status)} className="inline-flex min-h-[44px] items-center px-2 text-sm text-text-secondary underline underline-offset-4">
                      remove
                    </button>
                  )}
                </div>
                {pinned && (
                  <p className="mt-3 text-xs text-text-secondary">this is the course pinned to your profile. give it a date to plan it.</p>
                )}
                {status.goal.source === 'ascent' && <p className="mt-3 text-xs text-text-secondary">from your ascent cert plan.</p>}
              </GoalCard>
            );
          })}

          {!adding && openCourses.length > 0 && (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="min-h-[56px] rounded-xl border border-dashed border-accent-jargon/60 px-4 text-sm font-semibold text-accent-jargon-hi transition-colors hover:bg-accent-jargon/[0.12]"
            >
              + add a goal
            </button>
          )}

          {adding && (
            <form onSubmit={submitNew} aria-label="add a goal" className="flex flex-col gap-4 rounded-xl border border-border-default bg-surface-card p-4">
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-semibold text-text-primary">which course?</legend>
                {openCourses.map((id) => {
                  const program = GUIDED_PROGRAMS[id];
                  const picked = course === id;
                  return (
                    <label
                      key={id}
                      className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 ${
                        picked ? 'border-accent-jargon bg-accent-jargon/[0.12]' : 'border-border-default'
                      }`}
                    >
                      <input
                        type="radio"
                        name="course"
                        value={id}
                        checked={picked}
                        onChange={() => setCourse(id)}
                        className="h-4 w-4 accent-[var(--accent-jargon)]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-text-primary">{program.title}</span>
                        <span className="block text-xs text-text-secondary">{program.duration}</span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
              <label className="flex flex-col gap-1 text-xs text-text-secondary">
                need it by (you can set this later)
                <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-text-secondary">
                your own name for it (stays on this device)
                <input
                  type="text"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="the exam, the next interview"
                  className={FIELD}
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={!course} className={STRONG_BUTTON}>
                  add goal
                </button>
                <button type="button" onClick={() => setAdding(false)} className={QUIET_BUTTON}>
                  cancel
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <PracticeEntry plan />
          {!ascentOpen ? (
            <button type="button" onClick={() => setAscentOpen(true)} className={`${QUIET_BUTTON} self-start`}>
              bring in a cert plan from ascent
            </button>
          ) : (
          <>
          <h2 className={EYEBROW}>// from ascent</h2>
          <section aria-label="ascent cert plan" className="rounded-xl border border-border-default bg-surface-card p-4">
            <p className="text-sm font-semibold text-text-primary">bring in your cert plan</p>
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">
              jargon can't read ascent on its own yet. paste the cert plan export and it picks out the courses.
            </p>
            <textarea
              value={pasted}
              onChange={(e) => {
                setPasted(e.target.value);
                setAscent(null);
              }}
              aria-label="ascent cert plan export"
              placeholder="paste the export here"
              rows={3}
              className={`${FIELD} mt-3 py-3 font-mono text-xs`}
            />
            <button type="button" onClick={() => setAscent(readAscentPlan(pasted))} disabled={!pasted.trim()} className={`${STRONG_BUTTON} mt-3`}>
              read it
            </button>
            {ascent && (
              <p role="status" className="mt-3 text-sm text-text-primary/80">
                {ascentReadMessage(ascent)}
              </p>
            )}
            {ascent?.ok && ascent.links.length > 0 && (
              <ul className="mt-3 flex flex-col gap-2">
                {ascent.links.map((link) => {
                  const program = GUIDED_PROGRAMS[link.programId];
                  const inPlan = data.goals.some((g) => g.programId === link.programId);
                  return (
                    <li key={link.programId} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-default p-3">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-text-primary">{program.title}</span>
                        <span className="block text-xs text-text-secondary">
                          {link.certName}
                          {link.done ? ' · done in ascent' : ''}
                        </span>
                      </span>
                      {inPlan ? (
                        <span className="rounded-full border border-border-default px-3 py-1 text-xs text-text-secondary">in your plan</span>
                      ) : (
                        <button type="button" onClick={() => addGoal(link.programId, { source: 'ascent' })} className={STRONG_BUTTON}>
                          add
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          </>
          )}
          <p className="text-xs leading-relaxed text-text-secondary">
            your plan is saved on this device. it does not follow you to another phone or computer yet.
          </p>
        </div>
      </div>
    </div>
  );
}
