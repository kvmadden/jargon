import { useState } from 'react';
import { RunChart } from './run-chart';
import type { Evidence } from './types';

type Timeline = Extract<Evidence, { kind: 'timeline' }>;

export function coverageRows({ fills, days }: Timeline, carry: boolean) {
  let last = 0;
  return fills.map(([day, supply]) => {
    const start = carry ? Math.max(day, last + 1) : day;
    const end = Math.min(start + supply - 1, days);
    last = end;
    return { day, supply, start, end };
  });
}

function FillHistory({ data }: { data: Timeline }) {
  const [carry, setCarry] = useState(false);
  const rows = coverageRows(data, carry);
  return <div className="space-y-3">
    <div className="flex rounded-lg border border-border-default p-1" role="group" aria-label="view refill timing">
      {['as filled', 'carry overlap forward'].map((label, i) =>
        <button key={label} type="button" onClick={() => setCarry(!!i)} aria-pressed={carry === !!i}
          className="min-h-[44px] flex-1 rounded-md px-2 text-sm font-semibold aria-pressed:bg-accent-jargon-lo">{label}</button>)}
    </div>
    <div className="space-y-3" aria-live="polite">
      {rows.map(({ day, supply, start, end }, i) =>
        <div key={day}>
          <div className="mb-1 flex flex-wrap justify-between gap-1 text-sm">
            <span>filled day {day} · {supply} days</span><strong>days {start}–{end}</strong>
          </div>
          <div className="h-4 overflow-hidden rounded-sm bg-bg-base">
            <div className={i % 2 ? 'h-full bg-accent-vantage' : 'h-full bg-accent-jargon-hi'}
              style={{ marginLeft: (start - 1) / data.days * 100 + '%', width: Math.max(0, end - start + 1) / data.days * 100 + '%' }} />
          </div>
        </div>)}
      <div className="flex justify-between text-sm text-text-secondary"><span>day 1</span><span>day {data.days}</span></div>
      <p className="text-sm">{carry ? 'Each bar starts when the previous supply runs out or the next fill arrives, whichever is later. Blank days between bars are gaps.' : 'Look for days shared by the two bars. What happens to that supply?'}</p>
    </div>
  </div>;
}

function ControlChart({ data }: { data: Extract<Evidence, { kind: 'control' }> }) {
  const x = (i: number) => 48 + i * 258 / Math.max(data.values.length - 1, 1);
  const y = (n: number) => 162 - n / data.max * 140;
  return <svg viewBox="0 0 340 194" role="img" className="mx-auto w-full max-w-lg"
    aria-label={data.values.map(([day, n]) => day + ' ' + n + ' minutes').join(', ') + '. Lower, center and upper lines at ' + data.lines.join(', ')}>
    {data.lines.map((n, i) => <g key={n}>
      <text x="29" y={y(n) + 5} textAnchor="end" fill="currentColor" fontSize={15}>{n}</text>
      <line x1={38} x2={325} y1={y(n)} y2={y(n)} stroke="currentColor" opacity=".65" strokeDasharray={i === 1 ? undefined : '5 4'} />
    </g>)}
    <polyline points={data.values.map(([, n], i) => x(i) + ',' + y(n)).join(' ')} fill="none" stroke="var(--accent-jargon-hi)" strokeWidth="3" />
    {data.values.map(([day, n], i) => <g key={day}>
      <circle cx={x(i)} cy={y(n)} r={5} fill="var(--accent-jargon-hi)" />
      <text x={x(i)} y={y(n) - 11} textAnchor="middle" fill="currentColor" fontSize={15}>{n}</text>
      <text x={x(i)} y={184} textAnchor="middle" fill="currentColor" fontSize={15}>{day}</text>
    </g>)}
  </svg>;
}

// Risk ratios are multiplicative. Reciprocal effects should sit the same
// distance from the null. Keep the numeric intervals readable on small screens.
function Forest({ data }: { data: Extract<Evidence, { kind: 'forest' }> }) {
  const edge = Math.max(...data.rows.flatMap(([, , lo, hi]) =>
    [data.reference / lo, hi / data.reference]), 1.01);
  const x = (n: number) => 150 + Math.log(n / data.reference) / Math.log(edge) * 136;
  return <div className="space-y-3 text-sm">
    <div className="text-center text-text-secondary">dashed line · equal risk ({data.reference})</div>
    {data.rows.map(([name, estimate, lo, hi]) => <div key={name}>
      <p className="flex flex-wrap items-baseline justify-between gap-1 tabular-nums">
        <strong>{name}</strong>
        <span>{estimate.toFixed(2)} <span className="text-text-secondary">({lo.toFixed(2)}–{hi.toFixed(2)})</span></span>
      </p>
      <svg viewBox="0 0 300 36" className="w-full" aria-hidden="true">
        <path d="M0 18 H300" stroke="currentColor" opacity=".18" />
        <path d="M150 0 V36" stroke="currentColor" strokeDasharray="4 3" />
        <line x1={x(lo)} x2={x(hi)} y1={18} y2={18} stroke="var(--accent-jargon-hi)" strokeWidth={3} />
        {[lo, hi].map(n => <line key={n} x1={x(n)} x2={x(n)} y1={12} y2={24} stroke="var(--accent-jargon-hi)" strokeWidth={2} />)}
        <circle cx={x(estimate)} cy={18} r={6} fill="currentColor" />
      </svg>
    </div>)}
    <div className="flex justify-between gap-2 text-text-secondary"><span>← lower risk</span><span>higher risk →</span></div>
    <p className="text-text-secondary">Log scale. Each dot shows a risk ratio. The bar shows its 95% confidence interval.</p>
  </div>;
}

