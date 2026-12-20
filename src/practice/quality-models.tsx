import { useState } from 'react';

// The four observations match variant-individuals. Limits use a fictional,
// stable historical baseline, never a fit to these four demonstration points.
// https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm
// https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc332.htm
// https://www.itl.nist.gov/div898/handbook/semstat/semstat-doc.pdf#page=69
const hours = ['9 am', '10 am', '11 am', 'Noon'];
const averageRange = 1.128;
const rangeLimit = 3.267 * averageRange;
const timeLimit = 8 + 3 * averageRange / 1.128;
const percentMargin = (n: number) => 300 * Math.sqrt(0.05 * 0.95 / n);

function Plot({ title, series, center, limits, max, unit }: {
  title: string;
  series: number[];
  center: number;
  limits: [number, number][];
  max: number;
  unit: string;
}) {
  const labels = hours.slice(-series.length);
  const x = (i: number) => 31 + 214 * i / (series.length - 1);
  const y = (n: number) => 107 - 82 * n / max;
  const points = (xs: number[]) => xs.map((v, i) => x(i) + ',' + y(v)).join(' ');
  const format = (v: number) => Number(v.toFixed(2)) + unit;
  return <figure>
    <figcaption className="font-semibold">{title}</figcaption>
    <svg className="mx-auto block w-full max-w-sm" viewBox="0 0 276 140" role="img"
      aria-label={title + '. Center ' + format(center) + '. ' + series.map((v, i) =>
        labels[i] + ' ' + format(v) + ', limits ' + limits[i].map(format).join(' to ')).join('. ')}>
      <path d={'M15 ' + y(center) + ' H261'} stroke="currentColor" opacity=".45" />
      {[0, 1].map(side => <polyline key={side} points={points(limits.map(pair => pair[side]))}
        stroke="currentColor" strokeDasharray="4 3" fill="none" opacity=".8" />)}
      <polyline points={points(series)} fill="none" stroke="var(--accent-jargon-hi)" strokeWidth="3" />
      {series.map((v, i) => <g key={i} fill="currentColor" textAnchor="middle" fontSize="15">
        <circle cx={x(i)} cy={y(v)} r="4" />
        {(v < limits[i][0] || v > limits[i][1]) &&
          <circle cx={x(i)} cy={y(v)} r="8" fill="none" stroke="currentColor" strokeWidth="2" />}
        <text x={x(i)} y="15">{format(v)}</text>
        <text x={x(i)} y="130">{labels[i]}</text>
      </g>)}
    </svg>
  </figure>;
}

export function ChartModel() {
  const [fraction, setFraction] = useState(false);
  const [pChart, setPChart] = useState(false);
  const [time, setTime] = useState(7);
  const [n, setN] = useState(600);
  const times = [7.5, 8, 10.5, time];
  const ranges = times.slice(1).map((v, i) => Math.abs(v - times[i]));
  const sizes = [300, 400, 200, n];
  const rates = [15, 20, 10, 30].map((v, i) => 100 * v / sizes[i]);
  const limit = 5 + percentMargin(n);
  const select = (name: string, options: string[], value: boolean, change: (v: boolean) => void) =>
    <div role="group" aria-label={name} className="flex rounded-lg border border-border-default p-1">
      {options.map((label, i) => <button key={label} type="button" aria-pressed={value === Boolean(i)}
        onClick={() => change(Boolean(i))}
        className="min-h-[44px] min-w-0 flex-1 rounded-md px-1 font-semibold aria-pressed:bg-accent-jargon-lo">{label}</button>)}
    </div>;
  return <section className="min-w-0 space-y-3 rounded-lg bg-bg-base p-3 text-sm sm:p-4">
    <h3 className="text-lg font-semibold">what would trigger an investigation?</h3>
    <p>Choose a portal signal and a chart. Change only the noon observation. The reference limits come from earlier, stable hours.</p>
    {select('Portal signal', ['Test time', 'Failure fraction'], fraction, setFraction)}
    {select('Chart type', ['I-MR', 'p-chart'], pChart, setPChart)}
    {fraction ? <label className="block">Noon audit size · {n} submissions
      <input type="range" min="300" max="900" step="50" value={n} aria-label="Noon audit size"
        onChange={e => setN(Number(e.target.value))} className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label> : <label className="block">Noon test time · {time} seconds
      <input type="range" min="5" max="13" step="0.5" value={time} aria-label="Noon test time"
        onChange={e => setTime(Number(e.target.value))} className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label>}
    <output className="block font-semibold tabular-nums" aria-live="polite">
      {fraction !== pChart
        ? fraction
          ? 'At noon, 30 of ' + n + ' failed. I-MR would ignore changing audit sizes. Try a p-chart.'
          : 'A single time of ' + time + ' seconds has no pass/fail denominator. Try I-MR.'
        : fraction
          ? '30 of ' + n + ' failed (' + rates[3].toFixed(2) + '%). ' +
            (rates[3] > limit ? 'Above' : 'Within') + ' the upper limit of ' + limit.toFixed(2) + '%.'
          : 'Noon change from 10.5 seconds is ' + ranges[2] + ' seconds in magnitude. ' +
            (ranges[2] > rangeLimit ? 'The moving range exceeds its limit.' :
              time > timeLimit ? 'The individual time exceeds its limit.' : 'Both values are within limits.')}
    </output>
    {fraction === pChart && <>
      <p>Dashed lines show control limits. A ring marks a point outside them. Investigate the cause before drawing conclusions.</p>
      {fraction ? <>
        <Plot title="Failed submissions · baseline 5%" series={rates} center={5} max={11} unit="%"
          limits={sizes.map(size => [5 - percentMargin(size), 5 + percentMargin(size)])} />
        <p>Audit sizes run 300, 400, 200 and {n}. Keep 30 failures at noon and try 300 submissions. The limits widen as the sample shrinks.</p>
      </> : <>
        <Plot title="Individual times · limits 5–11 s" series={times} center={8} max={14} unit=" s"
          limits={times.map(() => [5, timeLimit])} />
        <Plot title="Moving ranges · limits 0–3.69 s" series={ranges} center={averageRange} max={6} unit=" s"
          limits={ranges.map(() => [0, rangeLimit])} />
        <p>Try 6 seconds at noon. Even a faster response can make the change between consecutive tests unusually large.</p>
      </>}
    </>}
  </section>;
}

