import { useState } from 'react';
import { Link } from 'react-router-dom';
import { interviewCases } from './catalog';
import { transferDrills } from './transfer-drills';
import type { CareId } from './study-path';

const ink = 'var(--accent-jargon-hi)';
const indices = (length: number) => Array.from({length}, (_, i) => i);
const plot = 'mx-auto block w-full max-w-sm text-text-primary';

// These diagrams use the fixed facts in the bonus question, independently of
// any choices made in the earlier interactive model.
function Proof({ id }: { id: CareId }) {
  if (id === 'mc-measures') return <>
    <svg aria-hidden="true" className={plot} viewBox="0 0 240 49">
      {indices(20).map(i => <circle key={i} cx={12 + (i % 10) * 24} cy={12 + Math.floor(i / 10) * 24}
        r="8.5" fill={i < 16 ? ink : 'none'} stroke={i === 15 ? 'currentColor' : i < 16 ? ink : 'currentColor'}
        strokeWidth={i === 15 ? 3 : 1} />)}
    </svg>
    <figcaption>Each dot is a new contact. Pickup 15 ties B. The ring around pickup 16 marks the lead.</figcaption>
  </>;
  if (id === 'mc-access') return <>
    <svg aria-hidden="true" className={plot} viewBox="0 0 240 48">
      {[30, 34, 58, 60].map((start,i) =>
        <rect key={start} x={12 + 5 * (start - 30)} y="3" width={5 * ([34,58,60,72][i] - start) - 1} height="14"
          fill={i % 2 ? ink : 'currentColor'} />)}
      {[30,34,58,60,72].map(n => <text key={n} x={12 + 5 * (n - 30)} y={n === 60 ? 45 : 32}
        textAnchor="middle" fontSize="13" fill="currentColor">{n}</text>)}
    </svg>
    <figcaption>Hours 30–34 for receipt, 34–58 for review, 58–60 to rebill and 60–72 to pick up.</figcaption>
  </>;
  if (id === 'mc-pdc') return <>
    <svg aria-hidden="true" className={plot} viewBox="0 0 240 60">
      {indices(100).map(i => <rect key={i} x={2 + (i % 20) * 12} y={2 + Math.floor(i / 20) * 12} width="8" height="8" rx="1"
        fill={i < 60 ? 'currentColor' : i < 81 ? 'none' : ink} stroke={i === 80 ? 'currentColor' : i < 60 || i > 80 ? 'none' : 'currentColor'}
        strokeWidth={i === 80 ? 2 : 0.6} />)}
    </svg>
    <figcaption>20 days per row. The 21 open squares are days 61–81. The last 19 days count.</figcaption>
  </>;
  if (id === 'mc-equity') return <>
    {[[90,77],[75,72.5]].map(([share,rate]) => <div key={share}>
      <div className="flex justify-between gap-2"><span>{share}% reliable rides</span><strong>{rate}%</strong></div>
      <div aria-hidden="true" className="my-1 flex h-3 overflow-hidden rounded-sm">
        <span className="bg-accent-jargon-hi" style={{width: share * 0.8 + '%'}} />
        <span className="bg-text-primary" style={{width: (100 - share) * 0.5 + '%'}} />
        <span className="flex-1 bg-text-secondary opacity-20" />
      </div>
    </div>)}
    <figcaption>With the original mix, 60 points come from members with reliable rides and 12.5 from those facing a barrier.</figcaption>
  </>;
  if (id === 'mc-variation') {
    const y = (v: number) => 6 + (12 - v) * 10;
    const values = [8,11,10,8,9,10,7,8,9,6];
    return <>
      <svg aria-hidden="true" className={plot} viewBox="0 0 240 94">
        <path d="M6 26 H234" stroke="currentColor" strokeDasharray="4 3" opacity=".7" />
        <polyline points={values.map((v,i) => (12+i*24)+','+y(v)).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5"/>
        {values.map((v,i) => <g key={i}>
          <circle cx={12+i*24} cy={y(v)} r="4" stroke="currentColor" fill={i >= 3 && v < 10 ? ink : 'var(--bg-base)'} />
          <text x={12+i*24} y="88" textAnchor="middle" fill="currentColor" fontSize="13">{i+1}</text>
        </g>)}
      </svg>
      <figcaption>Weeks 1–10. Six filled points fall below the dashed median after the reset in week 2.</figcaption>
    </>;
  }
  if (id === 'mc-safety') return <>
    <svg aria-hidden="true" className={plot} viewBox="0 0 240 56">
      {indices(10).map(i => <g key={i} transform={'translate(' + (12+i*24) + ' 0)'}>
        <circle cy="26" r="6" fill={i === 7 ? 'none' : ink} stroke={i === 7 ? 'currentColor' : ink} strokeDasharray={i === 7 ? '3 2' : ''}/>
        {i === 3 && <circle cy="9" r="6" fill={ink} />}
        <text y="51" textAnchor="middle" fill="currentColor" fontSize="13">{i+1}</text>
      </g>)}
    </svg>
    <figcaption>Receipts by referral ID. Two for 4 and none for 8 still add up to ten.</figcaption>
  </>;
  return <>
    {[6,7,8].map(gain => <div key={gain}>
      <div className="flex justify-between gap-2"><span>Comparison +{gain}</span><strong>{['$15,000','$12,500','$10,000'][gain - 6]}</strong></div>
      <div aria-hidden="true" className="relative my-1 h-3 overflow-hidden bg-text-secondary/20">
        <div className="h-full bg-accent-jargon-hi" style={{width: (12-gain) / 6 * 100 + '%'}} />
        <span className="absolute top-0 h-full border-l-2 border-text-primary" style={{left:'80%'}} />
      </div>
    </div>)}
    <figcaption>The line marks $12,000. At seven points the estimated value clears cost by $500. Actual savings remain unknown.</figcaption>
  </>;
}

export function FieldDecision({ id }: { id: CareId }) {
  const [choice, choose] = useState<number | null>(null);
  const drill = transferDrills[id];
  const target = interviewCases.find(item => item.id === drill.interview)!;
  const right = choice === drill.correct;
  return <details className="max-w-2xl border-y border-border-default lg:col-span-2">
    <summary className="min-h-[48px] cursor-pointer py-3 text-sm font-semibold text-accent-jargon-hi">one more decision · {drill.title}</summary>
    <div className="space-y-3 pb-4">
      <p className="text-sm text-text-secondary">About 1 minute · unscored</p>
      <fieldset className="space-y-2">
        <legend className="mb-2 leading-relaxed">{drill.prompt}</legend>
        {drill.choices.map((answer, i) => <button key={i} type="button" onClick={() => choose(i)}
          aria-pressed={choice === i}
          className="block min-h-[44px] w-full rounded-lg border border-border-default px-3 py-2 text-left text-sm aria-pressed:border-accent-jargon-hi aria-pressed:bg-accent-jargon-lo aria-pressed:font-semibold">
          {answer}{choice === i && <span aria-hidden="true">{right ? ' ✓' : ' ×'}</span>}
        </button>)}
      </fieldset>
      <div role="status" aria-atomic="true">
        {choice !== null && <div className="space-y-2 text-sm leading-relaxed">
          <strong>{right ? 'Correct.' : 'Try a different answer.'}</strong>
          <p>{drill.why[choice]}</p>
        </div>}
      </div>
      {choice !== null && <div className="space-y-3">
        <details open={right} className="rounded-lg bg-bg-base px-3 text-sm">
          <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">see the solution</summary>
          <figure aria-label="bonus decision solution" className="space-y-2 pb-3 leading-relaxed">
            {!right && <p><strong>{drill.choices[drill.correct].replace(/\.$/, '')}.</strong> {drill.why[drill.correct]}</p>}
            <Proof id={id} />
          </figure>
        </details>
        <p className="text-sm leading-relaxed">{drill.connection}</p>
        <Link to={'/practice/' + drill.interview + '?path=interview'} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi underline underline-offset-4">
          interview case · {target.title} →
        </Link>
      </div>}
    </div>
  </details>;
}
