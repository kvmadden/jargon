import { useState } from 'react';
import { Check, Choices } from './shared';

const accent = 'var(--accent-jargon-hi)';
const stages = ['before restart', 'at insertion', 'after pickup'];
const actions = ['log only', 'hold and recheck'];

export function Mailing() {
  const [stage, setStage] = useState(0);
  const [action, setAction] = useState(0);
  const held = stage === 1 && action === 1;
  const result = stage === 0 ? 'the IDs matched before the jam. the envelope shifted after that check.'
    : stage === 2 ? 'the audit finds the mismatch after the carrier has the batch. the line can no longer hold it.'
    : held ? 'the line isolates both pieces. an operator must match the right pair and scan it again before release.'
    : 'the scanner records the mismatch. the conveyor keeps moving.';
  const branch = held ? 'M144 116 V134 H222 V157' : 'M144 116 V134 H66 V157';
  return <>
    <p>before launch, simulate a printer jam. the envelopes skip ahead by one. letter 41 now meets envelope 42.</p>
    <Choices label="compare the IDs" options={stages} value={stage} onChange={setStage} />
    <Choices label="on a mismatch" options={actions} value={action} onChange={setAction} />
    <svg className="mx-auto w-full max-w-sm" viewBox="0 0 288 205" fill="currentColor" textAnchor="middle"
      role="img" aria-label={'letter 41 meets envelope 42. ' + (held ? 'pair held.' : 'mismatch escapes.')}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes jargonMailPath { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
          .jargon-mail-route { stroke-dasharray: 1; animation: jargonMailPath .55s ease-out; }
        }
      `}</style>
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M52 4 H73 L81 12 V36 H52 Z M73 4 V12 H81 M58 20 H75 M58 26 H70" />
        <path d="M200 8 H244 V36 H200 Z M200 8 L222 24 L244 8" />
        <path d="M66 62 V72 H222 V62 M144 72 V83" />
        <path d="M144 116 V134 M66 157 V134 H222 V157" opacity=".4" strokeDasharray="3 4" />
        <path key={stage + '-' + action} d={branch} pathLength={1} className={stage || action ? 'jargon-mail-route' : ''}
          stroke={accent} strokeWidth="4" />
      </g>
      <g fontSize={16}>
        <text x={66} y={55}>letter 41</text>
        <text x={222} y={55}>envelope 42</text>
        <rect x={48} y={83} width={192} height={33} rx={8} fill={accent} opacity=".14" />
        <text x={144} y={105}>{stage === 1 ? 'scan finds 41 ≠ 42' : 'insert without scan'}</text>
        {[false, true].map((hold, i) => <g key={i} transform={'translate(' + (i ? 222 : 66) + ' 157)'}>
          <rect x={-62} y={0} width={124} height={42} rx={8} fill="none" stroke={held === hold ? accent : 'currentColor'}
            strokeWidth={held === hold ? 2.5 : 1} opacity={held === hold ? 1 : .35} />
          <text y={27} fontWeight={held === hold ? 700 : 400}>{hold ? 'review bin' : 'carrier'} · {held === hold ? 1 : 0}</text>
        </g>)}
      </g>
    </svg>
    <p aria-live="polite"><strong>{held ? 'pair held.' : 'mismatch escapes.'}</strong> {result}</p>
    <Check question="which setup blocks this mismatch at the last reversible step?" pass={held}
      hint="when are the final IDs together and still under your control? what physically stops release?"
      why="the interlock blocks release of a mismatched pair. it still takes a redesign of the feeder to prevent the initial slip." />
    <details className="text-sm text-text-secondary">
      <summary className="cursor-pointer py-3">what could still go wrong?</summary>
      <p>during FMEA, test whether two matching IDs can both come from the wrong record. if a real mismatch escapes, contain it and use RCA to reconstruct which safeguards failed and why.</p>
    </details>
  </>;
}
