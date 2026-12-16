import { useState } from 'react';
import { contrasts, type Contrast } from './contrasts';

const action = 'min-h-[44px] rounded-lg px-2 py-2 text-sm font-semibold text-accent-jargon-hi';
type Props = {
  termIds?: readonly string[];
  caseIds?: readonly string[];
  onPractice?: (id: string) => void;
};

// A reading can be correct under a different condition. First commit to an
// interpretation. Then change exactly one fact and follow its consequence.
// Unscored, local, and intentionally independent of scheduled review.
export function ChangeDetail({termIds, caseIds, onPractice}: Props) {
  const terms = new Set(termIds);
  const cases = new Set(caseIds);
  const rows = contrasts.filter(([path,id]) => (path === 'case' ? cases : terms).has(id));
  if (!rows.length) return null;
  return <Sequence key={JSON.stringify(rows.map(r=>r[1]))} rows={rows} onPractice={onPractice} />;
}

function Sequence({rows,onPractice}: {rows: Contrast[]; onPractice?: Props['onPractice']}) {
  const [turn, change] = useState(0);
  const [open, show] = useState(false);
  return <details className="my-2 min-w-0 rounded-xl border border-border-default bg-surface-card px-3 text-left"
    onToggle={e => show(e.currentTarget.open)}>
    <summary className="min-h-[46px] cursor-pointer py-3 text-sm font-semibold text-accent-jargon-hi">change one detail</summary>
    {open && <Decision key={turn} row={rows[turn % rows.length]} number={turn % rows.length + 1} total={rows.length}
      onPractice={onPractice} next={()=>change(turn+1)} />}
  </details>;
}

function Decision({row,number,total,next,onPractice}: {
  row: Contrast; number: number; total: number; next: () => void; onPractice?: Props['onPractice'];
}) {
  const [,id,before,a,b,after,meaningA,meaningB,lesson] = row;
  const [start] = useState(() => Math.random() < .5 ? 0 : 1);
  const [order] = useState(() => Math.random() < .5 ? [0,1] : [1,0]);
  const [pick, setPick] = useState<number>();
  const [swapped, swap] = useState(false);
  const current = swapped ? 1 - start : start;
  const done = pick !== undefined;
  const readings = [meaningA,meaningB];
  return <div className="space-y-3 pb-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
    <p className="text-text-secondary">which reading fits?{total > 1 && ' · ' + number + ' of ' + total}</p>
    <p aria-live="polite" className="rounded-lg bg-bg-base p-3 text-base leading-relaxed">
      {before}<mark className="rounded bg-accent-jargon/[0.22] px-1 font-semibold text-accent-jargon-hi">{current ? b : a}</mark>{after}
    </p>
    {!done ? <div className="grid gap-2">
      {order.map((n,i)=><button key={n} type="button" onClick={()=>setPick(n)}
        className="min-h-[48px] rounded-lg border border-border-default bg-bg-base p-3 text-left leading-relaxed">
        <strong className="mr-2 font-mono text-accent-jargon-hi">{i ? 'B' : 'A'}</strong>{readings[n]}</button>)}
    </div> : <>
      <p className="text-text-secondary">{pick === start ? 'yes · you caught the clue' : 'your choice fits the other version'}</p>
      <button type="button" aria-pressed={swapped} onClick={()=>swap(!swapped)}
        className={action + ' flex w-full items-center justify-center gap-3 border border-border-default'}>
        <svg width="52" height="22" viewBox="0 0 52 22" aria-hidden="true" className="shrink-0">
          <path d="M10 11H42" stroke="currentColor" strokeWidth="2"/>
          {[10,42].map(x=><circle key={x} cx={x} cy="11" r="8" stroke="currentColor" fill="none"/>)}
          <circle cx="10" cy="11" r="5.5" fill="currentColor" className="motion-safe:transition-transform"
            style={{transform:swapped?'translateX(32px)':'translateX(0)'}} />
        </svg>
        {swapped ? 'return to the first version' : 'flip the highlighted detail'}
      </button>
      <div role="status" className="space-y-2">
        <p className="border-l-2 border-accent-jargon-hi pl-3"><strong>{order[0] === current ? 'A' : 'B'} · </strong>{readings[current]}</p>
        {swapped && <p><strong className="text-accent-jargon-hi">what changed? </strong>{lesson}</p>}
      </div>
      <div className="flex flex-wrap justify-between gap-2">
        {onPractice && <button className={action} type="button" onClick={()=>onPractice(id)}>practice this concept →</button>}
        <button className={action} type="button" onClick={next}>{total>1?'another sentence →':'try again'}</button>
      </div>
    </>}
  </div>;
}
