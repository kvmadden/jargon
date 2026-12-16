import { useState } from 'react';
import { Check, Choices } from './shared';

const groups = [
  { label: 'on time', count: 18 },
  { label: 'closed late', count: 2 },
  { label: 'still overdue', count: 5 },
  { label: 'not due yet', count: 5 },
];
const accent = 'var(--accent-jargon-hi)';

export function Timeliness() {
  const [scope, setScope] = useState(0);
  const [decision, setDecision] = useState(0);
  const included = scope + 2;
  const count = groups.slice(0, included).reduce((sum, row) => sum + row.count, 0);
  const rate = 100 * groups[0].count / count;
  const valid = scope === 1;
  return <>
    <p>“we hit 90%. can we close the finding?” the pharmacy changed its callback queue.
      the audit counts calls due by Friday’s cutoff. last time, 21 of 25 were on time.</p>
    <Choices label="which calls go in the denominator?" options={['closed only', 'due by cutoff', 'all received']}
      value={scope} onChange={setScope} />
    <figure className="rounded-xl bg-bg-base p-2">
      <svg viewBox="0 0 252 200" className="mx-auto block w-full max-w-sm" role="img" fill="currentColor"
        aria-label={groups.map(({ count, label }, i) => count + ' ' + label + (i < included ? ' counted' : ' excluded')).join('. ') +
          '. selected rate ' + rate + ' percent. prior audit 84 percent. target 90 percent.'}>
        {groups.map(({ count, label }, i) => {
          const active = i < included;
          return <g key={label} transform={`translate(0 ${18 + 26 * i})`}>
            <text x="4" y="4" fontSize="13">{label}</text>
            <text x="101" y="4" fontSize="13" textAnchor="end" fontWeight="bold">{count}</text>
            <g className="motion-safe:transition-all motion-safe:duration-300"
              style={{ opacity: active ? 1 : 0.3, transform: active ? 'translateX(0)' : 'translateX(12px)' }}>
              {Array.from({ length: count }, (_, j) => <rect key={j} x={109 + j * 7.7} y={-6} width="5" height="12" rx="2"
                fill={i === 0 ? accent : active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={active ? 0 : 1.4} />)}
            </g>
            {!active && <text x="246" y="4" textAnchor="end" fontSize="12">excluded</text>}
          </g>;
        })}
        <path d="M4 113H248" stroke="currentColor" opacity=".22" />
        <text x="4" y="137" fontSize="13">prior audit · 84%</text>
        <rect x="4" y="145" width="244" height="14" rx="3" fill="currentColor" opacity=".12" />
        <rect x="4" y="145" width="244" height="14" rx="3" fill={accent}
          className="motion-safe:transition-transform motion-safe:duration-300"
          style={{ transform: 'scaleX(' + rate / 100 + ')', transformOrigin: '4px 0' }} />
        <path d="M208.96 132V163 M208.96 132H120" stroke="currentColor" fill="none" />
        <path d="M223.6 142V176" stroke="currentColor" strokeDasharray="3 2" />
        <text x="248" y="191" textAnchor="end" fontSize="13">goal · 90%</text>
        <text x="4" y="187" fontSize="17" fontWeight="bold">{groups[0].count} / {count} = {rate}%</text>
      </svg>
      <figcaption className="px-2 text-sm text-text-secondary">each mark is one call. purple marks met the deadline. the last two rows are still open.</figcaption>
    </figure>
    <p aria-live="polite"><strong>{rate}% on time.</strong> {[
      'five overdue calls disappear when you count only completed work.',
      'the rate fell 12 percentage points. all five overdue calls have already missed their deadline.',
      'five callers still have time left. counting them now treats a future deadline as a miss.',
    ][scope]}</p>
    <Choices label="what should the audit lead do?" options={['close the finding', 'keep open and recheck']}
      value={decision} onChange={setDecision} />
    <Check question="which report and decision can you defend at the audit meeting?" pass={valid && decision === 1}
      hint={valid ? 'compare this rate with the goal before signing off.' : 'whose deadline has actually passed, even if the call is still open?'}
      why="18 timely calls plus 2 late and 5 overdue give 25 due. assign an owner to address overdue calls and verify the fix in the next audit using the same rule." />
  </>;
}
