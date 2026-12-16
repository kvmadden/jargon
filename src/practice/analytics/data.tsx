import { useState } from 'react';
import { Check, Choices, Range } from './shared';

const accent = 'var(--accent-jargon-hi)';
const plot = 'mx-auto w-full max-w-md text-sm tabular-nums';

export function Waits() {
  const [last, setLast] = useState(8);
  const waits = [4, 5, 5, 6, last];
  const mean = (20 + last) / 5;
  const sd = Math.sqrt(waits.reduce((sum, n) => sum + (n - mean) ** 2, 0) / 4);
  const x = (n: number) => 16 + 5 * n;
  return <>
    <p>four patients waited 4, 5, 5 and 6 minutes. then the hold music started. stretch the fifth wait.</p>
    <svg className={plot} viewBox="0 0 332 154" role="img" fill="currentColor"
      aria-label={`Waits in minutes. ${waits.join(', ')}. Mean ${mean.toFixed(1)}, median 5.`}>
      <path d="M16 126 H316" stroke="currentColor" opacity=".55" />
      {[0, 10, 20, 30, 40, 50, 60].map(n => <text key={n} x={x(n)} y={146} textAnchor="middle">{n}</text>)}
      <path d={`M${x(5)} 24 V126`} stroke="currentColor" strokeDasharray="3 4" />
      <text x={12} y={17}>median 5</text>
      <path d={`M${x(mean)} 126 V38 L124 16`} stroke={accent} strokeWidth={2} fill="none" />
      <text x={132} y={20} fill={accent}>mean {mean.toFixed(1)}</text>
      {waits.map((n, i) => <circle key={i} cx={x(n)} cy={115 - i * 15} r={i === 4 ? 7 : 5}
        fill={i === 4 ? accent : 'currentColor'} />)}
      <text x={x(last) + (last > 48 ? -12 : 12)} y={60} textAnchor={last > 48 ? 'end' : 'start'}>{last} min</text>
    </svg>
    <Range label="fifth wait" min={5} max={60} value={last} display={last + ' min'} onChange={setLast} />
    <p>each extra 5 minutes moves the mean by 1 minute. the middle wait stays at 5. <strong>sample SD is {sd.toFixed(1)} minutes.</strong></p>
    <details><summary>how spread works</summary>
      <p>sorted waits are {[...waits].sort((a, b) => a - b).join(', ')}. divide the total of {20 + last} by 5 for the mean.
        for sample standard deviation, square each distance from the mean, add them, divide by 4 (sample size minus 1) and take the square root.</p>
    </details>
    <Check question="can one long wait make the mean exactly twice the median?" pass={last === 30}
      hint="for a mean of 10, the five waits must total 50." why="one patient accounted for 60% of the waiting time. the median alone would hide that." />
  </>;
}

// Preserve the side of a decision threshold when a rounded endpoint would land on it.
function endpoint(n: number) {
  return n.toFixed(Math.min(Math.abs(n), Math.abs(n - 2)) < .005 ? 4 : 2);
}

export function Confidence() {
  const [saving, setSaving] = useState(1.2);
  const [pairs, setPairs] = useState(100);
  const se = 5 / Math.sqrt(pairs);
  const low = saving - 1.96 * se;
  const high = saving + 1.96 * se;
  const interval = endpoint(low) + ' to ' + endpoint(high) + ' min';
  const x = (n: number) => 16 + (n + 3) * 33;
  const verdict = high < 0 ? 'the new queue looks slower.'
    : low <= 0 ? 'zero is inside the interval. no mean change remains plausible.'
    : high < 2 ? 'faster, yet even the high end falls short of covering costs.'
    : low >= 2 ? 'even the low end covers costs.'
    : 'faster, with an uncertain payoff. the interval spans 2 minutes.';
  return <>
    <p>a new pharmacy queue needs to save 2 minutes per visit to cover its cost. compare matched visits. positive means faster.</p>
    <p className="tabular-nums"><strong>95% CI</strong> · {interval}</p>
    <svg className={plot} viewBox="0 0 332 116" role="img" fill="currentColor"
      aria-label={`Mean saving ${saving} minutes. 95% confidence interval ${interval}. Break-even at 2 minutes.`}>
      <rect x={x(2)} width={x(6) - x(2)} y={26} height={62} fill={accent} opacity=".12" />
      <text x={x(0) - 5} y={17} textAnchor="end">no change</text>
      <text x={x(2) + 5} y={17}>break-even</text>
      {[0, 2].map(n => <path key={n} d={`M${x(n)} 24 V88`} stroke="currentColor" strokeDasharray="4 3" />)}
      <path d={`M${x(low)} 46 v20 m0 -10 H${x(high)} m0 -10 v20`} stroke={accent} strokeWidth={3} />
      <circle cx={x(saving)} cy={56} r={7} fill={accent} />
      <path d="M16 88 H313" stroke="currentColor" opacity=".55" />
      {[-3,-2,-1,0,1,2,3,4,5,6].map(n => <text key={n} x={x(n)} y={108} textAnchor="middle">{n}</text>)}
    </svg>
    <Range label="mean minutes saved" min={-1} max={4} step={.1} value={saving} display={saving.toFixed(1)} onChange={setSaving} />
    <Range label="matched pairs" min={50} max={800} step={25} value={pairs} onChange={setPairs} />
    <p>{verdict} standard error is {se.toFixed(3)} minutes.</p>
    <details><summary>why does the interval shrink?</summary>
      <p>assume independent pairs with normally distributed differences and known SD of 5 minutes. standard error = 5 ÷ √{pairs}.
        the confidence interval is {saving.toFixed(1)} ± 1.96 × standard error. quadrupling the pair count halves its width.</p>
      <p>over many repeats, about 95% of intervals built this way would contain the true mean saving. individual waits can vary much more.</p>
    </details>
    <Check question="set the mean to 2.5. find the fewest listed pairs that put the whole interval above 2."
      pass={saving === 2.5 && pairs === 400} hint="watch the left endpoint. try going one step lower once it clears 2."
      why="400 pairs give 2.01 to 2.99 minutes. with 375, the lower endpoint is still below 2." />
  </>;
}

