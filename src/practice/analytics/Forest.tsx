import { useState } from 'react';
import { Check, Choices } from './shared';

const trials = [
  { name: 'pilot', n: 100, newLate: 15, usualLate: 20 },
  { name: 'network', n: 1000, newLate: 150, usualLate: 200 },
  { name: 'home', n: 5000, newLate: 150, usualLate: 200 },
];

// Independent arms of equal size. Approximate 95% Wald intervals on the
// percentage-point and log risk ratio scales, respectively.
function estimate({ newLate, usualLate, n }: typeof trials[number], absolute: boolean) {
  const p = newLate / n;
  const q = usualLate / n;
  if (absolute) {
    const point = 100 * (p - q);
    const margin = 196 * Math.sqrt((p * (1 - p) + q * (1 - q)) / n);
    return { point, low: point - margin, high: point + margin };
  }
  const point = p / q;
  const margin = 1.96 * Math.sqrt(1 / newLate + 1 / usualLate - 2 / n);
  return { point, low: point * Math.exp(-margin), high: point * Math.exp(margin) };
}

const accent = 'var(--accent-jargon-hi)';
const motion = 'motion-safe:transition-transform motion-safe:duration-300';

export function Forest() {
  const [scale, setScale] = useState(0);
  const [focus, setFocus] = useState(0);
  const absolute = scale === 1;
  const nullValue = absolute ? 0 : 1;
  const ticks = absolute ? [-16, -8, 0, 8] : [0.4, 0.5, 1, 2];
  const x = (v: number) => absolute ? 78 + (v + 16) * 9 : 78 + 108 * Math.log2(v / 0.5) + 30;
  const fmt = (v: number) => v.toFixed(absolute ? 1 : 2).replace('-', '−');
  const rows = trials.map(t => estimate(t, absolute));
  const { newLate, usualLate, n, name } = trials[focus];
  const { low, high, point } = rows[focus];
  const units = absolute ? 'percentage points' : 'risk ratio';
  return <>
    <p>“25% fewer late deliveries!” three trials of a dispatch change can use that headline. would each save the same number of delays per 100 deliveries?</p>
    <Choices label="measure the change" options={['risk ratio', 'risk difference']} value={scale} onChange={setScale} />
    <figure className="rounded-xl bg-bg-base p-2">
      <svg viewBox="0 0 340 190" className="mx-auto w-full max-w-md tabular-nums" role="img" fill="currentColor" fontSize="16"
        aria-label={units + '. ' + rows.map(({ point: p, low: l, high: h }, i) =>
          trials[i].name + ' ' + fmt(p) + ', 95% interval ' + fmt(l) + ' to ' + fmt(h)).join('. ')}>
        <text x="3" y="18" fontWeight="bold">{absolute ? 'per 100' : 'ratio'}</text>
        <g className={motion} style={{ transform: 'translateX(' + x(nullValue) + 'px)' }}>
          <text y="18" textAnchor="middle">equal risk · {nullValue}</text>
          <path d="M0 26V155" stroke="currentColor" strokeDasharray="4 4" />
        </g>
        <rect x="0" y="32" width="338" height="36" rx="6" fill={accent} opacity=".14"
          className={motion} style={{ transform: 'translateY(' + focus * 42 + 'px)' }} />
        {rows.map((row, i) => {
          const left = x(row.low);
          const right = x(row.high);
          const color = i === focus ? accent : 'currentColor';
          return <g key={trials[i].name} transform={'translate(0 ' + (50 + i * 42) + ')'}>
            <text x="3" y="5" fontWeight={i === focus ? 700 : 400}>{trials[i].name}</text>
            <rect y="-1.5" width="1" height="3" fill={color} className={motion}
              style={{ transform: 'translateX(' + left + 'px) scaleX(' + (right - left) + ')' }} />
            {[left, right].map((end, j) => <path key={j} d="M0 -7V7" stroke={color} strokeWidth="2"
              className={motion} style={{ transform: 'translateX(' + end + 'px)' }} />)}
            <circle r="6" fill={color} className={motion} style={{ transform: 'translateX(' + x(row.point) + 'px)' }} />
          </g>;
        })}
        <path d="M70 156H323" stroke="currentColor" opacity=".5" />
        {ticks.map(v => <text key={v} x={x(v)} y="177" textAnchor="middle">{v}</text>)}
      </svg>
      <figcaption className="px-2 text-sm text-text-secondary">dot = estimate · line = 95% confidence interval. left of the dashed line favors the change.</figcaption>
    </figure>
    <Choices label="inspect a trial" options={trials.map(t => t.name)} value={focus} onChange={setFocus} />
    <p aria-live="polite" className="tabular-nums"><strong>{name} · {newLate} vs {usualLate} late</strong> with {n.toLocaleString('en-US')} deliveries per group.
      {' '}{fmt(point)} {units} (95% CI {fmt(low)} to {fmt(high)}). {high >= nullValue
        ? 'even an increase in delays is plausible.'
        : 'the whole interval favors fewer delays.'}</p>
    <details className="text-sm"><summary>why does the line move?</summary>
      <p>divide equal risks and you get 1. subtract them and you get 0. the ratio axis uses a log scale so halving and doubling sit equally far from 1. these approximate intervals assume independent groups.</p>
    </details>
    <Check question="use the absolute scale. which trial’s whole interval supports at least one fewer delay per 100?"
      pass={absolute && high <= -1} hint={absolute ? 'the right end must be at −1 or farther left.' : 'subtract the usual late rate from the new late rate.'}
      why="the network interval runs from −8.3 to −1.7 per 100. the home trial has the same relative reduction, but its smaller baseline risk leaves less room for absolute improvement." />
  </>;
}
