import { useState } from 'react';

function PickupBar({ store, reached, pickups, all }: {
  store: string; reached: number; pickups: number; all: boolean;
}) {
  const total = all ? 100 : reached;
  const count = pickups + (all ? 5 : 0);
  const rate = count * 100 / total;
  const width = pickups * 100 / total;
  return <div className="space-y-1">
    <div className="flex flex-wrap items-baseline justify-between gap-x-2 tabular-nums">
      <strong>Store {store}</strong>
      <span>{count} of {total} · <strong>{rate}%</strong></span>
    </div>
    <svg aria-hidden="true" className="block h-4 w-full" viewBox="0 0 100 6" preserveAspectRatio="none">
      <rect width="100" height="6" rx="1" fill="currentColor" opacity=".12" />
      <rect width={width} height="6" fill="var(--accent-jargon-hi)" />
      {all && <g transform={'translate(' + width + ' 0)'}>
        <rect width="5" height="6" fill="currentColor" opacity=".2" />
        <path d="M0 3L2 0 M0 6L4 0 M2 6L5 1.5 M4 6L5 4.5" fill="none" stroke="currentColor" strokeWidth=".65" />
      </g>}
    </svg>
  </div>;
}

// Each step adds nine pickups after contact. At most 90 of the 100 people
// are reached, leaving room for five different people to pick up on their own.
export function ReachModel() {
  const [all, setAll] = useState(false);
  const [reached, setReached] = useState(50);
  const pickups = 9 * (reached / 10);
  const margin = all ? pickups + 5 - 65 : 90 - 75;
  return <section className="min-w-0 space-y-3 rounded-lg bg-bg-base p-3 text-sm sm:p-4" aria-label="Refill outreach model">
    <h3 className="text-lg font-semibold">who leads on seven-day pickup?</h3>
    <p>Each store has 100 flagged members. At A, nine of every ten people reached pick up. At each store, five more pick up without a conversation.</p>
    <div role="group" aria-label="Pickup denominator" className="flex rounded-lg border border-border-default p-1">
      {['Reached', 'All flagged'].map((label, i) =>
        <button key={label} type="button" aria-pressed={all === Boolean(i)} onClick={() => setAll(Boolean(i))}
          className="min-h-[44px] min-w-0 flex-1 rounded-md px-1 font-semibold aria-pressed:bg-accent-jargon-lo aria-pressed:underline underline-offset-4">
          {label}
        </button>)}
    </div>
    <div className="space-y-2">
      <PickupBar store="A" reached={reached} pickups={pickups} all={all} />
      <PickupBar store="B" reached={80} pickups={60} all={all} />
      <p className="text-text-secondary">{all
        ? 'Solid bars show pickups after contact. Stripes add the five without contact.'
        : 'This view leaves out ' + (100 - reached) + ' people at A and 20 at B.'}</p>
    </div>
    <label className="block font-semibold tabular-nums">Store A reached {reached} of 100
      <input type="range" aria-label="Members reached by Store A" aria-valuetext={reached + ' of 100 members'}
        min={10} max={90} step={10} value={reached} onChange={e => setReached(Number(e.target.value))}
        className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label>
    <output className="block tabular-nums" aria-live="polite" aria-atomic="true">
      <strong>Store {margin > 0 ? 'A' : 'B'} leads by {Math.abs(margin)} percentage points.</strong>{' '}
      {!all ? 'Among people reached, A stays at 90% and B at 75%. Switch to all flagged to compare the full lists.'
        : reached === 70 ? 'A first passes B at 70 reached. Reaching 20 more people takes A from 50 to 68 pickups. At 60 reached, A had only 59.'
        : reached > 70 ? 'A has passed B’s 65 pickups. Move left to find the lowest reach that still puts A ahead.'
        : 'A has ' + pickups + ' pickups after contact plus five others. Starting at 50 reached, how many more people must A reach in steps of ten to pass B’s 65 pickups?'}
    </output>
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <p className="min-w-0 flex-1 text-text-secondary">In practice, people reached later may have different pickup rates.</p>
      <button type="button" onClick={() => { setReached(50); setAll(false); }}
        className="min-h-[44px] px-2 font-semibold underline underline-offset-4">reset</button>
    </div>
  </section>;
}
