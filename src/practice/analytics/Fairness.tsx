import { useState } from 'react';
import { Check, Choices } from './shared';

// https://psnet.ahrq.gov/glossary/just-culture
// https://psnet.ahrq.gov/perspective/conversation-withdavid-marx-jd
const ink = 'var(--accent-jargon-hi)';
const records = [
  {
    finding: 'unknown',
    evidence: 'the log shows the destination. it says nothing about what the scheduler saw or intended.',
    response: 'reconstruct the work with the scheduler before classifying the behavior.',
  },
  {
    finding: 'human error',
    evidence: 'the scheduler aimed for “urgent” and tapped the next row by mistake. the labels look almost identical.',
    response: 'support the scheduler and make the two destinations easier to distinguish.',
  },
  {
    finding: 'reckless',
    evidence: 'the scheduler understood the serious risk of a delay and deliberately skipped an available check just to clock out sooner.',
    response: 'conscious disregard of substantial, unjustifiable risk warrants a fair accountability review. still examine the system.',
  },
  {
    finding: 'at-risk',
    evidence: 'everyone skips verification to hit a speed target. the scheduler assumed the software caught every routing error.',
    response: 'coach on the underestimated risk and remove the incentive to skip verification.',
  },
];

export function Fairness() {
  const [outcome, setOutcome] = useState(0);
  const [account, setAccount] = useState(0);
  const record = records[account];
  const result = outcome ? 'caught in time' : 'visit delayed';
  return <>
    <p>an urgent referral landed in the routine queue. follow-up is now secure. would a different outcome change your judgment of the scheduler?</p>
    <Choices label="what happened to the patient?" options={['visit delayed', 'caught in time']} value={outcome} onChange={setOutcome} />
    <Choices label="compare versions of the same event" options={['log only', 'account A', 'account B', 'account C']}
      value={account} onChange={setAccount} />
    <p className="border-l-2 border-accent-jargon-hi px-3" aria-live="polite">{record.evidence}</p>
    <svg viewBox="0 0 288 184" className="mx-auto block w-full max-w-sm" role="img" fill="currentColor" fontSize="14"
      aria-label={`patient outcome, ${result}. behavior assessment, ${record.finding}.`}>
      <g textAnchor="middle" fontWeight={600}>
        <text x={69} y={17}>patient outcome</text>
        <text x={219} y={17}>staff behavior</text>
      </g>
      <path d="M144 30V180" stroke="currentColor" opacity=".22" strokeDasharray="3 4" />
      <path d="M12 67V139 M162 49V157" stroke="currentColor" opacity=".3" strokeWidth={2} />
      {[['visit delayed', 'caught in time'], records.map(item => item.finding)].map((labels, lane) => {
        const active = lane ? account : outcome;
        const y = (i: number) => lane ? 49 + 36 * i : 67 + 72 * i;
        return <g key={lane} transform={`translate(${lane * 150} 0)`}>
          <g className="motion-safe:transition-transform motion-safe:duration-300" style={{ transform: `translateY(${y(active)}px)` }}>
            <rect x={1} y={-16} width={136} height={32} rx={7} fill={ink} opacity=".16" />
            <circle cx={12} r={7} fill="none" stroke={ink} strokeWidth={2} />
          </g>
          {labels.map((label, i) => <g key={label} transform={`translate(0 ${y(i)})`}>
            <circle cx={12} r={3} fill={i === active ? ink : 'currentColor'} opacity={i === active ? 1 : .5} />
            <text x={26} y={5} fontWeight={i === active ? 700 : 400}>{label}</text>
          </g>)}
        </g>;
      })}
    </svg>
    <p aria-live="polite"><strong>{record.finding}.</strong> {record.response}</p>
    <Check question="find a near miss that still warrants formal review for reckless behavior."
      pass={outcome === 1 && account === 2}
      hint={outcome ? 'was the serious risk recognized and consciously disregarded?' : 'find the version where the team caught the error before it affected the patient.'}
      why="the review turns on what the scheduler knew and chose. the outcome guides patient follow-up. judging conduct by the result alone is outcome bias." />
  </>;
}
