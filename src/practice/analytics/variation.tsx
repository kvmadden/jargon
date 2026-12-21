import { useState, type PointerEvent } from 'react';
import { Check, Choices, Range } from './shared';

export function Orders() {
  const [batch, setBatch] = useState([0, 3, 0, 0, 1, 0, 0, 2, 0, 0]);
  const [metric, setMetric] = useState(0);
  const failed = batch.filter(Boolean).length;
  const errors = batch.reduce((sum, n) => sum + n, 0);
  const byOrder = metric < 2;
  const numerator = byOrder ? failed : errors;
  const calculation = metric === 0 || metric === 3
    ? `${numerator} ÷ ${batch.length} = ${metric === 0 ? failed * 10 + '%' : (errors / batch.length).toFixed(1)}`
    : `${numerator} ${byOrder ? 'failed order' : 'error'}${numerator === 1 ? '' : 's'}`;
  const readings = [
    ['p', `${failed * 10}%`, 'fraction failing', 'divide failed orders by orders checked. even three errors on one order count as one failure.'],
    ['np', failed, 'failed orders', 'count orders with at least one error. compare counts across equal-sized audits.'],
    ['c', errors, 'total errors', 'count every error. compare counts when the opportunity for errors stays constant.'],
    ['u', (errors / 10).toFixed(1), 'errors per order', 'divide all errors by orders checked. this can exceed one when errors cluster.'],
  ];
  return <>
    <p>order 2 starts with the wrong strength, a missing date and a missing signature. count it once or three times? tap an order to cycle through 0 to 3 errors.</p>
    <div className="space-y-2">
      <p className="flex justify-between gap-1 text-sm font-semibold tabular-nums">
        <span className={byOrder ? 'text-accent-jargon-hi' : ''}>{failed} of 10 affected</span>
        <span className={byOrder ? '' : 'text-accent-jargon-hi'}>{errors} total {errors === 1 ? 'error' : 'errors'}</span>
      </p>
      <div className="grid grid-cols-5 gap-1">
        {batch.map((n, i) => <button key={i} type="button" aria-label={`order ${i + 1}, ${n} ${n === 1 ? 'error' : 'errors'}`}
          className={'min-h-[48px] rounded-lg border text-xs font-semibold motion-safe:transition-colors ' +
            (n && byOrder ? 'border-accent-jargon-hi bg-accent-jargon/[0.14]' : 'border-border-default bg-bg-base text-text-secondary')}
          onClick={() => setBatch(prev => prev.map((v, j) => i === j ? (v + 1) % 4 : v))}>
          #{i + 1}
          <span className="mt-1 flex justify-center gap-1" aria-hidden="true">
            {[1, 2, 3].map(k => <span key={k}
              className={'size-2 rounded-full border border-current motion-safe:transition-all ' +
                (k > n ? 'opacity-40' : byOrder ? 'bg-current' : 'bg-current text-accent-jargon-hi')}
              style={{ transform: k <= n && !byOrder ? 'scale(1.25)' : 'scale(1)' }} />)}
          </span>
        </button>)}
      </div>
      <p className="text-sm text-text-secondary">{byOrder ? 'count each order with a filled dot once.' : 'count every filled dot.'} tap a chart to switch.</p>
    </div>
    <div className="grid grid-cols-2 gap-2">
      {readings.map(([id, value, label], i) => <button key={id} type="button" aria-pressed={metric === i}
        onClick={() => setMetric(i)} className={`rounded-lg border p-2 text-left ${metric === i ? 'border-current text-accent-jargon-hi' : 'border-border-default'}`}>
        <span className="flex justify-between font-semibold tabular-nums"><span>{id}</span>{value}</span>
        <span className="text-xs">{label}</span>
      </button>)}
    </div>
    <p aria-live="polite"><b className="block tabular-nums">{readings[metric][0]} chart · {calculation}</b>{readings[metric][3]}</p>
    <p className="text-sm text-text-secondary">each audit gives one point over time. if audit sizes vary, use p for affected orders or u for errors per order.</p>
    <Check question="can you get 8 errors across exactly 3 failed orders?" pass={errors === 8 && failed === 3}
      hint="add errors to an order that already failed." why="p holds at 30% while u reaches 0.8 errors per order." />
  </>;
}

