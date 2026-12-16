import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { careIds } from './study-path';
import { recallItems } from './recall-items';
import { transferDrills } from './transfer-drills';
import { quiet } from './challenge';
import { answerRound, dayLabel, dueDay, localDay, readRound, readRounds, recallKey, saveRound, upcoming } from './recall';
import type { Due, Round } from './recall';
import { readPractice, type Progress } from './progress';
import { managedCareCases } from './managed-care';

const topics = ['reach and pickup', 'access', 'adherence', 'equity', 'variation', 'safety', 'pilot value'];
const label = (item: Due) => 'week ' + (careIds.indexOf(item.id) + 1) + ' · ' + topics[careIds.indexOf(item.id)];
type Result = { item: Due; answer: number; next: Round; saved: boolean };

function RecallQuestion({ item, submit }: { item: Due; submit: (n: number) => void }) {
  const [answer,setAnswer] = useState<number>();
  const name = useId();
  const q = recallItems[item.id][item.state.left[0]];
  return <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (answer !== undefined) submit(answer); }}>
    <fieldset className="space-y-2">
      <legend className="pb-2 leading-relaxed">{q.prompt}</legend>
      {q.choices.map((choice,i) => <label key={i}
        className={'flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm ' +
          (answer === i ? 'border-accent-jargon-hi bg-accent-jargon-lo' : 'border-border-default')}>
        <input className="h-4 w-4 shrink-0 accent-accent-jargon-hi" name={name} type="radio" checked={answer === i}
          onChange={() => setAnswer(i)} />
        {choice}
      </label>)}
    </fieldset>
    <button type="submit" disabled={answer === undefined} className={quiet + ' disabled:opacity-50'}>check recall</button>
    <p className="text-xs leading-relaxed text-text-secondary">Review dates stay in this browser. Your quiz score and Ascent export stay the same.</p>
  </form>;
}

function Feedback({ result }: { result: Result }) {
  const { item, answer, next, saved } = result;
  const q = recallItems[item.id][item.state.left[0]];
  const ok = answer === q.correct;
  return <div className="space-y-2 text-sm leading-relaxed">
    <div className="space-y-1" role="status">
      {!ok && <><p className="font-semibold">Your answer · {q.choices[answer]}</p><p>{q.why[answer]}</p></>}
      <p className="font-semibold text-accent-jargon-hi">{ok ? 'Correct. ' : 'Best answer · '}{q.choices[q.correct]}</p>
      <p>{q.why[q.correct]}</p>
      <p className="text-text-secondary">{!saved ? 'This browser could not save the review. Your quiz is unchanged.'
        : !next.left.length ? 'All three questions for this week are complete.'
          : 'Next review for this topic · ' + dayLabel(dueDay(next)) + (ok ? '' : '. You’ll see this question again.')}</p>
    </div>
    <details><summary className="min-h-[44px] cursor-pointer py-3 font-semibold">compare the choices</summary>
      <p className="mb-3 font-medium">{q.prompt}</p>
      {q.choices.map((choice,i) => <p key={i} className="mb-2"><strong>{choice}</strong> · {q.why[i]}</p>)}
    </details>
    {ok && <p>{transferDrills[item.id].connection}</p>}
    <Link to={ok ? '/practice/' + transferDrills[item.id].interview + '?path=interview' : '/practice/' + item.id}
      className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi underline underline-offset-4">
      {ok ? 'try the interview case' : 'review the original lesson'} →
    </Link>
  </div>;
}

export function RecallPractice({user, data, compact = false}: {user:string; data:Progress; compact?:boolean}) {
  const [rounds,setRounds] = useState(() => readRounds(user));
  const [today,setToday] = useState(() => localDay(Date.now()));
  const [open,setOpen] = useState(false);
  const [result,setResult] = useState<Result>();
  const [superseded,setSuperseded] = useState<number>();
  const [changed,setChanged] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useId();
  useEffect(() => {
    let clock: number;
    function refresh() {
      const now = new Date();
      setToday(localDay(+now));
      setRounds(readRounds(user));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1);
      window.clearTimeout(clock);
      clock = window.setTimeout(refresh, +midnight - +now + 100);
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || careIds.some(id => e.key === recallKey(user,id))) refresh();
    };
    refresh();
    window.addEventListener('storage',onStorage);
    window.addEventListener('focus',refresh);
    return () => {
      window.clearTimeout(clock);
      window.removeEventListener('storage',onStorage);
      window.removeEventListener('focus',refresh);
    };
  },[user]);
  const queue = upcoming(data,rounds);
  const ready = queue.filter(r => r.due <= today);
  const item = result?.item ?? ready[0];
  if (item && superseded === item.state.base) {
    return <p role="status" className="my-3 text-sm">A newer attempt is saved. Reload this tab to see the current recall schedule.</p>;
  }
  if (!item) {
    if (compact || !queue.length) return null;
    return <p className="my-3 text-sm text-text-secondary">next recall · {dayLabel(queue[0].due)} · {label(queue[0])}</p>;
  }

  function submit(answer:number) {
    const day = localDay(Date.now());
    const latest = readRound(user,item.id);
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
    const next = answerRound(item.state,correct,day);
    if (next === item.state) {setToday(day); return;}
    const saved = saveRound(user,item.id,next);
    setResult({item,answer,next,saved});
    setRounds(previous => ({...previous,[item.id]:next}));
    setChanged(false);
    setToday(day);
  }
  function advance() {
    setOpen(ready.length > 0);
    setResult(undefined);
    setChanged(false);
    trigger.current?.focus();
  }
  const complete = 3 - (result?.next.left ?? item.state.left).length;
  return <section className="my-4 max-w-2xl rounded-xl border border-border-default bg-surface-card px-3 sm:px-6" aria-label="spaced recall">
    <button ref={trigger} className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-accent-jargon-hi"
      type="button" aria-expanded={open} aria-controls={panel} onClick={() => {
        if (open && result) setResult(undefined);
        setOpen(!open);
      }}>
      <span>{result ? 'recall result' : 'quick recall'} · {label(item)}{!result && ready.length > 1 ? ' · ' + ready.length + ' due' : ''}</span>
      <span className="text-lg" aria-hidden="true">{open ? '−' : '+'}</span>
    </button>
    <div id={panel} hidden={!open}>
      {open && <div className="space-y-3 pb-4">
        <div className="flex items-center gap-3 text-xs text-text-secondary">
          <div className="flex gap-1" aria-hidden="true">{[0,1,2].map(i =>
            <span key={i} className={'h-2 w-6 rounded-full ' + (i<complete ? 'bg-accent-jargon-hi' : 'bg-text-secondary opacity-30')} />)}</div>
          {complete} of 3 recalled
        </div>
        {changed && <p role="status">Another tab finished that review. Here is the next one.</p>}
        {result ? <>
          <Feedback result={result} />
          <button type="button" className={quiet} onClick={advance}>{ready.length ? 'next recall' : 'finish review'}</button>
        </> : <RecallQuestion key={item.id + ':' + item.state.base + ':' + item.state.day} item={item} submit={submit} />}
      </div>}
    </div>
  </section>;
}
