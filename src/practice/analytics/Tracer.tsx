import { useState } from 'react';
import { Check, Choices } from './shared';

const accent = 'var(--accent-jargon-hi)';
const day = ['D1', 'D2', 'D3', 'D4'];

export function Tracer() {
  const [source, setSource] = useState(0);
  const [shifts, setShifts] = useState(0);
  const [finding, setFinding] = useState(0);
  const ids = shifts ? ['D1', 'D2', 'N1', source ? 'N2' : 'N3'] : day;
  const gap = ids.includes('N2');
  const message = !shifts ? 'the night team uses a different form. the day sample says nothing about that form.'
    : !source ? 'the register only lists visits with an interpreter ID. a visit without one could never get picked.'
    : 'N2 has a request and a signed note. the ID field is blank. the interpreter service keeps a separate dispatch log.';

  return <>
    <p>“every visit passed.” for a mock survey, trace four completed visits across two shifts.
      this unit requires an interpreter ID in the chart for each of these requests.</p>
    <Choices label="draw the sample from" options={['ID register', 'all requests']} value={source} onChange={setSource} />
    <Choices label="which visits?" options={['day only', 'both shifts']} value={shifts} onChange={setShifts} />
    <figure className="rounded-xl bg-bg-base p-2">
      <svg className="mx-auto block w-full max-w-sm" viewBox="0 0 264 162" fill="currentColor" fontSize="14"
        textAnchor="middle" role="img"
        aria-label={ids.map(id => id + (id === 'N2' ? ' missing ID, signed visit' : ' complete')).join('. ')}>
        <text x="63" y="17">request</text>
        <text x="144" y="17">ID</text>
        <text x="224" y="17">signed note</text>
        {ids.map((id, i) => {
          const missing = id === 'N2';
          return <g key={i} transform={`translate(0 ${42 + 34 * i})`}>
            <text x="15" y="5" fontWeight="bold">{id}</text>
            <path d="M63 0 H224" stroke="currentColor" strokeOpacity=".38" strokeDasharray="3 4" />
            <path d="M63 0 H224" stroke={accent} strokeWidth="3" pathLength="1" strokeDasharray="1"
              className="motion-safe:transition-all motion-safe:duration-500" style={{ strokeDashoffset: missing ? 0.6 : 0 }} />
            {[63, 144, 224].map(x => missing && x === 144 ?
              <g key={x}>
                <rect x={x - 11} y="-11" width="22" height="22" rx="4" fill="none" stroke="currentColor" strokeDasharray="3 2" />
                <text x={x} y="5" fontWeight="bold">?</text>
              </g>
              : <circle key={x} cx={x} r="7" fill={accent} />)}
          </g>;
        })}
      </svg>
      <figcaption className="px-2 text-sm text-text-secondary">D = day, N = night. a dot means the reviewer found the entry.</figcaption>
    </figure>
    <p aria-live="polite"><strong>{gap ? '3 of 4' : '4 of 4'} charts complete.</strong> {message}</p>
    <Choices label="what goes in the survey notes?" options={['sample passed', 'service missed', 'verify the missing ID']}
      value={finding} onChange={setFinding} />
    <Check question="find the documentation gap and choose a defensible next step." pass={gap && finding === 2}
      hint="could a night visit with no ID appear in your sample? what can a blank field prove?"
      why="record the missing ID and check the dispatch log with staff. the chart alone cannot establish whether the patient had an interpreter. four traces reveal a gap but cannot establish the unit’s overall rate." />
  </>;
}