type PlotProps = {
  values: number[];
  limits: [number, number, number];
  goal?: number;
  onDrag?: (value: number) => void;
};

function Plot({ values, limits, goal, onDrag }: PlotProps) {
  const pct = goal === undefined;
  const [low, high] = pct ? [0, 20] : [6, 34];
  const x = (i: number) => (pct ? 10 : 20) + i * 24;
  const y = (v: number) => pct ? 140 - 114 * v / high : 166 - 140 * (v - low) / (high - low);
  const labels = limits.map((v, i) => pct
    ? ['Low', 'Base', 'High'][i] + ' ' + (+v.toFixed(1)) + '%'
    : ['LCL', 'CL', 'UCL'][i] + ' ' + v);
  const title = pct ? 'weekly failure rate' : `waits (min) · dashed goal ≤ ${goal}`;
  const last = values.length - 1;
  const outside = values[last] > limits[2] || values[last] < limits[0];
  const accent = 'var(--accent-jargon-hi)';
  const slide = 'motion-safe:transition-transform motion-safe:duration-[420ms]';
  function move(event: PointerEvent<SVGRectElement>) {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!matrix || !onDrag) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    onDrag(Math.max(low, Math.min(high, Math.round(low + (166 - point.y) * (high - low) / 140))));
  }
  return <svg viewBox={pct ? "0 -12 344 178" : "0 0 344 194"} className="mx-auto w-full max-w-xl tabular-nums" role="img" fill="currentColor" fontSize={15}
    aria-label={`${title}${pct ? ' (%)' : ''}. ${values.join(', ')}. ${labels.join(', ')}. last point ${outside ? 'outside' : 'inside'} the limits.`}>
    <text x={pct ? 0 : 9} y={pct ? 3 : 16}>{title}</text>
    {pct && <text x={343} y={3} textAnchor="end" fontWeight={700}>week 10 · {values[last]}%</text>}
    <rect x={pct ? 0 : 9} y={0} width={pct ? 237 : 242} height={1} fill={accent} opacity={0.13} className={slide}
      style={{ transform: `translateY(${y(limits[2])}px) scaleY(${y(limits[0]) - y(limits[2])})` }} />
    {limits.map((v, i) => <g key={i} className={slide} style={{ transform: `translateY(${y(v)}px)` }}>
      <path d={pct ? "M0 0 H237" : "M9 0 H251"} stroke={accent} opacity={i === 1 ? 0.6 : 1} strokeWidth={i === 1 ? 1 : 2} />
      <text x={pct ? 343 : 255} textAnchor={pct ? "end" : "start"} y={5} fontSize={14} fill={accent} fontWeight={600}>{labels[i]}</text>
    </g>)}
    {goal !== undefined && <path d={`M9 ${y(goal)} H251`} stroke="currentColor" strokeWidth={2} strokeDasharray="5 4" />}
    <polyline points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')} stroke="currentColor" strokeWidth={2} fill="none" />
    {values.map((v, i) => <g key={i}>
      {i === last && outside && <circle cx={x(i)} cy={y(v)} r={10} stroke="currentColor" fill="none" strokeWidth={1.5} />}
      <circle cx={x(i)} cy={y(v)} r={i === last ? 6 : 3.4} fill={i === last ? accent : 'currentColor'} />
      <text x={x(i)} y={pct ? 160 : 187} textAnchor="middle">{i + 1}</text>
    </g>)}
    {!pct && <text x={257} y={187}>visit</text>}
    {onDrag && <rect x={x(last) - 22} y={y(values[last]) - 22} width={44} height={44} fill="transparent"
      style={{ touchAction: 'none', cursor: 'ns-resize' }}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }} />}
  </svg>;
}

