import { useEffect, useLayoutEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { careIds } from './study-path';
import { DecisionReview, showDecision } from './Decision';
import './recall.css';
import { recallItems, type RecallItem } from './recall-items';
import { transferDrills } from './transfer-drills';
import { primary } from './challenge';
import {
  answerRound,
  dayLabel,
  dueDay,
  localDay,
  readRound,
  readRounds,
  recallKey,
  saveRound,
  upcoming,
} from './recall';
import type { Due, Round } from './recall';
import { readPractice, type Progress } from './progress';
import { managedCareCases } from './managed-care';

const topics = ['reach and pickup', 'access', 'adherence', 'equity', 'variation', 'safety', 'pilot value'];
const label = (item: Due) =>
  'week ' + (careIds.indexOf(item.id) + 1) + ' · ' + topics[careIds.indexOf(item.id)];
type Result = { item: Due; answer: number; next: Round; saved: boolean };

function RecallCase({ q, id }: { q: RecallItem; id?: string }) {
  return (
    <div className="recall-case">
      <h3 id={id}>{q.prompt}</h3>
      <p>{q.setup}</p>
      {q.facts && (
        <dl>
          {q.facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function RecallQuestion({ item, submit }: { item: Due; submit: (n: number) => void }) {
  const [answer, setAnswer] = useState<number>();
  const name = useId();
  const q = recallItems[item.id][item.state.left[0]];
  return (
    <form
      className="recall-question"
      onSubmit={(e) => {
        e.preventDefault();
        if (answer !== undefined) submit(answer);
      }}
    >
      <RecallCase q={q} id={name} />
      <fieldset aria-labelledby={name}>
        {q.choices.map((choice, i) => (
          <label key={i}>
            <input type="radio" name={name} checked={answer === i} onChange={() => setAnswer(i)} />
            <span>{choice}</span>
          </label>
        ))}
      </fieldset>
      <button type="submit" disabled={answer === undefined} className={primary}>
        check recall
      </button>
      <p className="recall-note">Review dates stay in this browser. Your quiz score stays the same.</p>
    </form>
  );
}

function Feedback({ result }: { result: Result }) {
  const { item, answer, next, saved } = result;
  const q = recallItems[item.id][item.state.left[0]];
  const ok = answer === q.correct;
  const outcome = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The shorter result can replace several screens of question and facts.
    // Focus it before paint. When it already fits, preserve the current view.
    showDecision(outcome.current);
  }, [result]);
  return (
    <div className="recall-feedback">
      <div className="recall-outcome" tabIndex={-1} ref={outcome}>
        <DecisionReview choices={q.choices.map((c, i) => [c, q.why[i]])} pick={answer} best={q.correct}>
          <p className="recall-note">
            {!saved
              ? 'This browser could not save the review. Your quiz is unchanged.'
              : !next.left.length
                ? 'All three questions for this week are complete.'
                : 'Next review for this topic · ' +
                  dayLabel(dueDay(next)) +
                  (ok ? '' : '. You’ll see this question again.')}
          </p>
        </DecisionReview>
      </div>
      <details>
        <summary>compare the choices</summary>
        <RecallCase q={q} />
        {q.choices.map((choice, i) => (
          <div className="recall-comparison" key={i}>
            <h4>
              {choice}
              {q.correct === i && <span> · best answer</span>}
            </h4>
            <p>{q.why[i]}</p>
          </div>
        ))}
      </details>
      {ok && <p>{transferDrills[item.id].connection}</p>}
      <Link
        to={
          ok ? '/practice/' + transferDrills[item.id].interview + '?path=interview' : '/practice/' + item.id
        }
        className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi underline underline-offset-4"
      >
        {ok ? 'try the interview case' : 'review the original lesson'} →
      </Link>
    </div>
  );
}

export function RecallPractice({
  user,
  data,
  compact = false,
}: {
  user: string;
  data: Progress;
  compact?: boolean;
}) {
  const [rounds, setRounds] = useState(() => readRounds(user));
  const [today, setToday] = useState(() => localDay(Date.now()));
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<Result>();
  const [superseded, setSuperseded] = useState<number>();
  const [changed, setChanged] = useState(false);
  const [finished, setFinished] = useState<'saved' | 'temporary'>();
  const schedule = useRef<HTMLParagraphElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (finished) showDecision(schedule.current);
  }, [finished]);
  useLayoutEffect(() => {
    if (open && !result && trigger.current) {
      const top = trigger.current.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight / 4)
        trigger.current.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    }
  }, [open, result]);
  const panel = useId();
  useEffect(() => {
    let clock: number;
    function refresh() {
      const now = new Date();
      setToday(localDay(+now));
      setRounds(readRounds(user));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      window.clearTimeout(clock);
      clock = window.setTimeout(refresh, +midnight - +now + 100);
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || careIds.some((id) => e.key === recallKey(user, id))) refresh();
    };
    refresh();
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(clock);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
    };
  }, [user]);
  const queue = upcoming(data, rounds);
  const ready = queue.filter((r) => r.due <= today);
  const item = result?.item ?? ready[0];
  if (item && superseded === item.state.base) {
    return (
      <p role="status" className="my-3 text-sm">
        A newer attempt is saved. Reload this tab to see the current recall schedule.
      </p>
    );
  }
  if (!item) {
    if (!finished && (compact || !queue.length)) return null;
    return (
      <p className="my-3 scroll-mt-4 text-sm text-text-secondary" ref={schedule} tabIndex={-1}>
        {finished === 'temporary' ? (
          'This review could not be saved. Your quiz is unchanged.'
        ) : queue.length ? (
          <>
            next recall · {dayLabel(queue[0].due)} · {label(queue[0])}
          </>
        ) : (
          'Review complete.'
        )}
      </p>
    );
  }

  function submit(answer: number) {
    const day = localDay(Date.now());
    const latest = readRound(user, item.id);
    const attempt = readPractice(user, managedCareCases)[item.id];
    if ((attempt && attempt.updated > item.state.base) || (latest && latest.base > item.state.base)) {
      setSuperseded(item.state.base);
      return;
    }
    if (latest?.base === item.state.base && latest.day > item.state.day) {
      setChanged(true);
      setRounds(readRounds(user));
      return;
    }
    const correct = recallItems[item.id][item.state.left[0]].correct === answer;
    const next = answerRound(item.state, correct, day);
    if (next === item.state) {
      setToday(day);
      return;
    }
    const saved = saveRound(user, item.id, next);
    setResult({ item, answer, next, saved });
    setRounds((previous) => ({ ...previous, [item.id]: next }));
    setChanged(false);
    setToday(day);
  }
  function advance() {
    if (!ready.length) setFinished(result?.saved ? 'saved' : 'temporary');
    setOpen(ready.length > 0);
    setResult(undefined);
    setChanged(false);
    trigger.current?.focus({ preventScroll: true });
  }
  const complete = 3 - (result?.next.left ?? item.state.left).length;
  return (
    <section
      className="recall-card my-4 rounded-xl border border-border-default bg-surface-card px-3 sm:px-6"
      aria-label="spaced recall"
    >
      <button
        ref={trigger}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-accent-jargon-hi"
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => {
          if (open && result) {
            if (!ready.length) setFinished(result.saved ? 'saved' : 'temporary');
            setResult(undefined);
          } else if (!open) setFinished(undefined);
          setOpen(!open);
        }}
      >
        <span className="recall-topic">
          <span>{result ? 'recall result' : 'quick recall'}</span>{' '}
          <span>
            {label(item)}
            {!result && ready.length > 1 ? ' · ' + ready.length + ' due' : ''}
          </span>
        </span>
        <span className="text-lg" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      <div id={panel} hidden={!open}>
        {open && (
          <div className="space-y-3 pb-4">
            <div className="recall-progress">
              <div className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={
                      'h-2 w-6 rounded-full ' +
                      (i < complete ? 'bg-accent-jargon-hi' : 'bg-text-secondary opacity-30')
                    }
                  />
                ))}
              </div>
              {complete} of 3 recalled
            </div>
            {changed && <p role="status">Another tab finished that review. Here is the next one.</p>}
            {result ? (
              <>
                <Feedback result={result} />
                <button type="button" className={primary + ' w-full'} onClick={advance}>
                  {ready.length ? 'next recall' : 'finish review'}
                </button>
              </>
            ) : (
              <RecallQuestion
                key={item.id + ':' + item.state.base + ':' + item.state.day}
                item={item}
                submit={submit}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
