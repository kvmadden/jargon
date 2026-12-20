import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { primary, quiet } from '../challenge';
import { aigpShortExamFacts, aigpShortSets, scoreAigpShortSet, shortSetById } from './short-exam';

const smallLink = 'inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi';

type ExamState = {
  version: 1;
  startedAt: number;
  index: number;
  answers: Record<string, number>;
  submitted: boolean;
};

function storageKey(user: string, setId: string) {
  return 'jargon:aigp-short-exam:v1:' + user + ':' + setId;
}

function readExam(key: string): ExamState | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamState;
    if (parsed?.version !== 1 || typeof parsed.startedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveExam(key: string, state: ExamState) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function formatRemain(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds].map(part => String(part).padStart(2, '0')).join(':');
}

export function AigpShortExam({ user, onLeave }: { user: string; onLeave: () => void }) {
  const [params, setParams] = useSearchParams();
  const chosen = shortSetById(params.get('n'));
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [chosen?.id]);

  const openSet = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('q', 'AIGP');
    next.set('set', 'short');
    next.set('n', id);
    setParams(next, { replace: true });
  };

  if (!chosen) {
    return <section className="space-y-3" aria-label="short AIGP practice sets">
      <h2 className="text-2xl font-semibold" tabIndex={-1} ref={heading}>short 5-question practice</h2>
      <p>this is practice written from the public AIGP Body of Knowledge v2.1 and other public official pages. it is not an official IAPP exam, not the paid practice exam, and not a scaled 100–500 score.</p>
      <p>each set has {aigpShortExamFacts.questionsPerSet} original questions and an {aigpShortExamFacts.minutes}-minute timer. the four sets together cover domains I–IV. explanations appear after you submit. the clock keeps running if you leave this page.</p>
      <div className="flex flex-wrap gap-2">
        {aigpShortSets.map(set =>
          <button key={set.id} type="button" className={quiet} onClick={() => openSet(set.id)}>{set.title}</button>)}
      </div>
      <button type="button" className={quiet} onClick={onLeave}>back to study path</button>
    </section>;
  }

  return <ShortSetRun key={chosen.id} user={user} setId={chosen.id} title={chosen.title} items={chosen.items}
    onLeave={onLeave} onPickAnother={() => {
      const next = new URLSearchParams(params);
      next.set('q', 'AIGP');
      next.set('set', 'short');
      next.delete('n');
      setParams(next, { replace: true });
    }} />;
}

