import { useRef, useState } from 'react';
import { initial, readPace, sizes, writePace, type Pace, type TurnMark } from './pace-store';

export function usePace(user: string | undefined, keys: string[], resume = false) {
  const [stored] = useState(() => readPace(user, keys));
  const expected = useRef(stored);
  const [p, update] = useState(resume ? { ...stored, paused: false } : stored);
  const [stale, conflict] = useState(false);
  const [failed, warn] = useState(false);
  function set(next: Pace) {
    update(next);
    if (user) try {
      if (JSON.stringify(readPace(user, keys)) !== JSON.stringify(expected.current)) {
        conflict(true);
        return;
      }
      writePace(user, keys, next);
      expected.current = next;
      warn(false);
    } catch { warn(true); }
  }
  const reached = !!p.amount && p.done >= p.amount;
  return {
    p, failed, reached, stale,
    record: (turn: TurnMark) => {
      const done = p.done + 1;
      if (p.amount || p.turn) set({ ...p, done, turn });
      else update({ ...p, done });
    },
    move: (turn: TurnMark) => {
      if (p.amount || p.turn) set({ ...p, paused: reached, turn });
    },
    pause: (turn: TurnMark) => set({ ...p, paused: true, turn }),
    resume: () => set({ ...p, done: reached ? 0 : p.done, paused: false }),
    choose: (amount: number) => set({ ...p, amount, done: 0, paused: false }),
    finish: () => set(initial),
  };
}

type Controls=ReturnType<typeof usePace>;
const small='min-h-[44px] text-sm font-semibold text-accent-jargon-hi';
export function Pause({pace, turn}:{pace:Controls; turn: TurnMark}) {
  return <button type="button" className={small} onClick={() => pace.pause(turn)}>
    {pace.p.amount?pace.p.done+' / '+pace.p.amount+' · pause':'pause · set length'}</button>;
}

export function PacePanel({pace,answered,finish}:{pace:Controls;answered:boolean;finish?: () => void}) {
  const {p,reached}=pace;
  return <div className="space-y-3 py-2">
    <h3 className="text-xl font-semibold">{reached?'set complete':'practice paused'}</h3>
    {!!p.amount && <div role="progressbar" aria-label="questions answered" aria-valuenow={p.done} aria-valuemax={p.amount}
      className="h-2 overflow-hidden rounded-full bg-accent-jargon/[0.14]">
      <div className="h-full rounded-full bg-accent-jargon-hi" style={{ width: 100 * p.done / p.amount + '%' }} />
    </div>}
    <p>{p.done}{p.amount?' of '+p.amount:''} answered{answered?' · answer recorded':''}</p>
    <div className="flex flex-wrap items-center gap-4">
      <button type="button" className={small + ' rounded-lg border border-accent-jargon-hi px-4'} onClick={pace.resume}>
        {reached?'another '+p.amount+' →':'resume practice →'}</button>
      {finish && <button type="button" className="min-h-[44px] text-sm text-text-secondary" onClick={finish}>finish here</button>}
    </div>
    <p className="text-sm text-text-secondary">stop after the next…</p>
    <div className="pace-options flex flex-wrap gap-2">
      {[...sizes,0].map(n=><button type="button" key={n} onClick={()=>pace.choose(n)}
        className="min-h-[46px] rounded-lg border border-border-default px-4 text-sm font-semibold">
        {n||'keep going'}</button>)}
    </div>
    <p className="text-sm text-text-secondary">{pace.failed || pace.stale ? 'keep this page open to hold your place.' : 'your place and recorded attempts stay in this browser. unfinished input clears when you leave.'}</p>
  </div>;
}
