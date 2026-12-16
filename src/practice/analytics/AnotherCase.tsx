import { Pause, PacePanel, usePace } from './Pace';
import { exampleForCase } from './examples';
import { ExplainCase, ExplainExample } from '../ExplainTerm';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { InferenceFigures } from './InferenceFigures';
import { PopulationFigures } from './PopulationFigures';
import { ProcessFigures } from './ProcessFigures';
import { CaseFigures } from './CaseFigures';
import { ComparisonFigures } from './ComparisonFigures';
import { caseByKey, title, weave, type Area } from '../range/registry';
import { question } from './questions';
import {
  attempts, chooseTopic, domainSummary, qualityAreas, readHistory,
  record, saveHistory, topics, variants, type History, type Topic,
} from './sequence';

const link = 'inline-flex min-h-[44px] items-center text-left text-sm font-semibold text-accent-jargon-hi';
const button = 'min-h-[46px] flex-auto rounded-lg border border-border-default px-3 py-2 text-sm font-semibold';

function Review({ history, practice, scope }: { history: History; practice: (topic: Topic) => void; scope: Area[] }) {
  const areas = domainSummary(history, scope);
  const included = scope.flatMap(a => a.keys);
  const seen = areas.reduce((n, area) => n + area.seen, 0);
  const weak = included.filter(t => history[t]?.revisit).sort((a,b) => history[a]!.last - history[b]!.last);
  return <details className="mt-2 text-sm">
    <summary className="min-h-[44px] cursor-pointer py-3 text-text-secondary">
      {seen} of {included.length * variants} tried · {weak.length} to revisit · {scope === qualityAreas ? 'by domain' : 'by subject'}
    </summary>
    <div className="space-y-3 pb-2">
      {weak.length > 0 && <div>
        <p className="font-semibold">missed or unsure · try a new case</p>
        {weak.map(t => <button type="button" className={link + ' w-full'} key={t}
          onClick={() => practice(t)}>{title(t)} →</button>)}
      </div>}
      <p>right on the first try / distinct questions tried. the bars show how much you’ve tried in this set.</p>
      {areas.map(area => <div key={area.name}>
        <div className="mb-1 flex items-center justify-between gap-2">
          <span>{area.name}</span>
          <strong className="shrink-0 tabular-nums">{area.seen ? area.right + ' / ' + area.seen : '—'}</strong>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-accent-jargon/[0.14]" role="progressbar"
          aria-label={area.name + ' tried'} aria-valuenow={area.seen} aria-valuemin={0} aria-valuemax={area.total}>
          <div className="h-full rounded-full bg-accent-jargon-hi motion-safe:transition-all"
            style={{ width: area.seen * 100 / area.total + '%' }} />
        </div>
      </div>)}
      <p className="text-text-secondary">{scope === qualityAreas && 'extra analytics practice. these counts don’t predict an exam result. '}progress stays in this browser when storage is available.</p>
    </div>
  </details>;
}

type Props = { resume?: boolean; leave?: () => void; user?: string; scope?: Area[]; topic?: Topic; explore?: (t: Topic) => ReactNode };

export function Decisions({ topic, user, explore, leave, resume, scope = qualityAreas }: Props) {
  const keys = topic ? [topic] : scope === qualityAreas ? topics : weave(scope);
  // One queue for the mixed view and practice inside individual examples.
  const pace = usePace(topic ? undefined : user, keys, resume);
  const [history, setHistory] = useState(() => readHistory(user));
  // A second tab or a focused drill may have advanced this topic since pausing.
  // Reopen only an exact match. Never count a restored explanation as a new try.
  const [saved] = useState(() => {
    const mark = pace.p.turn;
    if (!mark || topic || pace.reached) return;
    if ((history[mark.topic]?.count ?? 0) === mark.count + Number(mark.recorded)) return mark;
  });
  const [current, setCurrent] = useState(() => topic ?? saved?.topic ?? chooseTopic(history, keys));
  const [count, setCount] = useState(saved?.count ?? history[current]?.count ?? 0);
  const [failed, setFailed] = useState(false);
  const [n, setN] = useState(attempts(history, keys) + (saved?.recorded ? 0 : 1));
  const [serial, setSerial] = useState(0);
  const [revisit, setRevisit] = useState(!!history[current]?.revisit);
  const top = useRef<HTMLDivElement>(null);
  const answered = (history[current]?.count ?? 0) > count;
  const paused = !topic && (pace.p.paused || (pace.reached && !answered));
  useEffect(() => {
    if (paused || (serial && !answered)) {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView?.({ block: 'start' });
    }
  }, [serial, paused]);
  function latest() {
    if (!user || failed) return history;
    const fromDisk = readHistory(user);
    return attempts(fromDisk) > attempts(history) ? fromDisk : history;
  }
  function go(target?: Topic) {
    const state = latest();
    const next = target ?? topic ?? chooseTopic(state, keys);
    if (!topic) pace.move({ topic: next, count: state[next]?.count ?? 0, recorded: false });
    setHistory(state);
    setCurrent(next);
    setCount(state[next]?.count ?? 0);
    setRevisit(!!state[next]?.revisit);
    setSerial(i => i + 1);
    setN(attempts(state, keys) + 1);
  }
  function submit(correct: boolean, unsure: boolean) {
    const old = latest();
    // An open copy in a second tab may have already counted this exact case.
    if ((old[current]?.count ?? 0) !== count) { setHistory(old); return; }

    const next = record(old, current, correct, unsure);
    setHistory(next);
    if (user) setFailed(!saveHistory(user, next));
    if (!topic) pace.record({ topic: current, count, recorded: true });
  }
  const q = question(current, count);
  const last = pace.reached && !answered && pace.p.turn?.recorded ? pace.p.turn : undefined;
  return <div ref={top} tabIndex={-1} className="scroll-mt-[84px] focus:outline-none">
    {paused && <PacePanel pace={pace} answered={answered}
      finish={leave && (() => { pace.finish(); leave(); })}/>}
    {paused && last && history[last.topic]?.count === last.count + 1 &&
      <details className="text-sm"><summary className="min-h-[44px] cursor-pointer py-3">last explanation</summary>
        <p>{question(last.topic, last.count).why}</p>
      </details>}
    {pace.stale && <p role="alert" className="text-sm">another tab changed this mix. reopen it from Today for the latest saved place.</p>}
    {pace.failed && <p role="alert" className="text-sm">session length is temporary here.</p>}
    <div hidden={paused} className={paused?'hidden':''}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-text-secondary">
      <span>{topic ? 'same concept' : scope.find(a => a.keys.includes(current))?.name}</span>
      <span className="text-accent-jargon-hi">{revisit ? 'revisit' : count >= variants ? 'another pass' : topic ? 'case' : 'question'} · {topic ? (q.index + 1) + ' / ' + variants : n}</span>
      {!topic && <Pause pace={pace} turn={{ topic: current, count, recorded: answered }}/>}
    </div>
    <Turn paused={paused} restored={serial === 0 && !!saved?.recorded} user={user} key={serial} q={q} topic={current} mixed={!topic} submit={submit} go={go} explore={explore}/>
    </div>
    {failed && <p role="alert" className="mt-2 text-sm">this browser couldn’t save. you can keep practicing here until you close this view.</p>}
    {!topic && !paused && <Review key={'summary-' + serial} history={history} practice={go} scope={scope} />}
  </div>;
}

