import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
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
  const rejected = item.options.map((_, index) => index).filter((index) => index !== item.key && index !== chosen);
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
    run.picks.includes(-1) ? 'blank' : 'misses',
  );
  const [replayed, setReplayed] = useState<Record<number, number>>({});
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [show, setShow] = useState(false);
  const { rows, score, total, correct, uncertain, unanswered, priorities, blocks, byDomain } = evaluate(form, run);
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
              .map((d) => d.code + ' ' + rows.filter((x) => x.blank && x.skill.startsWith(d.code + '.')).length)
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
      <div className="flex flex-wrap items-end justify-between gap-2">
        <Heading>
          {score} / {total} {form.split ? 'core' : 'correct'}
        </Heading>
        <span className="font-mono text-sm">{clock(run.spent)} used</span>
      </div>
      <p>
        {form.split ? correct + ' of 100 including 15 extra practice items. ' : ''}
        {uncertain} guessed right · {unanswered} unanswered
      </p>
      <p className={secondary}>
        Independent practice. This raw result has no conversion to an IAPP score or probability of passing.
      </p>
      <div>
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
        <p className={secondary + ' mt-2'}>
          Share the summary if you want help. Your notes and answer choices stay out of it.
        </p>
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
      <section className={box + ' space-y-3'}>
        <div className={tiny}>where to start</div>
        <h2 className="text-xl font-semibold">
          {unanswered
            ? 'try the skipped questions first'
            : priorities.length
              ? skills[priorities[0]!.skill]
              : 'check retention on a fresh set'}
        </h2>
        {unanswered > 0 && (
          <p>
            Blanks count against the score. They add no study time. Try them untimed in answer review before reading
            the explanations.
          </p>
        )}
        {form.split && (!unanswered || blocks > 0) ? (
          <p>
            {blocks
              ? blocks +
                ' × 25 min for the questions you answered (' +
                Math.floor(budget / 60) +
                'h ' +
                (budget % 60) +
                'm), then a fresh timed test.'
              : 'No misses or marked guesses. Confirm with a fresh timed practice exam before booking.'}
          </p>
        ) : !form.split ? (
          <p>12 questions can surface a weakness. Use a fresh full exam to plan your hours.</p>
        ) : (
          <p>No review time added for answered items. Check the remaining questions first.</p>
        )}
        {priorities.map(({ skill, review, blocks: count, missed, shaky }) => {
          const lessons = Array.from(new Set(review.map((r) => r.lesson)))
            .map((id) => aigpLessons.find((l) => l.id === id))
            .filter(Boolean);
          return (
            <details key={skill} className="border-t border-border-default">
              <summary className="py-3 font-medium">
                {skills[skill]}
                <span className={'block ' + secondary}>
                  {missed} missed · {shaky} guessed right{form.split ? ' · ' + count * 25 + ' min' : ''}
                </span>
              </summary>
              <p className="pb-3 text-sm">{review.map((v) => 'Q' + (v.i + 1) + ' · ' + v.topic).join(' / ')}</p>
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
              Across all 100, each wrong choice adds 2 points to its skill. A correct guess adds 1. Start with one
              25-minute block for 1–3 points, two for 4–7, three for 8+. Recheck without notes before adding time.
              This is a starting estimate. Check it against your next fresh set.
            </p>
          </details>
        )}
      </section>
      <section className="space-y-3">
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
      <h2 className="text-xl font-semibold">answer review</h2>
      <div className="flex flex-wrap gap-2">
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
        <details key={it.i} className={box}>
          <summary className="font-semibold">
            {it.i + 1} · {it.topic}
            <span className={'block ' + secondary}>
              {it.blank ? 'skipped' : it.hit ? 'correct' : 'missed'}
              {it.unsure ? ' · guessed' : ''}
              {it.probe ? ' · extra item' : ''} · {it.skill}
            </span>
          </summary>
          {it.passage && <p className={secondary + ' mt-4'}>{it.passage}</p>}
          <p className="my-4">{it.prompt}</p>
          {it.blank && replayed[it.i] === undefined ? (
            <div className="space-y-2">
              <p className={secondary}>Try this untimed. Your original score stays the same.</p>
              {it.options.map((o, i) => (
                <button
                  key={o}
                  className={quiet + ' w-full justify-start text-left'}
                  onClick={() => setReplayed((state) => ({ ...state, [it.i]: i }))}
                >
                  {letters[i]} · {o}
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
              <ul>
                {it.options.map((o, i) => (
                  <li key={o} className={'mb-2 ' + (i === it.key ? 'font-semibold' : secondary)}>
                    {letters[i]} · {o}
                    {i === it.key ? ' ✓' : ''}
                    {it.pick === i ? ' (your choice)' : it.blank && replayed[it.i] === i ? ' (untimed choice)' : ''}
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
      className="j-exam mx-auto w-full max-w-2xl scroll-mt-[72px] space-y-4 pb-8 outline-none"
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
        <div className={tiny}>jargon / AI governance</div>
        <Heading>{f.title}</Heading>
        <p className="text-lg">
          {f.split
            ? '100 new decisions. Find the topics worth studying before you book.'
            : '12 original questions. Check your starting point before opening the lessons.'}
        </p>
        <div className={box + ' space-y-4'}>
          <div className="flex items-center justify-between gap-2">
            <b>{f.split ? '2 × 50 questions' : 'one sitting'}</b>
            <span className="font-mono">{f.split ? '2 × 82:30' : '20:00'}</span>
          </div>
          <p className="text-sm">
            {f.split
              ? 'Lock the first half, take up to 15 minutes off, then start the second. Unused time does not transfer.'
              : 'This check uses a different set of questions from the full exam. No hints, outside help or reference materials.'}
          </p>
          <p className="text-sm">
            Pick one best answer. Mark a guess even if you get down to two. Flag questions to return to. Answers
            appear after you finish.
          </p>
          <button className={primary + ' w-full'} onClick={start}>
            {f.split ? 'start full diagnostic' : 'start 20-minute check'} →
          </button>
          <p className={secondary}>The clock keeps running if you leave. Saves in this browser only.</p>
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={simple}
            onChange={(e) => setSimple(e.target.checked)}
          />
          practice without highlighting, strikeout or notes
        </label>
        <details>
          <summary>how this differs from the exam</summary>
          <p className={secondary + ' py-2'}>
            Original, unofficial practice based on the public AIGP outline v2.1. No copied test items. Difficulty is
            not statistically calibrated.{' '}
            {f.split
              ? '85 items count toward the main result. Another 15 contribute to your study plan. You won’t see which until the end. '
              : ''}
            The extra annotation and confidence controls are for practice. The testing provider may offer different
            controls.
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
          The second half starts automatically when this reaches zero, even if you close this page. You can start
          earlier.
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
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className={tiny}>
            {f.split ? (run.phase === 'first' ? 'AIGP / first half' : 'AIGP / second half') : 'AIGP / cold check'}
          </p>
          <span className="font-semibold">
            {review ? 'review answers' : 'question ' + (i + 1) + ' of ' + f.items.length}
          </span>
        </div>
        <button
          className="min-h-[44px] rounded-lg border border-border-default px-3 font-mono tabular-nums"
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
        <p>
          {blank.length} unanswered · {flagged.length} flagged · {nums.length - blank.length} answered
        </p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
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
              {flagged.includes(n) ? '*' : ''}
            </button>
          ))}
        </div>
        <p className={secondary}>dashed · unanswered &nbsp; * · flagged</p>
        <div className="flex flex-wrap gap-2">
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
            back to question
          </button>
        </div>
        <div className={box + ' space-y-3'}>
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
            requestAnimationFrame(() => {
              if (word.isConnected && word.hasAttribute('role')) word.tabIndex = tab;
            });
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
  return container(
    <>
      {timer}
      <div className="flex flex-wrap gap-2">
        <button
          className="j-mini"
          aria-pressed={run.flag.includes(i)}
          onClick={() => change({ flag: !run.flag.includes(i) })}
        >
          {run.flag.includes(i) ? 'flagged' : 'flag'}
        </button>
        {!run.simple &&
          (['highlight', 'notes', 'pad'] as const).map((a) => (
            <button
              className="j-mini"
              key={a}
              aria-pressed={active === a}
              onClick={() => setActive(active === a ? null : a)}
            >
              {a === 'highlight'
                ? active === a
                  ? 'done'
                  : 'highlight'
                : a === 'notes'
                  ? 'note' + (ink.note ? ' ✓' : '')
                  : 'scratchpad'}
            </button>
          ))}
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
            className="mt-2 w-full rounded-lg border border-border-default bg-surface-card p-3 text-base"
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
        <div onMouseUp={markSelection} className="border-l-2 border-accent-jargon-hi pl-4 text-body">
          <div className={tiny + ' mb-1'}>case</div>
          {phrase(item.passage, 's')}
        </div>
      )}
      <h2 onMouseUp={markSelection} id="practice-stem" className="text-lg font-medium leading-snug">
        {phrase(item.prompt, 'q')}
      </h2>
      <fieldset aria-labelledby="practice-stem" className="min-w-0 space-y-2">
        {item.options.map((option, k) => {
          const crossed = strikes.includes(k);
          return (
            <div
              className={
                'flex rounded-lg border ' +
                (choice === k
                  ? 'border-accent-jargon-hi bg-accent-jargon/[0.12]'
                  : 'border-border-default bg-surface-card')
              }
              key={k}
            >
              <label className="flex min-h-[48px] flex-1 cursor-pointer items-start gap-3 p-3 text-body">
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
                <span className={crossed ? 'text-text-secondary line-through decoration-2' : ''}>{option}</span>
              </label>
              {!run.simple && (
                <button
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center self-stretch rounded-r-lg border-l border-border-default"
                  aria-label={(crossed ? 'restore ' : 'cross out ') + letters[k]}
                  aria-pressed={crossed}
                  title={crossed ? 'restore' : 'cross out'}
                  onClick={() => change({ ink: { strikes: toggle(strikes, k) } })}
                >
                  {crossed ? (
                    <span aria-hidden="true">↶</span>
                  ) : (
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M16 5c-1-3-10-3-10 1 0 2 2 3 4 3.5M6 18c2 4 12 4 12-1 0-2-2-3-4-3.5M3 12h18" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </fieldset>
      <div className="flex items-center justify-between gap-1">
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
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
      <div className="flex gap-3">
        <button
          className={quiet + ' flex-1 disabled:opacity-50'}
          disabled={i === startIndex}
          onClick={() => step(i - 1)}
        >
          back
        </button>
        <button className={primary + ' flex-1'} onClick={() => (i + 1 === limit ? setReview(true) : step(i + 1))}>
          {i + 1 === limit ? 'review' : choice === -1 ? 'skip →' : 'next →'}
        </button>
      </div>
      {!run.simple && (
        <p className={secondary}>
          Use the strike icon to eliminate a choice. Crossing out your pick clears it. Selecting it again restores
          it.
        </p>
      )}
    </>,
  );
}
export default function Diagnostic(props: { form: Form; user: string }) {
  return <Screen key={props.user + props.form.id} {...props} />;
}
