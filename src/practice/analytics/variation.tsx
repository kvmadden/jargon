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
  reference?: [number, number];
  goal?: number;
  onDrag?: (value: number) => void;
};

function Plot({ values, limits, goal, onDrag, reference }: PlotProps) {
  const pct = goal === undefined;
  const [low, high] = pct ? [0, 20] : [6, 34];
  const x = (i: number) => 20 + i * 24;
  const y = (v: number) => 166 - 140 * (v - low) / (high - low);
  const labels = limits.map((v, i) => ['LCL', 'CL', 'UCL'][i] + ' ' + (pct ? v.toFixed(1) + '%' : v));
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
  return <svg viewBox="0 0 344 194" className="mx-auto w-full max-w-xl tabular-nums" role="img" fill="currentColor" fontSize={15}
    aria-label={`${title}${pct ? ' (%)' : ''}. ${values.join(', ')}. ${labels.join(', ')}. last point ${outside ? 'outside' : 'inside'} the limits.`}>
    <text x={9} y={16}>{title}</text>
    {pct && <text x={337} y={16} textAnchor="end" fontWeight={700}>week 10 · {values[last]}%</text>}
    {reference?.map(v => <path key={v} d={`M9 ${y(v)} H251`} stroke="currentColor" strokeDasharray="4 5" opacity=".55" />)}
    <rect x={9} y={0} width={242} height={1} fill={accent} opacity={0.13} className={slide}
      style={{ transform: `translateY(${y(limits[2])}px) scaleY(${y(limits[0]) - y(limits[2])})` }} />
    {limits.map((v, i) => <g key={i} className={slide} style={{ transform: `translateY(${y(v)}px)` }}>
      <path d="M9 0 H251" stroke={accent} opacity={i === 1 ? 0.6 : 1} strokeWidth={i === 1 ? 1 : 2} />
      <text x={255} y={5} fontSize={14} fill={accent} fontWeight={600}>{labels[i]}</text>
    </g>)}
    {goal !== undefined && <path d={`M9 ${y(goal)} H251`} stroke="currentColor" strokeWidth={2} strokeDasharray="5 4" />}
    <polyline points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')} stroke="currentColor" strokeWidth={2} fill="none" />
    {values.map((v, i) => <g key={i}>
      {i === last && outside && <circle cx={x(i)} cy={y(v)} r={10} stroke="currentColor" fill="none" strokeWidth={1.5} />}
      <circle cx={x(i)} cy={y(v)} r={i === last ? 6 : 3.4} fill={i === last ? accent : 'currentColor'} />
      <text x={x(i)} y={187} textAnchor="middle">{i + 1}</text>
    </g>)}
    <text x={257} y={187}>{pct ? 'week' : 'visit'}</text>
    {onDrag && <rect x={x(last) - 22} y={y(values[last]) - 22} width={44} height={44} fill="transparent"
      style={{ touchAction: 'none', cursor: 'ns-resize' }}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }} />}
  </svg>;
}

export function Limits() {
  const [index, setIndex] = useState(0);
  const n = (index + 1) * 100;
  const margin = 3 * Math.sqrt(0.1 * 0.9 / n) * 100;
  const upper = 10 + margin;
  return <>
    <p>the baseline failure rate is 10%. predict what happens to the shaded band when the audit doubles. the weekly percentages stay fixed.</p>
    <figure>
      <Plot values={[8, 11, 7, 13, 9, 12, 10, 8, 12, 17]} limits={[10 - margin, 10, upper]} reference={index ? [1, 19] : undefined} />
      <figcaption className="text-sm text-text-secondary">
        {index ? 'dashes mark the original limits at 100 orders.' : 'the band spans 1% to 19% at 100 orders.'}
      </figcaption>
    </figure>
    <Choices label="orders audited per week" options={['100', '200', '300', '400', '500']} value={index} onChange={setIndex} />
    <p aria-live="polite"><b>{17 * (index + 1)} of {n} failed.</b> 17% is {Math.abs(17 - upper).toFixed(1)} percentage points {17 > upper ? 'above' : 'below'} the upper limit.
      {' '}{17 > upper ? 'a special cause is possible. verify the records and investigate what changed that week.' : 'common cause variation could explain this point.'}</p>
    <details className="text-sm text-text-secondary">
      <summary className="cursor-pointer">where do the limits come from?</summary>
      <p>CL is the baseline centerline. add three standard errors for the upper control limit (UCL) or subtract them for the lower limit (LCL).</p>
      <p>0.10 ± 3 × √(0.10 × 0.90 ÷ {n}) gives {(10 - margin).toFixed(1)}% to {upper.toFixed(1)}%. this model assumes independent orders with the same underlying failure probability.</p>
    </details>
    <Check question="find the smallest listed audit that puts 17% above the UCL." pass={n === 200}
      hint="try the next smaller audit whenever you see a signal." why="larger audits narrow the band. the UCL falls from 19.0% at 100 to 16.4% at 200." />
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
