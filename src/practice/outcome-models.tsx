import { useState } from 'react';

const panel = 'min-w-0 space-y-3 rounded-lg bg-bg-base p-3 text-sm sm:p-4';
const slider = 'block min-h-[44px] w-full accent-accent-jargon-hi';
const reset = 'min-h-[44px] rounded-lg border border-border-default px-3 font-semibold';
const points = (n: number) => Number(n.toFixed(1)) + (Math.abs(n) === 1 ? ' point' : ' points');

// Each row has 25 patients. Keep the unequal denominators visible as counts change.
function PickupGroup({ name, count, total, change }: {
  name: string; count: number; total: number; change: (n: number) => void;
}) {
  const result = count + ' of ' + total + ' · ' + Number((count * 100 / total).toFixed(1)) + '%';
  return <label className="block">
    <span className="mb-1 flex flex-wrap justify-between gap-x-2 tabular-nums">
      <strong>{name}</strong><span>{result}</span>
    </span>
    <svg className="block w-full" viewBox={'0 0 250 ' + total / 25 * 10}
      role="img" aria-label={name + ' pickups · ' + result}>
      {Array.from({ length: total }, (_, i) => <circle key={i} cx={5 + i % 25 * 10} cy={5 + Math.floor(i / 25) * 10}
        r={i < count ? 4 : 3} fill={i < count ? 'var(--accent-jargon-hi)' : 'none'}
        stroke={i < count ? 'none' : 'currentColor'} strokeWidth={1} />)}
    </svg>
    <input type="range" min={0} max={total} value={count} aria-label={name + ' pickups'} aria-valuetext={result}
      className={slider} onChange={e => change(Number(e.target.value))} />
  </label>;
}

export function EquityModel() {
  const [ride, setRide] = useState(60);
  const [barrier, setBarrier] = useState(10);
  const overall = ride + barrier;
  const difference = (ride - barrier * 3) * 100 / 75;
  const gap = Math.abs(difference);
  return <section className={panel}>
    <h3 className="text-lg font-semibold">can the district hit 75% and leave a gap?</h3>
    <p>Each filled dot is a pickup within 48 hours. Keep the reliable ride group at 60 pickups. Change the other group to reach 75% overall.</p>
    <div className="mx-auto max-w-sm">
      <PickupGroup name="Reliable ride" count={ride} total={75} change={setRide} />
      <PickupGroup name="Ride barrier" count={barrier} total={25} change={setBarrier} />
    </div>
    <output className="block space-y-1 tabular-nums" aria-live="polite" aria-atomic="true">
      <strong className="block">District · {overall} of 100 ({overall}%)</strong>
      <span className="block">{gap === 0 ? 'The groups have the same pickup rate.' :
        (difference > 0 ? 'Reliable ride' : 'Ride barrier') + ' group leads by ' + points(gap) + '.'}</span>
      <span className="block">{overall < 75
        ? (75 - overall) + ' more ' + (overall === 74 ? 'pickup' : 'pickups') + ' to reach the goal. Count each patient once.'
        : gap === 0 ? 'Goal met. Both groups reached the same rate. Ask who still needs help.'
        : gap >= 40 ? 'Goal met. The gap is at least as wide as the original 40 points. Which group needs more support?'
        : 'Goal met. The gap narrowed from 40 points. Can you close it without reducing either rate?'}</span>
    </output>
    <button type="button" className={reset} onClick={() => { setRide(60); setBarrier(10); }}>reset pickups</button>
  </section>;
}

const y = (rate: number) => 151 - (rate - 60) * 6;

// Separate the right-hand labels when the rates almost meet. At a tie, both marks share a label.
function PickupSlopes({ after }: { after: number }) {
  const offset = Math.sign(after - 72) * Math.max(0, (19 - Math.abs(y(after) - y(72))) / 2);
  return <figure className="mx-auto max-w-sm">
    <figcaption className="flex flex-wrap justify-between gap-x-3 tabular-nums">
      <span><span aria-hidden="true" className="text-accent-jargon-hi">●</span> Pilot +12</span>
      <span><span aria-hidden="true">■</span> Comparison +{after - 62}</span>
    </figcaption>
    <svg className="block w-full" viewBox="0 0 250 168" role="img"
      aria-label={'Timely pickups. Pilot rose from 60% to 72%. Comparison went from 62% to ' + after + '%.'}>
      {[60, 65, 70, 75, 80].map(rate =>
        <path key={rate} d={'M47 ' + y(rate) + ' H203'} stroke="currentColor" opacity=".15" />)}
      <g fill="none" strokeWidth="2.5">
        <path d={'M47 ' + y(60) + ' L203 ' + y(72)} stroke="var(--accent-jargon-hi)" />
        <path d={'M47 ' + y(62) + ' L203 ' + y(after)} stroke="currentColor" strokeDasharray="5 4" />
      </g>
      <g fill="var(--accent-jargon-hi)">
        <circle cx="47" cy={y(60)} r="4" />
        <circle cx="203" cy={y(72)} r="4" />
      </g>
      <g stroke="currentColor" strokeWidth="1.8" fill="none">
        <rect x="41.5" y={y(62) - 5.5} width="11" height="11" />
        <rect x="197.5" y={y(after) - 5.5} width="11" height="11" />
      </g>
      <g fill="currentColor" fontSize="15" className="tabular-nums">
        <text x="47" y="17" textAnchor="middle">before</text>
        <text x="203" y="17" textAnchor="middle">after</text>
        <text x="37" y={y(60) + 9} textAnchor="end">60%</text>
        <text x="37" y={y(62) + 1} textAnchor="end">62%</text>
        <text x="213" y={y(72) + 5 + offset}>72%</text>
        {after !== 72 && <text x="213" y={y(after) + 5 - offset}>{after}%</text>}
      </g>
    </svg>
  </figure>;
}

export function ValueModel() {
  const [gain, setGain] = useState(6);
  const net = 12 - gain;
  const extra = net * 5;
  const cost = extra > 0 ? 12000 / extra : null;
  return <section className={panel}>
    <h3 className="text-lg font-semibold">when does the pickup advantage disappear?</h3>
    <p>Each group has 500 cases per month. Keep the pilot’s 12-point gain fixed. Raise the comparison gain to 11 points, then 12.</p>
    <PickupSlopes after={62 + gain} />
    <label className="block tabular-nums">Comparison gain · {points(gain)}
      <input type="range" className={slider} min={0} max={16} value={gain}
        aria-label="Comparison gain" aria-valuetext={points(gain) + ' in the pickup rate'}
        onChange={e => setGain(Number(e.target.value))} />
    </label>
    <output className="block space-y-1 tabular-nums" aria-live="polite" aria-atomic="true">
      <strong className="block">12 − {gain} = {points(net)}</strong>
      <span className="block">{cost !== null
        ? extra + ' estimated extra pickups · ' + (Number.isInteger(cost) ? '' : 'about ') +
          '$' + Math.round(cost).toLocaleString('en-US') + ' each.'
        : (net === 0 ? 'Both groups improved equally.' : 'The pilot fell an estimated ' + Math.abs(extra) + ' pickups short of the comparison trend.') +
          ' No positive gain to divide the cost by.'}</span>
    </output>
    <p>$12,000 ÷ 20,000 members stays at <strong>$0.60 per member per month</strong>. The estimate assumes the groups would have followed parallel trends. One baseline month cannot establish that.</p>
    <button type="button" className={reset} onClick={() => setGain(6)}>reset comparison</button>
  </section>;
}