export function Exhibit({ data }: { data: Evidence }) {
  return <figure className="min-w-0 rounded-xl border border-border-default bg-surface-card p-4 text-text-primary sm:p-6">
    <figcaption className="mb-4 text-sm font-semibold leading-relaxed">{data.caption}</figcaption>
    {data.kind === 'run' && <RunChart data={data} />}
    {data.kind === 'control' && <ControlChart data={data} />}
    {data.kind === 'forest' && <Forest data={data} />}
    {data.kind === 'timeline' && <FillHistory data={data} />}
    {data.kind === 'table' && <table className="w-full table-fixed border-collapse text-left text-sm tabular-nums [overflow-wrap:anywhere]">
      <thead><tr>{data.headers.map((h, i) => <th key={i} scope="col" className="pb-2 pr-2 align-bottom font-medium text-text-secondary">{h}</th>)}</tr></thead>
      <tbody>{data.rows.map((row, i) => <tr key={i} className="border-t border-border-default">
        {row.map((v, j) => j ? <td key={j} className="py-2 pr-2 align-top">{v}</td>
          : <th key={j} scope="row" className="py-2 pr-2 align-top font-semibold">{v}</th>)}
      </tr>)}</tbody>
    </table>}
    {data.kind === 'bars' && <ul className="space-y-3">{data.values.map(([name, n], i) =>
      <li key={i}><div className="mb-1 flex items-end justify-between gap-2 text-sm"><span>{name}</span><strong className="tabular-nums">{n} {data.unit}</strong></div>
        <div className="h-3 overflow-hidden rounded-sm bg-bg-base"><div className="h-full bg-accent-jargon-hi" style={{ width: (100 * n / data.max) + '%' }} /></div>
      </li>)}</ul>}
    {data.kind === 'flow' && <ol>{data.steps.map((s, i) =>
      <li key={i} className="relative flex min-h-[44px] items-start gap-3 pb-3 last:pb-0">
        {i !== data.steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-4 top-6 border-l border-accent-jargon-hi" />}
        <span aria-hidden="true" className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-accent-jargon-hi bg-bg-base font-mono text-sm">{i + 1}</span>
        <span className="pt-1 text-body">{s}</span>
      </li>)}</ol>}
  </figure>;
}

export function ScreenModel() {
  const [rate, setRate] = useState(20);
  const caught = rate * 8;
  const missed = rate * 2;
  const falseAlarms = 100 - rate;
  const clean = falseAlarms * 9;
  return <section className="space-y-3 rounded-lg bg-bg-base p-4">
    <h3 className="text-lg font-semibold">what if errors were rarer?</h3>
    <p>Predict which result you would trust more at 5% prevalence. Then move the slider. Sensitivity stays at 80% and specificity at 90%.</p>
    <label className="block">
      <span>claims with errors · {rate}%</span>
      <input type="range" min="1" max="50" value={rate} onChange={e => setRate(Number(e.target.value))}
        className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label>
    <Exhibit data={{ kind: 'table', caption: '1,000 claims · simulated audit',
      headers: ['Screen', 'Error', 'Clean'], rows: [['Flagged', String(caught), String(falseAlarms)], ['Passed', String(missed), String(clean)]] }} />
    <output className="block space-y-2 text-sm tabular-nums" aria-live="polite">
      <span className="block">Of {caught + falseAlarms} flags, {caught} are errors. <strong>PPV {(100 * caught / (caught + falseAlarms)).toFixed(1)}%</strong></span>
      <span className="block">Of {clean + missed} passes, {clean} are clean. <strong>NPV {(100 * clean / (clean + missed)).toFixed(1)}%</strong></span>
    </output>
  </section>;
}

// Released after the learner has calculated the pilot results independently.
export function ReturnModel() {
  const [extra, setExtra] = useState(20);
  const cost = 600 + 2 * 200;
  const value = extra * 60;
  const roi = Math.round(100 * (value - cost) / cost);
  return <section className="space-y-3 rounded-lg bg-bg-base p-4">
    <h3 className="text-lg font-semibold">what if fewer pickups came from the calls?</h3>
    <label className="block">
      <span className="text-body">pickups attributed to the pilot · {extra} of 20</span>
      <input type="range" min="0" max="20" value={extra} onChange={e => setExtra(Number(e.target.value))}
        className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label>
    <Exhibit data={{ kind: 'bars', caption: 'Modeled benefit at $60 per extra pickup', unit: 'USD', max: 1200,
      values: [['Benefit', value], ['Cost', cost]] }} />
    <output className="block text-lg font-semibold tabular-nums" aria-live="polite">
      {roi}% ROI · ${Math.abs(value - cost)} {value >= cost ? 'above' : 'below'} cost
    </output>
  </section>;
}
