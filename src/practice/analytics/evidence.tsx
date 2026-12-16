import { useState } from 'react';
import { Check, Choices, Range } from './shared';

const accent = 'var(--accent-jargon-hi)';
const designs = [
  {
    list: 'all discharges', name: 'retrospective cohort',
    rows: [['5,000 with', '10 returned'], ['5,000 without', '30 returned']],
    read: 'group all 10,000 people by prior consult. compare 30-day risks of 0.2% and 0.6%. the risk ratio is about 0.33. differences in illness severity could explain the association.',
  },
  {
    list: 'readmissions first', name: 'case-control',
    rows: [['10 consulted', '40 returners'], ['40 consulted', '80 controls']],
    read: 'sample controls from the same discharges without a return. look back at consults. the exposure odds ratio is (10 ÷ 30) ÷ (40 ÷ 40) ≈ 0.33. you chose the number of controls, so 40/120 cannot estimate return risk.',
  },
  {
    list: 'one-day census', name: 'cross-sectional study',
    read: 'record nausea and medication use at noon. 5 of 25 inpatients have nausea, a point prevalence of 20%. the snapshot alone cannot tell you which came first.',
  },
  {
    list: 'monthly rates', name: 'interrupted time series',
    read: 'compare monthly return rates before and after consults launched. look for an immediate change in level and a change in slope. check what else changed that month.',
  },
];

export function Studies() {
  const [choice, setChoice] = useState(0);
  const { rows, name, read } = designs[choice];
  return <>
    <p>“the records are old, so it’s case-control, right?” try four ways to sample last year’s hospital archive.</p>
    <Choices label="first list to pull" options={designs.map(d => d.list)} value={choice} onChange={setChoice} />
    <svg viewBox="0 0 310 108" role="img" aria-label={name + '. ' + read}
      className="mx-auto w-full max-w-md" fill="currentColor" textAnchor="middle" fontSize={14}>
      {rows ? <>
        <text x={72} y={16}>prior consult</text><text x={238} y={16}>30-day return</text>
        {rows.map(([left, right], i) => <g key={left} transform={'translate(0 ' + (43 + i * 42) + ')'}>
          <rect x={choice ? 168 : 2} y={-16} width={140} height={34} rx={6} fill={accent} opacity=".18" />
          <text x={72} y={6}>{left}</text><text x={155} y={6} fontSize={20}>{choice ? '←' : '→'}</text>
          <text x={238} y={6}>{right}</text>
        </g>)}
      </> : choice === 2 ? <>
        {Array.from({ length: 25 }, (_, i) => <circle key={i} cx={20 + 20 * (i % 5)} cy={14 + 20 * Math.floor(i / 5)}
          r={7} fill={i < 5 ? accent : 'currentColor'} opacity={i < 5 ? 1 : .16} />)}
        <text x={207} y={40}>nausea at noon</text><text x={207} y={74} fontSize={22}>5 / 25 = 20%</text>
      </> : <>
        <text x={75} y={19}>before</text><text x={235} y={19}>after launch</text>
        <path d="M155 4V102 M8 39L302 51" stroke="currentColor" strokeDasharray="4 4" />
        <path d="M8 39L36 35L62 43L90 39L117 44L142 45 M168 64L195 65L222 78L249 76L276 89L302 95"
          stroke={accent} strokeWidth={3} fill="none" />
      </>}
    </svg>
    <p aria-live="polite"><strong>{name}.</strong> {read}</p>
    <Check question="returns are rare. how could you compare prior consults without reviewing 10,000 individual charts?"
      pass={choice === 1} hint="start with people who had the outcome and sample a comparison group."
      why="selecting by outcome gives you a case-control study. both cohort and case-control studies can use old data." />
    <details>
      <summary className="cursor-pointer">what if we start today?</summary>
      <p className="mt-2 text-text-secondary">observe who gets a consult and track future returns for a prospective cohort. randomly assign the offer of a consult for a randomized trial.</p>
    </details>
  </>;
}

