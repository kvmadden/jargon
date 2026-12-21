import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Flag,
  Highlighter,
  ListChecks,
  NotebookPen,
  StickyNote,
  Strikethrough,
  Undo2,
} from 'lucide-react';
import { primary, quiet } from '../challenge';
import {
  createRun,
  evaluate,
  lock,
  lower,
  reconcile,
  respond,
  skills,
  upper,
  valid,
  type Edit,
  type Form,
  type Run,
} from './engine';
import { aigpLessons } from '../aigp/lessons';
import { ReviewLabs } from './ReviewLabs';
import './diagnostic.css';

const bok = 'https://iapp.org/certify/aigp';
const handbook =
  'https://assets.contentstack.io/v3/assets/bltd4dd5b2d705252bc/blteb8b5d531fd78971/IAPP-Certification_Handbook.pdf#page=9';
const letters = 'ABCD';
const clock = (ms: number) => {
  const n = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(n / 60), n % 60].map((x) => String(x).padStart(2, '0')).join(':');
};
const box = 'rounded-xl border border-border-default bg-surface-card p-4';
const tiny = 'font-mono text-xs uppercase tracking-wider text-accent-jargon-hi';
const secondary = 'text-sm text-text-secondary';
const link =
  'inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi underline underline-offset-4';
const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((v) => v !== x) : [...list, x]);
function read(key: string, f: Form) {
  try {
    const raw = localStorage.getItem(key);
    const old = raw && JSON.parse(raw);
    return old && valid(f, old) ? (old as Run) : null;
  } catch {
    return null;
  }
}
const storageKey = (f: Form, user: string) => 'jargon:cert:' + f.id + ':' + user;
export function savedStatus(f: Form, user: string) {
  const run = read(storageKey(f, user), f);
  return run ? reconcile(f, run, Date.now()).phase : null;
}
function Heading({ children }: { children: ReactNode }) {
  return <h1 className="text-3xl font-semibold tracking-tight">{children}</h1>;
}
function Explanation({ item, chosen }: { item: Form['items'][number]; chosen: number }) {
  const rejected = item.options
    .map((_, index) => index)
    .filter((index) => index !== item.key && index !== chosen);
  return (
    <div className="mt-4 space-y-3">
      <div>
        <h3 className="mb-1 font-semibold">why {letters[item.key]} works</h3>
        <p>{item.why}</p>
      </div>
      {chosen >= 0 && chosen !== item.key && (
        <div className="border-l-2 border-accent-vantage pl-3">
          <h3 className="mb-1 font-semibold">why {letters[chosen]} falls short</h3>
          <p>{item.reasons[chosen]}</p>
        </div>
      )}
      <details className="border-t border-border-default">
        <summary className="font-semibold text-accent-jargon-hi">compare the other choices</summary>
        {rejected.map((n) => (
          <div className="mb-3" key={n}>
            <p className="font-medium">
              {letters[n]} · {item.options[n]}
            </p>
            <p className={secondary + ' mt-1'}>{item.reasons[n]}</p>
          </div>
        ))}
      </details>
    </div>
  );
}
function Feedback({ form, run, retry }: { form: Form; run: Run; retry: () => void }) {
  const [filter, setFilter] = useState<'misses' | 'all' | 'guesses' | 'blank'>(() =>
    run.picks.includes(-1)
      ? 'blank'
      : run.picks.some((pick, i) => pick !== form.items[i]!.key)
        ? 'misses'
        : run.guess.length
          ? 'guesses'
          : 'all',
  );
  const answerReview = useRef<HTMLHeadingElement>(null);
  const [replayed, setReplayed] = useState<Record<number, number>>({});
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [show, setShow] = useState(false);
  const { rows, score, total, correct, uncertain, unanswered, priorities, blocks, byDomain } = evaluate(
    form,
    run,
  );
  const reviewed = rows.filter(
    (x) =>
      filter === 'all' ||
      (filter === 'blank' ? x.blank : filter === 'misses' ? !x.hit && !x.blank : x.unsure && !x.blank),
  );
  const report = [
    form.title + ' · ' + form.id,
    score +
      '/' +
      total +
      (form.split ? ' core · ' + correct + '/' + rows.length + ' across all · ' : ' correct · ') +
      uncertain +
      ' guessed right · ' +
      unanswered +
      ' blank · ' +
      clock(run.spent) +
      ' used',
    byDomain.map((d) => d.code + ' ' + d.right + '/' + d.n).join(' | '),
    rows.filter((x) => x.unsure && !x.blank && !x.hit).length +
      ' guessed wrong · ' +
      rows.filter((x) => !x.unsure && !x.blank && !x.hit).length +
      ' other wrong',
    ...(form.split && blocks ? ['Starting review · ' + blocks + ' × 25 min for attempted items'] : []),
    ...(unanswered
      ? [
          'Blanks by domain · ' +
            byDomain
              .map(
                (d) => d.code + ' ' + rows.filter((x) => x.blank && x.skill.startsWith(d.code + '.')).length,
              )
              .join(' | '),
        ]
      : []),
    ...priorities.map(
      ({ skill, review, missed, shaky }) =>
        skill +
        ' · ' +
        missed +
        ' missed · ' +
        shaky +
        ' guessed right · ' +
        review.map((it) => it.topic).join(', '),
    ),
  ].join('\n');
  const budget = blocks * 25;
  return (
    <>
      <header className="jd-summary">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Heading>
            {score} / {total} {form.split ? 'core' : 'correct'}
          </Heading>
          <span className="font-mono text-sm">{clock(run.spent)} used</span>
        </div>
        {form.split && <p>{correct} of 100 correct including 15 extra practice items.</p>}
        <p>
          {uncertain} guessed right · {unanswered} unanswered
        </p>
        <p className={secondary}>This practice score can’t predict an IAPP result.</p>
      </header>
      <section className={box + ' jd-plan'}>
        <p className={tiny}>where to start</p>
        <h2 className="text-xl font-semibold">
          {unanswered
            ? 'Start with the blanks'
            : priorities.length
              ? 'Review ' + priorities.length + (priorities.length === 1 ? ' topic' : ' topics')
              : 'Try a fresh set of questions'}
        </h2>
        {unanswered > 0 && (
          <>
            <p>
              Blanks lower your score. Try them without a timer before you read the explanations. Your score
              won’t change.
            </p>
            <button
              className={quiet + ' jd-jump'}
              onClick={() => {
                setFilter('blank');
                requestAnimationFrame(() => {
                  answerReview.current?.focus({ preventScroll: true });
                  answerReview.current?.scrollIntoView?.({ block: 'start' });
                });
              }}
            >
              review skipped questions <ArrowDown size={17} aria-hidden="true" />
            </button>
          </>
        )}
        {form.split && blocks > 0 ? (
          <p>
            {unanswered ? 'Then plan ' : 'Plan '}
            {blocks} {blocks === 1 ? 'block' : 'blocks'} of 25 minutes for answered questions
            {budget >= 60 ? ' (' + Math.floor(budget / 60) + 'h ' + (budget % 60) + 'm)' : ''}.
          </p>
        ) : !form.split && priorities.length ? (
          <p>
            {unanswered
              ? 'Then review these topics.'
              : 'Expand a topic to see the questions and review the lesson.'}
          </p>
        ) : !unanswered ? (
          <p>No misses or marked guesses. Check what you remember on questions you haven’t seen.</p>
        ) : null}
        {priorities.map(({ skill, review, blocks: count, missed, shaky }) => {
          const lessons = Array.from(new Set(review.map((r) => r.lesson)))
            .map((id) => aigpLessons.find((l) => l.id === id))
            .filter(Boolean);
          return (
            <details key={skill} className="jd-topic">
              <summary className="jd-disclosure font-medium">
                <span>
                  {skills[skill]}
                  <span className={'block ' + secondary}>
                    {missed} missed · {shaky} guessed right{form.split ? ' · ' + count * 25 + ' min' : ''}
                  </span>
                </span>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <p className="pb-3 text-sm">
                {review.map((v) => 'Q' + (v.i + 1) + ' · ' + v.topic).join(' / ')}
              </p>
              {lessons.map(
                (l) =>
                  l && (
                    <details className="pb-2" key={l.id}>
                      <summary className="text-accent-jargon-hi">{l.title}</summary>
                      <p className="my-2">{l.teach}</p>
                      <p className={secondary}>{l.example}</p>
                      <p className="mt-2 font-semibold">{l.recall}</p>
                      <details>
                        <summary>check recall</summary>
                        <p>{l.answer}</p>
                      </details>
                    </details>
                  ),
              )}
            </details>
          );
        })}
        {form.split && (
          <details>
            <summary className={secondary}>how the review budget works</summary>
            <p className={secondary}>
              Across all 100, each wrong choice adds 2 points to its skill. A correct guess adds 1. Start with
              one 25-minute block for 1–3 points, two for 4–7, three for 8+. Recheck without notes before
              adding time. This is a starting estimate. Check it against your next fresh set.
            </p>
          </details>
        )}
      </section>
      <div className="jd-export">
        <button
          type="button"
          className={quiet}
          onClick={async () => {
            setShow(true);
            try {
              await navigator.clipboard.writeText(report);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? 'summary copied' : 'copy score summary'}
        </button>
        <p className={secondary}>Your notes and choices stay private.</p>
        {show && (
          <textarea
            aria-label="score summary"
            readOnly
            value={report}
            className="mt-3 min-h-[128px] w-full rounded-lg bg-surface-card p-3"
            onFocus={(e) => e.target.select()}
          />
        )}
      </div>
      <section className="jd-domains space-y-3">
        <h2 className="text-lg font-semibold">by domain</h2>
        {byDomain.map((d) => (
          <div key={d.code}>
            <div className="mb-1 flex justify-between gap-2 text-sm">
              <span>
                {d.code} · {d.label}
              </span>
              <b>
                {d.right} / {d.n}
              </b>
            </div>
            <progress aria-label={d.label} max={d.n} value={d.right} />
          </div>
        ))}
      </section>
      <ReviewLabs />
      <h2 className="jd-review text-xl font-semibold" ref={answerReview} tabIndex={-1}>
        answer review
      </h2>
      <div className="jd-filters">
        {(['misses', 'guesses', 'blank', 'all'] as const)
          .filter((k) => k !== 'blank' || unanswered > 0)
          .map((k) => (
            <button
              type="button"
              key={k}
              className={quiet}
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
            >
              {k}
            </button>
          ))}
      </div>
      {!reviewed.length && <p>nothing in this view</p>}
      {reviewed.map((it) => (
        <details key={it.i} className={box + ' jd-response'}>
          <summary className="jd-disclosure font-semibold">
            <span>
              {it.i + 1} · {it.topic}
              <span className={'block ' + secondary}>
                {it.blank ? 'skipped' : it.hit ? 'correct' : 'missed'}
                {it.unsure ? ' · guessed' : ''}
                {it.probe ? ' · extra item' : ''} · {it.skill}
              </span>
            </span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          {it.passage && <p className={secondary + ' mt-4'}>{it.passage}</p>}
          <p className="my-4">{it.prompt}</p>
          {it.blank && replayed[it.i] === undefined ? (
            <div className="space-y-2">
              <p className={secondary}>Try this untimed. Your original score stays the same.</p>
              {it.options.map((o, i) => (
                <button
                  key={o}
                  className={quiet + ' jd-try w-full text-left'}
                  onClick={() => setReplayed((state) => ({ ...state, [it.i]: i }))}
                >
                  <span className="font-mono">{letters[i]}</span>
                  <span>{o}</span>
                </button>
              ))}
              <button className={link} onClick={() => setReplayed((state) => ({ ...state, [it.i]: -1 }))}>
                show explanation
              </button>
            </div>
          ) : (
            <>
              {it.blank && replayed[it.i]! >= 0 && (
                <p className="mb-3 font-semibold" role="status">
                  {replayed[it.i] === it.key ? 'correct on review' : 'review this topic'}
                </p>
              )}
              <ul className="jd-recap">
                {it.options.map((o, i) => (
                  <li key={o} className={'mb-2 ' + (i === it.key ? 'font-semibold' : secondary)}>
                    <span className="font-mono">{letters[i]}</span>{' '}
                    <span>
                      {o}
                      {i === it.key ? ' ✓' : ''}
                      {it.pick === i
                        ? ' (your choice)'
                        : it.blank && replayed[it.i] === i
                          ? ' (untimed choice)'
                          : ''}
                    </span>
                  </li>
                ))}
              </ul>
              <Explanation item={it} chosen={it.blank ? (replayed[it.i] ?? -1) : it.pick} />
              {run.ink[it.i]?.note && (
                <p className={secondary + ' mt-4 whitespace-pre-wrap break-words'}>
                  your note · {run.ink[it.i]?.note}
                </p>
              )}
              <details>
                <summary>Reference</summary>
                <a href={it.source || bok} target="_blank" rel="noreferrer" className={link}>
                  {it.source ? 'Read the source' : 'IAPP outline'} ↗
                </a>
              </details>
            </>
          )}
        </details>
      ))}
      {run.pad && (
        <details>
          <summary>your scratchpad</summary>
          <p className="whitespace-pre-wrap break-words">{run.pad}</p>
        </details>
      )}
      {confirm ? (
        <div className={box}>
          <p>Replace this result and its notes? Repeat scores will reflect memory of this form.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={quiet} onClick={() => setConfirm(false)}>
              keep result
            </button>
            <button className={primary} onClick={retry}>
              replace and restart
            </button>
          </div>
        </div>
      ) : (
        <button className={quiet} onClick={() => setConfirm(true)}>
          retake this form
        </button>
      )}
    </>
  );
}

function Screen({ form: f, user }: { form: Form; user: string }) {
  const key = storageKey(f, user);
  const [run, setRun] = useState<Run | null>(() => read(key, f));
  const [now, setNow] = useState(Date.now);
  const [review, setReview] = useState(false);
  const [active, setActive] = useState<'highlight' | 'notes' | 'pad' | null>(null);
  const [warn, setWarn] = useState('');
  const [hidden, setHidden] = useState(false);
  const [simple, setSimple] = useState(false);
  const anchor = useRef<HTMLElement>(null);
  const swept = useRef(false);
  const current = useRef(run);
  function commit(next: Run) {
    const last = current.current;
    if (last === next) return;
    if (last?.index !== next.index || last?.phase !== next.phase) {
      setReview(false);
      setActive(null);
    }
    current.current = next;
    setRun(next);
  }
  function save(next: Run) {
    try {
      const old = read(key, f);
      if (
        old &&
        (!current.current || current.current.start !== old.start || current.current.revision < old.revision)
      ) {
        commit(old);
        setWarn('another tab updated this form. check your last answer before continuing.');
        return;
      }
      localStorage.setItem(key, JSON.stringify(next));
      setWarn('');
    } catch {
      setWarn('this browser could not save progress. keep this tab open.');
    }
    commit(next);
  }
  function start() {
    const t = Date.now();
    setNow(t);
    save({ ...createRun(f, t), simple: run?.simple ?? simple });
  }
  function change(edit: Edit) {
    const r = current.current;
    if (!r || r !== run) return;
    save(respond(f, r, Date.now(), edit));
  }
  const phase = run?.phase;
  useEffect(() => {
    const refresh = (e: StorageEvent) => {
      if (e.key !== key) return;
      const value = read(key, f);
      if (value) commit(value);
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [key, f]);
  useEffect(() => {
    if (!phase || phase === 'done') return;
    function tick() {
      const at = Date.now();
      setNow(at);
      const r = current.current;
      if (!r) return;
      const latest = reconcile(f, r, at);
      if (latest !== r) save(latest);
    }
    tick();
    const timer = window.setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [phase, f, key]);
  useEffect(() => {
    if (!phase) return;
    anchor.current?.focus({ preventScroll: true });
    anchor.current?.scrollIntoView?.({ block: 'start' });
  }, [phase, run?.index, review]);
  const container = (contents: ReactNode) => (
    <section
      aria-label={f.title}
      ref={anchor}
      tabIndex={-1}
      className="j-exam jd-test study-spacing mx-auto w-full max-w-2xl scroll-mt-[52px] space-y-4 pb-8 outline-none"
    >
      {warn && (
        <p role="alert" className="text-sm text-accent-vantage">
          {warn}
        </p>
      )}
      {contents}
    </section>
  );
  if (!run)
    return container(
      <>
        <header className="jd-open">
          <p className={tiny}>jargon / AI governance</p>
          <Heading>{f.title}</Heading>
          <p className={secondary}>
            {f.split
              ? 'Use this longer test to find the topics that need another study session.'
              : 'After the lessons, see what you can recall without notes. The full test uses different questions.'}
          </p>
        </header>
        <div className={box + ' jd-start'}>
          <div className="jd-duration">
            <b>
              <ListChecks size={19} aria-hidden="true" />
              {f.split ? '2 sets of 50' : '12 questions'}
            </b>
            <b>
              <Clock3 size={18} aria-hidden="true" />
              {f.split ? '82:30 per set' : '20 minutes'}
            </b>
          </div>
          {f.split && (
            <p>Lock the first half, then take up to 15 minutes off. Unused time doesn’t carry over.</p>
          )}
          <p>
            Choose one answer. Mark a guess even if you narrow it down to two. Flag questions to revisit
            before you submit.
          </p>
          <div className="jd-start-action">
            <button className={primary + ' w-full'} onClick={start}>
              {f.split ? 'start full diagnostic' : 'start 20-minute check'}{' '}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className={secondary}>Progress saves in this browser. The timer keeps running if you leave.</p>
          </div>
        </div>
        <label className="jd-option">
          <input type="checkbox" checked={simple} onChange={(e) => setSimple(e.target.checked)} />
          <span>Hide highlighting, strikeout, notes and scratchpad</span>
        </label>
        <details>
          <summary>how this differs from the exam</summary>
          <p className={secondary + ' py-2'}>
            Original, unofficial practice based on the public AIGP outline v2.1. No copied test items.
            Difficulty is not statistically calibrated.{' '}
            {f.split
              ? '85 items count toward the main result. Another 15 contribute to your study plan. You won’t see which until the end. '
              : ''}
            The extra annotation and confidence controls are for practice. The testing provider may offer
            different controls.
          </p>
          <div className="flex flex-wrap gap-4">
            <a className={link} href={bok} rel="noreferrer" target="_blank">
              IAPP outline ↗
            </a>
            <a className={link} href={handbook} rel="noreferrer" target="_blank">
              exam rules ↗
            </a>
          </div>
        </details>
      </>,
    );
  if (run.phase === 'done') return container(<Feedback form={f} run={run} retry={start} />);
  const remaining = clock(run.deadline - now);
  const finish = () => {
    if (run === current.current) save(lock(f, run, Date.now()));
  };
  if (run.phase === 'break')
    return container(
      <>
        <div className={tiny}>first half locked</div>
        <Heading>take a break</Heading>
        <p className="font-mono text-3xl">{remaining}</p>
        <p>
          The second half starts automatically when this reaches zero, even if you close this page. You can
          start earlier.
        </p>
        <button className={primary} onClick={finish}>
          start second half
        </button>
      </>,
    );
  const startIndex = lower(f, run),
    limit = upper(f, run);
  const i = run.index,
    item = f.items[i]!,
    choice = run.picks[i],
    ink = run.ink[i] ?? {};
  const nums = Array.from({ length: limit - startIndex }, (_, j) => j + startIndex);
  const blank = nums.filter((n) => run.picks[n] === -1);
  const flagged = nums.filter((n) => run.flag.includes(n));
  const step = (n: number) => {
    change({ index: n });
    setReview(false);
    setActive(null);
  };
  const timer = (
    <div className="space-y-2">
      <div className="jd-timing">
        <div>
          <p className={tiny}>
            {f.split
              ? run.phase === 'first'
                ? 'AIGP / first half'
                : 'AIGP / second half'
              : 'AIGP / cold check'}
          </p>
          <span className="font-semibold">
            {review ? 'review answers' : 'question ' + (i + 1) + ' of ' + f.items.length}
          </span>
        </div>
        <button
          className="jd-clock font-mono tabular-nums"
          onClick={() => setHidden(!hidden)}
          aria-label={hidden ? 'show time' : 'hide time'}
        >
          {hidden ? 'time' : remaining}
        </button>
      </div>
      <progress value={nums.length - blank.length} max={nums.length} aria-label="answered in this section" />
    </div>
  );
  if (review)
    return container(
      <>
        {timer}
        <div className="jd-counts">
          <span>{nums.length - blank.length} answered</span>
          <span>
            <i className="jd-dash" aria-hidden="true" />
            {blank.length} unanswered
          </span>
          <span>
            <Flag size={15} aria-hidden="true" />
            {flagged.length} flagged
          </span>
        </div>
        <div className="jd-revisit">
          {blank.length > 0 && (
            <button className={quiet} onClick={() => step(blank[0]!)}>
              first blank
            </button>
          )}
          {flagged.length > 0 && (
            <button className={quiet} onClick={() => step(flagged[0]!)}>
              first flag
            </button>
          )}
          <button className={quiet} onClick={() => setReview(false)}>
            back to Q{i + 1}
          </button>
        </div>
        <div className={'jd-map' + (f.split ? ' jd-long' : '')}>
          {nums.map((n) => (
            <button
              key={n}
              aria-label={
                'review question ' +
                (n + 1) +
                (blank.includes(n) ? ' blank' : ' answered') +
                (flagged.includes(n) ? ' flagged' : '')
              }
              className={
                'min-h-[44px] rounded-lg border font-mono text-sm ' +
                (blank.includes(n)
                  ? 'border-dashed border-text-secondary'
                  : 'border-border-default bg-surface-card') +
                (flagged.includes(n) ? ' text-accent-vantage' : '')
              }
              onClick={() => step(n)}
            >
              {n + 1}
              {flagged.includes(n) && <Flag className="jd-pin" size={11} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className={box + ' jd-submit'}>
          <p>
            {limit < f.items.length
              ? 'Locking this half is final. The 15-minute break starts immediately.'
              : 'Submitting is final. Blank answers count as missed.'}
          </p>
          <button className={primary + ' w-full'} onClick={finish}>
            {limit < f.items.length ? 'lock first half and take break' : 'submit and see results'}
          </button>
        </div>
      </>,
    );
  const marked = ink.marked ?? [],
    strikes = ink.strikes ?? [];
  function markSelection() {
    if (active !== 'highlight') return;
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    const ids = [...(anchor.current?.querySelectorAll<HTMLElement>('[data-ink]') ?? [])]
      .filter((el) => range.intersectsNode(el))
      .map((el) => el.dataset.ink!);
    if (!ids.length) return;
    swept.current = true;
    selection.removeAllRanges();
    const remove = ids.every((id) => marked.includes(id));
    change({
      ink: { marked: remove ? marked.filter((id) => !ids.includes(id)) : [...new Set([...marked, ...ids])] },
    });
  }
  function phrase(text: string, prefix: string) {
    if (!marked.length && active !== 'highlight') return text;
    return text.split(/(\s+)/).map((word, k) => {
      if (!word.trim()) return word;
      const id = prefix + k;
      const lit = marked.includes(id);
      return (
        <span
          key={id}
          data-ink={id}
          role={active === 'highlight' ? 'button' : undefined}
          aria-pressed={active === 'highlight' ? lit : undefined}
          tabIndex={active === 'highlight' ? (k === 0 ? 0 : -1) : undefined}
          onMouseDown={(e) => {
            swept.current = false;
            if (active !== 'highlight') return;
            // Chromium focuses a span with tabindex instead of starting
            // text selection. Allow the drag, then restore keyboard access.
            const word = e.currentTarget;
            const tab = word.tabIndex;
            word.removeAttribute('tabindex');
            // A fast tap and a keyboard press can land in the same frame.
            // Restore on release. Keep the frame fallback for a drag that
            // ends on another word or outside the question.
            const restore = () => {
              word.removeEventListener('mouseup', restore);
              if (word.isConnected && word.hasAttribute('role') && !word.hasAttribute('tabindex')) {
                word.tabIndex = tab;
              }
            };
            word.addEventListener('mouseup', restore, { once: true });
            requestAnimationFrame(restore);
          }}
          onKeyDown={
            active === 'highlight'
              ? (e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    change({ ink: { marked: toggle(marked, id) } });
                  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next =
                      e.key === 'ArrowLeft'
                        ? e.currentTarget.previousElementSibling
                        : e.currentTarget.nextElementSibling;
                    if (next instanceof HTMLElement && next.dataset.ink) next.focus();
                  }
                }
              : undefined
          }
          className={
            (lit ? 'rounded-sm bg-accent-vantage text-bg-base ' : '') +
            (active === 'highlight' ? 'cursor-pointer hover:underline' : '')
          }
          onClick={
            active === 'highlight'
              ? () => {
                  if (!swept.current) change({ ink: { marked: toggle(marked, id) } });
                }
              : undefined
          }
        >
          {word}
        </span>
      );
    });
  }
  const tool = (id: NonNullable<typeof active>, Icon: typeof Highlighter, label: string) => (
    <button
      className="j-mini"
      aria-pressed={active === id}
      onClick={() => setActive(active === id ? null : id)}
    >
      <Icon size={17} aria-hidden="true" />
      {label}
    </button>
  );
  return container(
    <>
      {timer}
      <div className={'jd-tools' + (run.simple ? ' jd-simple' : '')} role="group" aria-label="Question tools">
        <div>
          <button
            className="j-mini"
            aria-pressed={run.flag.includes(i)}
            onClick={() => change({ flag: !run.flag.includes(i) })}
          >
            <Flag size={17} aria-hidden="true" fill={run.flag.includes(i) ? 'currentColor' : 'none'} />
            {run.flag.includes(i) ? 'flagged' : 'flag'}
          </button>
          {!run.simple &&
            tool(
              'highlight',
              active === 'highlight' ? Check : Highlighter,
              active === 'highlight' ? 'done' : 'highlight',
            )}
        </div>
        {!run.simple && (
          <div>
            {tool('notes', StickyNote, ink.note ? 'note ✓' : 'note')}
            {tool('pad', NotebookPen, 'scratchpad')}
          </div>
        )}
      </div>
      {active === 'highlight' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={secondary}>
            Tap a word or drag across a phrase. Repeat to erase. Keyboard · use arrows and space.
          </p>
          <button className={quiet} onClick={() => change({ ink: { marked: [] } })}>
            clear marks
          </button>
        </div>
      )}
      {(active === 'notes' || active === 'pad') && (
        <label className="block text-sm">
          {active === 'notes' ? 'private note for this question' : 'scratchpad for this exam'}
          <textarea
            className="mt-2 block w-full rounded-lg border border-border-default bg-surface-card p-3 text-base"
            rows={5}
            value={active === 'notes' ? (ink.note ?? '') : run.pad}
            maxLength={6000}
            onChange={(e) =>
              change(active === 'notes' ? { ink: { note: e.target.value } } : { pad: e.target.value })
            }
          />
        </label>
      )}
      {item.passage && (
        <div onMouseUp={markSelection} className="jd-case border-l-2 border-accent-jargon-hi">
          <div className={tiny + ' mb-1'}>case</div>
          {phrase(item.passage, 's')}
        </div>
      )}
      <h2 onMouseUp={markSelection} id="practice-stem" className="text-lg font-medium leading-snug">
        {phrase(item.prompt, 'q')}
      </h2>
      <fieldset aria-labelledby="practice-stem" className="jd-answers min-w-0">
        {item.options.map((option, k) => {
          const crossed = strikes.includes(k);
          return (
            <div
              className={
                'jd-choice rounded-lg border ' +
                (choice === k
                  ? 'border-accent-jargon-hi bg-accent-jargon/[0.12]'
                  : 'border-border-default bg-surface-card')
              }
              key={k}
            >
              <label className="jd-pick">
                <input
                  type="radio"
                  name="response"
                  className="peer sr-only"
                  checked={choice === k}
                  onChange={() => change({ choice: k })}
                />
                <span
                  className={
                    'font-mono font-semibold peer-focus-visible:outline ' +
                    (choice === k ? 'text-accent-jargon-hi' : 'text-text-secondary')
                  }
                >
                  {letters[k]}
                </span>
                <span className={crossed ? 'text-text-secondary line-through decoration-2' : ''}>
                  {option}
                </span>
              </label>
              {!run.simple && (
                <button
                  className="jd-strike"
                  aria-label={(crossed ? 'restore ' : 'cross out ') + letters[k]}
                  aria-pressed={crossed}
                  title={crossed ? 'restore' : 'cross out'}
                  onClick={() => change({ ink: { strikes: toggle(strikes, k) } })}
                >
                  {crossed ? (
                    <Undo2 size={17} aria-hidden="true" />
                  ) : (
                    <Strikethrough size={17} aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </fieldset>
      <div className="jd-leave">
        <label className="jd-option">
          <input
            className="h-4 w-4"
            type="checkbox"
            checked={run.guess.includes(i)}
            onChange={(e) => change({ guess: e.target.checked })}
          />
          I’m guessing
        </label>
        <button
          className="min-h-[44px] text-sm font-semibold text-accent-jargon-hi"
          onClick={() => setReview(true)}
        >
          review / finish
        </button>
      </div>
      <div className="jd-steps">
        <button
          className={quiet + ' flex-1 disabled:opacity-50'}
          disabled={i === startIndex}
          onClick={() => step(i - 1)}
        >
          back
        </button>
        <button
          className={primary + ' flex-1'}
          onClick={() => (i + 1 === limit ? setReview(true) : step(i + 1))}
        >
          {i + 1 === limit ? 'review' : choice === -1 ? 'skip →' : 'next →'}
        </button>
      </div>
      {!run.simple && (
        <p className={secondary + ' jd-hint'}>
          Crossing out your answer clears it. Select it again to restore it.
        </p>
      )}
    </>,
  );
}
export default function Diagnostic(props: { form: Form; user: string }) {
  return <Screen key={props.user + props.form.id} {...props} />;
}