function ShortSetRun({
  user, setId, title, items, onLeave, onPickAnother,
}: {
  user: string;
  setId: string;
  title: string;
  items: typeof aigpShortSets[number]['items'];
  onLeave: () => void;
  onPickAnother: () => void;
}) {
  const key = storageKey(user, setId);
  const saved = readExam(key);
  const [startedAt, setStartedAt] = useState(saved?.startedAt ?? 0);
  const [index, setIndex] = useState(saved?.index ?? 0);
  const [answers, setAnswers] = useState<Record<string, number>>(saved?.answers ?? {});
  const [submitted, setSubmitted] = useState(!!saved?.submitted);
  const [now, setNow] = useState(Date.now());
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const durationMs = aigpShortExamFacts.minutes * 60 * 1000;
  const remain = startedAt ? durationMs - (now - startedAt) : durationMs;
  const item = items[index]!;
  const score = useMemo(() => scoreAigpShortSet(items, answers), [answers, items]);
  const running = !!startedAt && !submitted;

  const persist = (next: Partial<ExamState>) => {
    const state: ExamState = {
      version: 1,
      startedAt: next.startedAt ?? startedAt,
      index: next.index ?? index,
      answers: next.answers ?? answers,
      submitted: next.submitted ?? submitted,
    };
    setFailed(!saveExam(key, state));
  };

  useEffect(() => {
    if (!running) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [running]);

  useEffect(() => {
    if (running && remain <= 0) {
      setSubmitted(true);
      persist({ submitted: true });
    }
  }, [remain, running]);

  useEffect(() => {
    heading.current?.focus();
  }, [index, submitted, startedAt]);

  const start = () => {
    const at = Date.now();
    setStartedAt(at);
    setIndex(0);
    setAnswers({});
    setSubmitted(false);
    setNow(at);
    persist({ startedAt: at, index: 0, answers: {}, submitted: false });
  };

  const choose = (choice: number) => {
    if (submitted) return;
    const next = { ...answers, [item.id]: choice };
    setAnswers(next);
    persist({ answers: next });
  };

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, next));
    setIndex(clamped);
    persist({ index: clamped });
  };

  if (!startedAt) {
    return <section className="space-y-3" aria-label="short AIGP practice set">
      <h2 className="text-2xl font-semibold" tabIndex={-1} ref={heading}>{title}</h2>
      <p>this is practice written from the public AIGP Body of Knowledge v2.1 and other public official pages. it is not an official IAPP exam, not the paid practice exam, and not a scaled 100–500 score.</p>
      <p>{items.length} original questions cover domains I–IV. the timer is {aigpShortExamFacts.minutes} minutes. explanations appear after you submit. the clock keeps running if you leave this page.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={start}>start short practice</button>
        <button type="button" className={quiet} onClick={onPickAnother}>choose another short set</button>
        <button type="button" className={quiet} onClick={onLeave}>back to study path</button>
      </div>
    </section>;
  }

  if (submitted) {
    return <section className="space-y-4" aria-label="short AIGP practice results">
      <h2 className="text-2xl font-semibold" tabIndex={-1} ref={heading}>practice score</h2>
      <p role="status">{score.correct} correct of {score.total}. {score.answered} answered. this is a raw practice count, not an official IAPP result and not a pass estimate.</p>
      <ul className="space-y-1 text-sm">
        {score.domains.filter(row => row.total > 0).map(row => <li key={row.domain}>domain {row.domain}: {row.correct} of {row.total}</li>)}
      </ul>
      <ol className="space-y-4">
        {items.map((question, n) => {
          const chosenAnswer = answers[question.id];
          const right = chosenAnswer === question.answer;
          return <li key={question.id} className="rounded-xl border border-border-default bg-surface-card p-4">
            <p className="font-mono text-sm text-text-secondary">{n + 1} · {question.competency}</p>
            <p className="mt-2">{question.prompt}</p>
            <p className="mt-2 text-sm">{chosenAnswer === undefined ? 'unanswered.' : right ? 'correct.' : 'not this one.'} your answer: {chosenAnswer === undefined ? 'none' : question.options[chosenAnswer]}.</p>
            <p className="mt-2 text-sm">expected: {question.options[question.answer]}.</p>
            <p className="mt-2 text-sm">{question.explanation}</p>
            <p className="mt-2 text-sm text-text-secondary">source · <a className={smallLink} href={question.source} rel="noopener noreferrer" target="_blank">{question.source}</a></p>
          </li>;
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={start}>start this short set again</button>
        <button type="button" className={quiet} onClick={onPickAnother}>choose another short set</button>
        <button type="button" className={quiet} onClick={onLeave}>back to study path</button>
      </div>
    </section>;
  }

  return <section className="space-y-3" aria-label="short AIGP practice set">
    {failed && <p role="alert" className="text-sm">progress is temporary. this browser couldn't save it.</p>}
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-2xl font-semibold" tabIndex={-1} ref={heading}>question {index + 1} of {items.length}</h2>
      <p className="font-mono text-sm" aria-live="polite">time left {formatRemain(remain)}</p>
    </div>
    <p className="text-sm text-text-secondary">practice only · {item.competency} · not an official IAPP exam</p>
    <form onSubmit={event => { event.preventDefault(); go(index + 1); }}>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold leading-relaxed">{item.prompt}</legend>
        {item.options.map((option, choice) => {
          const id = item.id + '-' + choice;
          return <label key={option} htmlFor={id} className="flex min-h-[44px] items-start gap-3 rounded-lg border border-border-default px-3 py-2">
            <input id={id} className="mt-1" type="radio" name={item.id} checked={answers[item.id] === choice}
              onChange={() => choose(choice)} />
            <span>{option}</span>
          </label>;
        })}
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={quiet} onClick={() => go(index - 1)} disabled={index === 0}>previous</button>
        {index < items.length - 1
          ? <button type="submit" className={primary}>next question</button>
          : <button type="button" className={primary} onClick={() => { setSubmitted(true); persist({ submitted: true }); }}>submit practice set</button>}
        {index < items.length - 1 &&
          <button type="button" className={quiet} onClick={() => { setSubmitted(true); persist({ submitted: true }); }}>submit practice set</button>}
      </div>
    </form>
    <p className="text-sm text-text-secondary">{score.answered} of {score.total} answered. unanswered items score as incorrect after submit.</p>
  </section>;
}