export function Alerts() {
  const [p, setP] = useState(10);
  const errors = p * 10;
  const trueAlerts = errors * .9;
  const falseAlerts = (1000 - errors) * .2;
  const flagged = trueAlerts + falseAlerts;
  const ppv = 100 * trueAlerts / flagged;
  return <>
    <p>an alert catches 90% of errors (sensitivity) and stays quiet on 80% of clean orders (specificity). change how common errors are in 1,000 orders.</p>
    <Range label="orders with errors" min={1} max={50} value={p} display={p + '%'} onChange={setP} />
    <table className="w-full text-center tabular-nums">
      <caption className="sr-only">alert results by actual order status</caption>
      <thead><tr><th scope="col">orders</th><th scope="col">error</th><th scope="col">no error</th></tr></thead>
      <tbody>
        <tr className="bg-accent-jargon/[0.14]"><th scope="row" className="py-2">flagged</th><td>{trueAlerts}</td><td>{falseAlerts}</td></tr>
        <tr><th scope="row" className="py-2">quiet</th><td>{errors - trueAlerts}</td><td>{1000 - errors - falseAlerts}</td></tr>
      </tbody>
    </table>
    <div>
      <div className="flex justify-between text-sm"><span>{trueAlerts} true alerts</span><span>{falseAlerts} false alerts</span></div>
      <div className="mt-1 h-4 overflow-hidden rounded-full bg-accent-jargon/[0.14]" aria-hidden="true">
        <div className="h-full" style={{ width: ppv + '%', background: accent }} />
      </div>
    </div>
    <p aria-live="polite"><strong>positive predictive value (PPV) = {ppv.toFixed(1)}%.</strong> divide {trueAlerts} true alerts by all {flagged} flagged orders. sensitivity stays at 90% because its denominator is the {errors} actual errors.</p>
    <Check question="what’s the lowest whole percent of orders with errors that makes most alerts true?"
      pass={p === 19} hint="find where true alerts first outnumber false alerts. check one step lower."
      why="at 19%, 171 true alerts beat 162 false ones. at 18%, false alerts still lead 164 to 162." />
  </>;
}

export function Risk() {
  const [usual, setUsual] = useState(20);
  const [offer, setOffer] = useState(10);
  const gap = Math.abs(usual - offer);
  const benefit = usual > offer;
  const needed = gap ? Math.ceil(100 / gap) : null;
  return <>
    <p>randomly assign 100 people to usual care and 100 to an offer of a pharmacist call. count 30-day readmissions in each group, including people who never picked up.</p>
    <svg viewBox="0 0 310 144" role="img" className="mx-auto w-full max-w-md" fill="currentColor"
      aria-label={usual + ' of 100 readmitted with usual care, ' + offer + ' of 100 with a call offer.'}>
      {[usual, offer].map((count, group) => <g key={group} transform={'translate(' + (22 + group * 155) + ' 0)'}>
        <text x={54} y={16} textAnchor="middle" fontSize={14}>{group ? 'call offer' : 'usual care'} · {count}%</text>
        {Array.from({ length: 100 }, (_, i) => <circle key={i} r={4.6} cx={12 * (i % 10)} cy={29 + 12 * Math.floor(i / 10)}
          fill={i < count ? accent : 'currentColor'} opacity={i < count ? 1 : .16} />)}
      </g>)}
    </svg>
    <Range label="usual care returns" min={2} max={20} value={usual} onChange={setUsual} />
    <Range label="call offer returns" min={0} max={20} value={offer} onChange={setOffer} />
    <p aria-live="polite">{gap ? <>
      <strong>{Number((100 * gap / usual).toFixed(1))}% relative {benefit ? 'reduction' : 'increase'}.</strong> divide the absolute change ({gap} {benefit ? 'fewer' : 'more'} per 100) by the baseline of {usual} per 100.
      {' '}the number needed to {benefit ? 'treat (NNT)' : 'harm (NNH)'} over 30 days is <strong>{needed}</strong> (100 ÷ {gap}, rounded up).
    </> : 'equal risks. the absolute difference is zero and there is no finite number needed to treat.'}</p>
    <Check question="keep a 50% relative reduction and make the number needed to treat exactly 20."
      pass={usual === 10 && offer === 5} hint="one fewer readmission per 20 people means five fewer per 100. halve the baseline."
      why="10% to 5% cuts risk in half. that five percentage point drop gives an NNT of 20 over 30 days." />
  </>;
}
