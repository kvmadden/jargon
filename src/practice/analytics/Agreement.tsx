import { useState } from 'react';
import { Check, Range } from './shared';

const accent = 'var(--accent-jargon-hi)';
const move = 'motion-safe:transition-transform motion-safe:duration-300';

export function Agreement() {
  const [flags, setFlags] = useState(50);
  // 100 calls, with five disagreements in each direction. Keep each reviewer's
  // positive total in [5, 50], so the expected agreement is always below 100%.
  const yes = flags - 5;
  const no = 95 - flags;
  const expected = (flags ** 2 + (100 - flags) ** 2) / 100;
  const kappa = (90 - expected) / (100 - expected);
  const chance = Number(expected.toFixed(1));
  return <>
    <p>two auditors flag calls with a missing greeting. they agree on 90 of 100 calls. impressive? make flags rarer while keeping the ten disagreements.</p>
    <Range label="calls flagged by each reviewer" min={5} max={50} step={5} value={flags} onChange={setFlags} display={flags + ' of 100'} />
    <figure className="rounded-xl bg-bg-base p-2">
      <svg className="mx-auto w-full max-w-sm tabular-nums" viewBox="0 0 300 221" fontSize="15" role="img" fill="currentColor"
        aria-label={'Both flag ' + yes + '. Only A flags 5. Only B flags 5. Both clear ' + no +
          '. Observed agreement 90 percent, expected agreement ' + chance + ' percent.'}>
        {['B flags', 'B clears'].map((s, i) => <text key={s} textAnchor="middle" x={130 + i * 110} y="18">{s}</text>)}
        {['A flags', 'A clears'].map((s, i) => <text key={s} x="2" y={52 + i * 46}>{s}</text>)}
        {[yes, 5, 5, no].map((n, i) => {
          const match = i === 0 || i === 3;
          return <g key={i} transform={`translate(${78 + i % 2 * 110} ${28 + Math.floor(i / 2) * 46})`}>
            <rect width="104" height="40" rx="6" fill={match ? accent : 'currentColor'} opacity={match ? '.16' : '.05'} />
            <text x="52" y="24" textAnchor="middle" fontWeight={match ? 700 : 400}>{n}</text>
            <rect x="2" y="34" width="100" height="4" fill={match ? accent : 'currentColor'}
              className={move} style={{ transformOrigin: '2px 0', transform: 'scaleX(' + n / 100 + ')' }} />
          </g>;
        })}
        <text x="3" y="138" fontWeight="bold">observed</text>
        <text x="297" y="138" textAnchor="end">{yes} + {no} = 90%</text>
        <text x="3" y="188">expected by chance</text>
        <text x="297" y="188" textAnchor="end">{chance}%</text>
        {[90, expected].map((pct, i) => <g key={i} transform={'translate(4 ' + (147 + 50 * i) + ')'}>
          <rect width="292" height="12" fill="currentColor" opacity=".12" rx="3" />
          <rect width="292" height="12" fill={i ? 'currentColor' : accent} rx="3"
            className={move} style={{ transform: 'scaleX(' + pct / 100 + ')' }} />
        </g>)}
        <path d="M266.8 143V213" stroke="currentColor" strokeDasharray="3 3" />
      </svg>
      <figcaption className="px-2 text-sm text-text-secondary">the two diagonal counts are agreements. the dashed line marks 90%.</figcaption>
    </figure>
    <p aria-live="polite"><strong>Cohen’s κ = {kappa.toFixed(2)}.</strong> {yes === 0
      ? 'neither auditor flagged a single call the other flagged. the 90 matches all came from clearing calls.'
      : 'even independent reviewers would match ' + chance + '% of the time on average at these flag rates.'}
      {' '}kappa measures agreement beyond chance. accuracy needs a trusted reference.</p>
    <details className="text-sm"><summary>show the math</summary>
      <p>multiply the two flag rates, then add the product of the two clear rates.</p>
      <p>{flags}% × {flags}% + {100 - flags}% × {100 - flags}% = {chance}% expected.</p>
      <p>κ = (observed − expected) ÷ (100% − expected) = (90 − {chance}) ÷ (100 − {chance}) = {kappa.toFixed(2)}.</p>
    </details>
    <Check question="what’s the highest flag count on this slider that puts kappa below 0.50?"
      pass={flags === 10} hint={flags === 5 ? 'go up one step. is it still below 0.50?' : 'make the clear calls more common and watch the lower bar.'}
      why="at 10 flags each, 82% agreement is expected. the auditors gained 8 of the 18 possible extra points, giving κ = 0.44. at 15 flags each, κ rises to 0.61." />
  </>;
}
