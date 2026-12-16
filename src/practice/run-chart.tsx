import { useState } from 'react';
import { managedCareCases } from './managed-care';
import type { Evidence } from './types';

export function RunChart({ data }: { data: Extract<Evidence, { kind: 'run' }> }) {
  const { values, median, baselineCount } = data;
  const low = Math.min(median, ...values.map(([, n]) => n)) - 1;
  const high = Math.max(median, ...values.map(([, n]) => n)) + 1;
  const x = (i: number) => 43 + 272 * i / Math.max(values.length - 1, 1);
  const y = (n: number) => 150 - 120 * (n - low) / (high - low);
  const change = x(baselineCount - 0.5);
  const labels = values.map(([week, n]) => 'week ' + week + ' · ' + n + '%');
  return <>
    <svg viewBox="0 0 332 184" role="img" className="mx-auto w-full max-w-xl"
      aria-label={'Run chart. Baseline median ' + median + '%. Handoff changed after week ' + baselineCount + '. ' + labels.join(', ')}>
      <rect x={change} width={324 - change} y={25} height={130} fill="var(--accent-jargon-hi)" opacity=".12" />
      <g fill="currentColor" fontSize={13}>
        <text x={43} y={17}>baseline</text><text x={change + 3} y={17}>pilot</text>
        {[high, median, low].map(n => <g key={n}>
          <text x={35} y={y(n) + 4} textAnchor="end">{n}%</text>
          <path d={'M40 ' + y(n) + ' H324'} stroke="currentColor" opacity={n === median ? .8 : .2}
            strokeDasharray={n === median ? '4 3' : undefined} />
        </g>)}
      </g>
      <polyline points={values.map(([, n], i) => x(i) + ',' + y(n)).join(' ')} fill="none" stroke="var(--accent-jargon-hi)" strokeWidth={2.4} />
      {values.map(([week, n], i) => <g key={week}>
        <circle cx={x(i)} cy={y(n)} r={n === median ? 4 : 2.7}
          stroke="currentColor" strokeWidth={1.5} fill={n === median ? 'var(--bg-base)' : 'currentColor'}><title>{labels[i]}</title></circle>
        {(i === 0 || i === values.length - 1 || (i + 1) % 4 === 0) &&
          <text x={x(i)} y={173} fontSize={12} textAnchor="middle" fill="currentColor">w{week}</text>}
      </g>)}
    </svg>
    <p className="text-sm text-text-secondary">Dashed line · baseline median {median}%. The pilot begins after week {baselineCount}.</p>
    <details className="mt-1 text-sm">
      <summary className="cursor-pointer py-3">weekly values</summary>
      <ul className="grid grid-cols-2 gap-1 tabular-nums sm:grid-cols-3">{labels.map(label => <li key={label}>{label}</li>)}</ul>
    </details>
  </>;
}

// Reuse the actual series. The learner can change a single observation after
// completing the case, without changing the exhibit in a later review.
export function ShiftModel() {
  const [point, setPoint] = useState(50);
  const series = managedCareCases.find(c => c.id === 'mc-variation')?.evidence;
  if (series?.kind !== 'run') return null;
  const values = series.values.map(([week, n]): [string, number] => [week, week === '16' ? point : n]);
  let above = 0;
  const first = values.slice(series.baselineCount).find(([, n]) => {
    if (n > series.median) above++;
    if (n < series.median) above = 0;
    return above === 6;
  });
  return <section className="space-y-2 rounded-lg bg-bg-base p-4">
    <h3 className="font-semibold">what if week 16 changed?</h3>
    <label className="block">
      pickup in week 16 · {point}%
      <input className="block min-h-[44px] w-full accent-accent-jargon-hi" type="range" min={47} max={57}
        value={point} onChange={event => setPoint(Number(event.target.value))} />
    </label>
    <RunChart data={{ ...series, values }} />
    <output className="block font-semibold text-sm" aria-live="polite">
      {first ? 'First upward shift in week ' + first[0] + '.' : 'No upward shift by week 19.'}
      {' '}{point === series.median ? 'A tie keeps the earlier count.' :
        point > series.median ? 'Week 16 counts toward the six.' : 'Week 16 breaks the sequence.'}
    </output>
  </section>;
}