function WaitPlot({ paired }: { paired: boolean }) {
  const y = (n: number) => 159 - 5 * n;
  return <svg className={plot} viewBox="0 0 332 132" role="img" fill="currentColor" textAnchor="middle"
    aria-label={`Four example callback times in minutes. Before 24, 20, 16, 12. After 18, 22, 13, 9. ${paired ? 'Linked by person.' : 'Separate samples.'}`}>
    <text x={72} y={17}>before (min)</text><text x={260} y={17}>after (min)</text>
    {[[24, 18], [20, 22], [16, 13], [12, 9]].map(([a, b]) => <g key={a}>
      {paired && <line x1={72} x2={260} y1={y(a)} y2={y(b)} stroke={accent} strokeWidth={2} />}
      <circle cx={72} cy={y(a)} r={5} /><text x={52} y={y(a) + 5}>{a}</text>
      <circle cx={260} cy={y(b)} r={5} fill={accent} /><text x={280} y={y(b) + 5}>{b}</text>
    </g>)}
  </svg>;
}

function ResolutionPlot({ paired }: { paired: boolean }) {
  if (paired) return <table className="w-full text-center tabular-nums">
    <caption className="pb-2">100 patients · did the call resolve the question?</caption>
    <thead><tr><th scope="col">before</th><th scope="col">after yes</th><th scope="col">after no</th></tr></thead>
    <tbody>{[[53, 7], [23, 17]].map((row, i) => <tr key={i}>
      <th scope="row">{i ? 'no' : 'yes'}</th>
      {row.map((n, j) => <td key={j} className={i === j ? 'p-2' : 'bg-accent-jargon/[0.12] p-2 font-bold text-text-primary'}>{n}</td>)}
    </tr>)}</tbody>
  </table>;
  return <div className="space-y-2">
    <p>did the call resolve the question?</p>
    {[60, 76].map((n, i) => <div key={n}>
      <p>{i ? 'after' : 'before'} · {n} yes, {100 - n} no</p>
      <div className="h-4 bg-accent-jargon/[0.14]"><div className="h-full bg-accent-jargon-hi" style={{ width: n + '%' }} /></div>
    </div>)}
  </div>;
}

export function Tests() {
  const [binary, setBinary] = useState(0);
  const [paired, setPaired] = useState(0);
  const [test, reason] = [
    ['Welch’s t test', 'compare mean waits across two independent samples. the groups may have different variances.'],
    ['paired t test', 'each line links one patient’s two waits. test whether the mean within-person change differs from zero.'],
    ['chi-square test', 'compare yes and no counts across two independent groups of 100. resolution rose from 60% to 76%.'],
    ['McNemar’s test', 'the same 16-point rise now comes from 23 gains and 7 losses. only the people who switched inform this test.'],
  ][2 * binary + paired];
  return <>
    <p>your callback pilot has a before and an after. what did you measure, and who answered each time?</p>
    <Choices label="outcome" options={['minutes', 'yes or no']} value={binary} onChange={setBinary} />
    <Choices label="patients" options={['different people', 'same people']} value={paired} onChange={setPaired} />
    {binary ? <ResolutionPlot paired={!!paired} /> : <WaitPlot paired={!!paired} />}
    <p><strong>{test}</strong> · {reason}</p>
    <details><summary>when do these tests fit?</summary>
      <p>assume independent people. the wait plot shows four examples per audit. small samples call for roughly normal waits or paired differences.
        chi-square needs adequate expected counts. for a sparse independent 2 × 2 table, consider Fisher’s exact test.</p>
    </details>
    <Check question="100 patients each report whether their issue was resolved before and after the pilot. set up that comparison."
      pass={binary === 1 && paired === 1} hint="each answer has two possibilities. each person contributes twice."
      why="the responses are paired. McNemar’s test compares the two directions of change." />
  </>;
}