// Proportion chart for independent pass/fail orders, with a fixed baseline.
// The public sampler uses the same experiment but has its own unseen cases.
export function Limits({ guided = true }: { guided?: boolean }) {
  const [index, setIndex] = useState(0);
  const n = (index + 1) * 100;
  const margin = 3 * Math.sqrt(0.1 * 0.9 / n) * 100;
  const upper = 10 + margin;
  return <>
    <p>Usually 10% of orders fail. Is <b>17%</b> unusual?</p>
    <div className="limit-experiment grid min-w-0 gap-4">
      <figure>
        <Plot values={[8, 11, 7, 13, 9, 12, 10, 8, 12, 17]} limits={[10 - margin, 10, upper]} />
        <figcaption className="mt-1 text-sm text-text-secondary">
          Each dot is one week. Shading marks the usual range.
        </figcaption>
      </figure>
      <Choices label="Orders checked each week" options={['100', '200', '300', '400', '500']} value={index} onChange={setIndex} />
      <div aria-live="polite" aria-atomic="true" className="space-y-1 border-l-2 border-accent-jargon-hi pl-3">
        <p className="font-semibold">{17 * (index + 1)} of {n} failed · {17 > upper ? 'Above the band' : 'Inside the band'}</p>
        <p>{17 > upper
          ? '17% exceeds ' + upper.toFixed(1) + '%. Check what changed.'
          : '17% is below 19%. Try 400 orders.'}</p>
      </div>
    </div>
    <p>With four times as many orders, each limit moves halfway toward the baseline.</p>
    <p>Check any point beyond a limit, even an improvement. Set your target separately.</p>
    <details className="text-sm text-text-secondary">
      <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">How to calculate the limits</summary>
      <div className="space-y-3 pb-2">
        <p>This chart tracks a proportion, so it’s called a p chart. The centerline (CL) is the baseline rate. A team chooses its goal separately.</p>
        <p>For this exercise, investigate any point strictly beyond either edge, even an unusually good result. A point right on a line hasn’t crossed it. The chart can flag a change without telling you its cause.</p>
        <p>Larger samples vary less by chance. Each order passes or fails independently with the same underlying chance of failure. The standard error estimates the usual spread of the rate. Here it is √(0.10 × 0.90 ÷ {n}).</p>
        <p>Add three standard errors for the upper control limit (UCL). Subtract three for the lower control limit (LCL). Keep the result between 0% and 100%.</p>
        <p>At {n} orders, the limits are 10% ± {margin.toFixed(1)} percentage points, or {(10 - margin).toFixed(1)}% to {upper.toFixed(1)}%.</p>
      </div>
    </details>
    {guided && <Check question="Find the smallest listed audit that puts 17% above the upper limit." pass={n === 200}
      hint={n === 100 ? 'Check where the last dot falls if you audit more orders.' : 'Could a smaller audit also produce a signal?'}
      why="The upper limit falls from 19% at 100 orders to 16.4% at 200. The failure rate stays at 17%." />}
  </>;
}

export function Signals() {
  const [wait, setWait] = useState(22);
  const [goal, setGoal] = useState(12);
  const visits = [18, 21, 19, 20, 23, 18, 22, 21, 19, wait];
  return <>
    <p>the district call is in three minutes. drag the last wait or use the sliders. which line moves when you change the service goal?</p>
    <Plot values={visits} limits={[14, 20, 26]} goal={goal} onDrag={setWait} />
    <Range label="last wait" value={wait} min={6} max={34} display={wait + ' min'} onChange={setWait} />
    <Range label="service goal" value={goal} min={7} max={25} display={goal + ' min'} onChange={setGoal} />
    <p aria-live="polite"><b>{visits.filter(v => v <= goal).length} of 10 met the goal.</b> the last wait {wait <= goal ? 'met' : 'missed'} it.
      {' '}{wait > 26 ? 'unusually slow. verify the timestamp and check for downtime.'
        : wait < 14 ? 'unusually fast. check for a useful change or a skipped step.'
        : 'inside the limits. if the process consistently misses the goal, change the workflow.'}</p>
    <p className="text-sm text-text-secondary">the earlier baseline sets the centerline (CL) at 20 minutes and the lower and upper control limits (LCL and UCL) at 14 and 26. here we check only for a point strictly outside the limits.</p>
    <Check question="can a wait be unusually fast and still miss the goal?" pass={wait < 14 && wait > goal}
      hint="take the last wait below 14, then set an even shorter goal." why="the limits describe process variation. the team sets its own target." />
  </>;
}
