import { useState } from 'react';
import { Check, Choices, Range } from './shared';

// Fictional discharge cohort. The initial 10 bookings and their outcomes stay fixed.
// https://psnet.ahrq.gov/primer/discharge-planning-and-transitions-care
const ink = 'var(--accent-jargon-hi)';
const rate = (visits: number, total: number) => Number((100 * visits / total).toFixed(1)) + '%';

export function Reach() {
  const [extra, setExtra] = useState(0);
  const [scope, setScope] = useState(0);
  const booked = 10 + extra;
  const seen = 9 + extra / 2;
  const total = scope ? 20 : booked;
  return <>
    <p>“90% showed up!” twenty people needed a follow-up visit after discharge. ten booked and nine came.
      in this simulation, one person attends for every two extra visits booked.</p>
    <Range label="extra visits booked" value={extra} onChange={setExtra} min={0} max={10} step={2} />
    <figure className="rounded-xl bg-bg-base p-2">
      <svg viewBox="0 0 280 180" className="mx-auto block w-full max-w-sm" fill="currentColor" textAnchor="middle"
        role="img" aria-label={`20 eligible. ${booked} booked, ${20 - booked} unbooked. ${seen} seen, ${booked - seen} missed a booked visit.`}>
        {['eligible', 'booked', 'seen'].map((label, i) => <g key={label} transform={`translate(${32 + 108 * i} 0)`}>
          <text y={15} fontSize={14}>{label}</text>
          <text y={37} fontSize={20} fontWeight={700}>{[20, booked, seen][i]}</text>
        </g>)}
        {Array.from({ length: 20 }, (_, i) => {
          // Sort lanes by final status to keep the two loss branches separate.
          const visited = i < seen;
          const scheduled = i < booked;
          const y = 48 + 4.6 * i;
          const targetY = visited ? y : 151;
          const x = visited ? 248 : scheduled ? 213 - (i - seen) * 6 : 108 - (i - booked) * 5;
          const track = visited ? 'H248'
            : scheduled ? `H140 Q${x} ${y} ${x} 151` : `Q${x} ${y} ${x} 151`;
          return <g key={i}>
            <path d={`M32 ${y} ${track}`} fill="none" stroke={visited ? ink : 'currentColor'}
              strokeWidth="2.5" opacity={visited ? .85 : .25} />
            <circle cx={32} cy={y} r="1.8" />
            {scheduled && <circle cx={140} cy={y} r="1.8" />}
            <g className="motion-safe:transition-transform motion-safe:duration-300" style={{ transform: `translate(${x}px,${targetY}px)` }}>
              {visited ? <circle r="2.2" fill={ink} /> : <rect x="-2" y="-2" width="4" height="4" />}
            </g>
          </g>;
        })}
        <text x={83} y={173} fontSize={14}>{20 - booked} unbooked</text>
        <text x={196} y={173} fontSize={14}>{booked - seen} missed</text>
      </svg>
      <figcaption className="text-sm text-text-secondary">one line per person. follow each bend to see where the visit fell through.</figcaption>
    </figure>
    <Choices label="who counts in your report?" options={['booked only', 'all eligible']} value={scope} onChange={setScope} />
    <p aria-live="polite"><strong>{seen} of {total} · {rate(seen, total)}.</strong>{' '}
      {scope ? `population reach started at 45%. attendance among booked patients is now ${rate(seen, booked)}.`
        : `attendance started at 90%. your report leaves out ${20 - booked} people who never booked.`}</p>
    <Check question="report population reach. what’s the fewest extra bookings needed for 60% of eligible people to be seen?"
      pass={scope === 1 && extra === 6}
      hint={scope ? 'how many of the twenty must attend? each extra pair adds one visit.' : 'keep everyone who needed a visit in view.'}
      why="12 of 20 attended. six extra bookings added three visits. attendance among booked patients fell to 75%, even as more people got care." />
  </>;
}