function Turn({ user, q, topic, mixed, submit, go, explore, restored, paused }: {
  paused: boolean;
  restored: boolean;
  user?: string; q: ReturnType<typeof question>; topic: Topic; mixed: boolean;
  submit: (correct: boolean, unsure: boolean) => void;
  go: (next?: Topic) => void; explore: Props['explore'];
}) {
  const [answer, setAnswer] = useState<number>();
  const [unsure, setUnsure] = useState(false);
  const [show, setShow] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const item = caseByKey.get(topic);
  const open = restored || answer !== undefined;
  const correct = answer === q.correct;
  useEffect(() => {
    if (open && !paused) feedback.current?.scrollIntoView?.({ block: 'center' });
  }, [open, paused]);
  return <div className="space-y-3">
    <p className="text-base font-medium leading-relaxed">{q.prompt}</p>
    {q.index === 0 && <CaseFigures topic={topic} />}
    {q.index < 2 ? <ComparisonFigures topic={topic} second={q.index === 1} /> : <>
      <ProcessFigures topic={topic} index={q.index} />
      <InferenceFigures topic={topic} index={q.index} />
      <PopulationFigures topic={topic} index={q.index} />
    </>}
    <div className="space-y-2">
      {q.choices.map((option, i) => {
        const best = open && i === q.correct;
        const mark = best ? '✓' : answer === i ? '×' : 'ABCD'[i];
        return <button type="button" key={option} aria-pressed={answer === i}
          disabled={open}
          className={'flex min-h-[48px] w-full items-center gap-3 rounded-lg border p-3 text-left text-base motion-safe:transition-colors ' +
            (best ? 'border-accent-jargon-hi bg-accent-jargon/[0.14]' : 'border-border-default bg-bg-base')}
          onClick={() => {
            if (open) return;
            submit(i === q.correct, unsure);
            setAnswer(i);
          }}>
          <span aria-hidden="true" className="shrink-0 font-mono font-semibold text-accent-jargon-hi">{mark}</span>
          <span>{option}</span>
        </button>;
      })}
    </div>
    {!open ? <label className="flex min-h-[44px] items-center gap-2 text-sm text-text-secondary">
      <input type="checkbox" checked={unsure} onChange={e => setUnsure(e.target.checked)} className="h-4 w-4 accent-accent-jargon-hi"/>
      guessing · bring this back even if I’m right
    </label> : <div ref={feedback} className="space-y-3">
      <div role="status" className="leading-relaxed">
        {restored && <p className="mb-2 text-sm text-text-secondary">already answered · your first try counts</p>}
        <strong>{correct ? 'yes. ' : 'best answer · ' + q.choices[q.correct] + '. '}</strong>{q.why}
        {!restored && (unsure || !correct) && mixed && <p className="mt-2 text-sm text-text-secondary">this topic is marked for review.</p>}
      </div>
      {explore && <button type="button" aria-expanded={show} className={link}
        onClick={() => setShow(!show)}>{show ? 'close the example' : 'try it visually · ' + title(topic)}</button>}
      {show && explore?.(topic)}
      {item && exampleForCase(item.id)
        ? (mixed && !show && <ExplainExample id={item.id} user={user}/>)
        : <ExplainCase item={item} user={user}/>}

      <div className="flex flex-wrap gap-2">
        {mixed && <button type="button" className={button + ' bg-accent-jargon/[0.14] text-accent-jargon-hi'}
          onClick={() => go()}>next question →</button>}
        <button type="button" className={button} onClick={() => go(topic)}>one more like this</button>
      </div>
    </div>}
  </div>;
}

export function AnotherCase({ topic, user }: { topic: Topic; user?: string }) {
  return <details className="rounded-xl border border-border-default px-3 text-sm">
    <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">try a different case</summary>
    <p className="mb-2 text-sm text-text-secondary">your first answer counts toward practice. try a new question to revisit a miss.</p>
    <Decisions user={user} topic={topic} />
  </details>;
}
