import { useState, type ReactNode } from 'react';
import type { Word } from './WordPractice';
import { workByTerm } from './work-scenes';

export type DecisionProps = {
  word: Word; retry: boolean; single: boolean; onDone: (retry: boolean) => void; onNext: () => void;
  more?: ReactNode; advanceLabel?: string; children: ReactNode;
};

const base = 'min-h-[46px] rounded-lg border border-border-default px-3 py-2 text-sm font-semibold';
const active = ' border-accent-jargon-hi bg-accent-jargon/[0.16] text-accent-jargon-hi';

// A prompt with no word bank makes room for recall before recognition.
// The other term gets a concrete example after the decision. Comparing it
// never marks that second term studied and never changes the original pick.
export default function WorkDecision({word,retry,single,onDone,onNext,more,advanceLabel,children}: DecisionProps) {
  const row = workByTerm.get(word.id);
  const other = row && workByTerm.get(row.foil);
  const [reverse] = useState(()=>Math.random() < .5);
  const [show,setShow] = useState(false);
  const [guess,setGuess] = useState(false);
  const [pick,choose] = useState<string>();
  const [compare,switchSide] = useState(false);
  if (!row || !other || row.path !== word.path || row.label !== word.term.trim()) return <>{children}</>;
  const done = pick !== undefined;
  const correct = pick === row.id;
  const options = reverse ? [other,row] : [row,other];
  const current = compare ? other : row;
  const answer = done ? options.indexOf(current) : -1;
  return <div className="space-y-3 pb-3 text-base leading-relaxed [overflow-wrap:anywhere]">
    <p className="text-sm text-text-secondary">{retry ? 'another look' : 'at work'} · {compare ? 'the other situation' : 'which term fits?'}</p>
    <div aria-live="polite" className="rounded-xl bg-bg-base p-3 font-medium">{current.situation}</div>
    {!show ? <>
      <p className="text-sm text-text-secondary">Say the term and the clue that led you there.</p>
      <button type="button" className={base + active} onClick={()=>setShow(true)}>show the two possibilities</button>
    </> : <div>
      <svg viewBox="0 0 300 28" className="w-full" aria-hidden="true">
        {options.map((o,i) => <path key={o.id} d={'M150 1 C150 18 '+(75+i*150)+' 8 '+(75+i*150)+' 26'}
          stroke="currentColor" fill="none" strokeWidth={i === answer ? 3 : 1.5}
          className="text-accent-jargon-hi motion-safe:transition-all" opacity={!done || i === answer ? 1 : .28}
          strokeDasharray={done && i !== answer ? '3 4' : undefined} />)}
        <circle cx="150" cy="3" r="3" fill="currentColor" className="text-accent-jargon-hi"/>
      </svg>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o,i)=><button key={o.id} type="button" disabled={done}
          className={base + ' min-w-0' + (answer === i ? active : '')} onClick={()=>{
            if (done) return;
            choose(o.id);
            onDone(guess || o !== row);
          }}>
          {o.label}
          {done && pick === o.id && !compare && <span className="block text-xs text-text-secondary">your pick</span>}
        </button>)}
      </div>
    </div>}
    {!done && show && <label className="flex min-h-[44px] items-center gap-2 text-sm text-text-secondary">
      <input type="checkbox" checked={guess} onChange={e=>setGuess(e.target.checked)}/>guessing · revisit this
    </label>}
    {done && <>
      <div role="status" className="space-y-2">
        <p className="font-semibold text-accent-jargon-hi">{compare ? 'compare' : correct ? 'yes' : 'best fit'} · {current.label}</p>
        <p>{current.why}</p>
        {!compare && (guess || !correct) && <p className="text-sm text-text-secondary">marked for another look in a different format</p>}
      </div>
      <button type="button" className={base} aria-pressed={compare} onClick={()=>switchSide(!compare)}>
        {compare ? 'back to my decision' : 'when would the other term fit?'}
      </button>
      <div hidden={compare}>{more}</div>
      <button type="button" className={base + active + ' block'} onClick={onNext}>
        {advanceLabel ?? (single ? 'another way →' : 'next word →')}
      </button>
    </>}
  </div>;
}