// Layered defenses and gaps, adapted to four fictional appeals test records.
// https://psnet.ahrq.gov/primer/systems-approach
// Each listed check catches its specified condition in this simulation only.
const checks = [
  ['Receipt match', 'Compare every submission with the receipt log.'],
  ['Queue alert', 'Flag overdue cases that appear in the queue.'],
  ['Duplicate check', 'Flag a second copy of the same letter.'],
];
const failures = [
  { name: 'Lost before queuing, no receipt', caughtBy: [0] },
  { name: 'Overdue in queue, no receipt', caughtBy: [0, 1] },
  { name: 'Overdue in queue, receipt issued', caughtBy: [1] },
  { name: 'Second copy of a letter', caughtBy: [2] },
];

export function SafeguardModel() {
  const [active, setActive] = useState([false, true, false]);
  const first = failures.map(f => f.caughtBy.find(i => active[i]));
  const missed = first.filter(i => i === undefined).length;
  return <section className="min-w-0 space-y-3 rounded-lg bg-bg-base p-3 text-sm sm:p-4">
    <h3 className="text-lg font-semibold">which appeals get through?</h3>
    <p>Try to catch the lost appeal without losing the overdue cases. Toggle each check and follow four simulated errors from left to right.</p>
    <fieldset className="min-w-0">
      <legend className="font-semibold">Active checks</legend>
      {checks.map(([name, detail], i) => <label key={name} className="flex min-h-[44px] items-start gap-2 py-2">
        <input type="checkbox" aria-label={name} checked={active[i]} className="mt-[2px] h-[20px] w-[20px] shrink-0 accent-accent-jargon-hi"
          onChange={() => setActive(old => old.map((on, j) => i === j ? !on : on))} />
        <span><strong>{i + 1}. {name}</strong><span className="block">{detail}</span></span>
      </label>)}
    </fieldset>
    <output className="block font-semibold" aria-live="polite">
      {missed} of 4 simulated errors get through. {first[0] === undefined
        ? 'The queue cannot flag a case it never received.'
        : first[1] === 0 && active[1] ? 'Two checks cover the second case. The first catches it early.'
        : 'Compare the missing receipt with the overdue case that has a receipt.'}
    </output>
    <ol className="space-y-3">
      {failures.map((f, row) => {
        const stop = first[row];
        return <li key={f.name}>
          <p>{f.name}</p>
          <div aria-hidden="true" className="my-1 grid grid-cols-3 gap-1 text-center">
            {checks.map(([name], i) => <span key={name} className={'rounded-md border border-border-default py-1 ' +
              (i === stop ? 'bg-accent-jargon-lo font-semibold' : '')}>
              {i + 1} {stop !== undefined && i > stop ? '—' : !active[i] ? 'off' : i === stop ? 'stop' : 'pass'}
            </span>)}
          </div>
          <strong>{stop === undefined ? 'Gets through' : 'Caught by ' + checks[stop][0]}</strong>
        </li>;
      })}
    </ol>
    <p>Each row ends at its first catch. A dash means the next check was never reached. Catching all four examples leaves other failure modes untested.</p>
  </section>;
}
