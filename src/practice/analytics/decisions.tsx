import { useState } from 'react';
import { Check, Choices, Range } from './shared';

const pilots = [
  [12, 92, 3, 'a floater covers the opening rush. check the afternoon waits before extending morning coverage.'],
  [7, 97, 9, 'the fastest line leaves nine people with questions. the balancing measure catches that trade-off.'],
  [9, 88, 4, 'one person handles checkout and another takes questions. track the staffing cost in the next trial.'],
  [8, 78, 6, 'the line moves faster when the team offers callbacks. check who actually got a call.'],
] as const;

export function Speed() {
  const [pilot, setPilot] = useState(0);
  const [wait, script, unresolved, insight] = pilots[pilot];
  const measures = [
    { name: 'outcome · median wait', value: wait, goal: 10, max: 18, unit: ' min', higher: false },
    { name: 'process · script used', value: script, goal: 85, max: 100, unit: '%', higher: true },
    { name: 'balancing · patients with open questions', value: unresolved, goal: 4, max: 12, unit: '%', higher: false },
  ];
  return <>
    <p>four teams try a shorter pickup script with 100 patients each. can we cut the wait and still answer questions?</p>
    <Choices label="pickup pilot" options={['morning float', 'rush lane', 'split roles', 'call later']}
      value={pilot} onChange={setPilot} />
    <div className="space-y-4 rounded-xl bg-bg-base p-3 text-sm">
      {measures.map(({ name, value, goal, max, unit, higher }) => {
        const hit = higher ? value >= goal : value <= goal;
        return <div key={name}>
          <p className="font-medium">{name}</p>
          <div className="flex justify-between gap-2 tabular-nums">
            <span className="text-text-secondary">target {higher ? '≥' : '≤'} {goal}{unit}</span>
            <strong className={hit ? 'text-accent-jargon-hi' : ''}>{value}{unit} · {hit ? 'met' : 'missed'}</strong>
          </div>
          <div aria-hidden="true" className="relative mt-2 h-2 rounded-full bg-accent-jargon/[0.14]">
            <div className="h-full rounded-full bg-current text-accent-jargon-hi" style={{ width: 100 * value / max + '%' }} />
            <div className="absolute -top-1 h-4 border-l-2 border-dashed border-current" style={{ left: 100 * goal / max + '%' }} />
          </div>
        </div>;
      })}
    </div>
    <p aria-live="polite">{insight}</p>
    <Check question="which pilot meets all three targets?" pass={wait <= 10 && script >= 85 && unresolved <= 4}
      hint="only script use should be high. look for fewer minutes and fewer unanswered questions."
      why="split roles cleared all three targets. repeat the test across shifts before expanding it." />
  </>;
}

export function Mix() {
  const [share, setShare] = useState(50);
  const a = 2 * share;
  const b = 200 - a;
  const timelyA = a * 85 / 100;
  const timelyB = b * 45 / 100;
  const rate = (timelyA + timelyB) / 2;
  const x = (percent: number) => 68 + (percent - 40) * 2.7;
  return <>
    <p>last month each site served 100 patients. both timely pickup rates fell five percentage points. move this month’s 200 patients between sites.</p>
    <Range label="site A’s share" min={10} max={90} step={10} value={share} display={share + '%'} onChange={setShare} />
    <div className="flex justify-between text-sm tabular-nums"><span>A · {a} patients</span><span>B · {b} patients</span></div>
    <div className="h-3 overflow-hidden rounded-full bg-accent-jargon/[0.14]" aria-hidden="true">
      <div className="h-full bg-current text-accent-jargon-hi" style={{ width: share + '%' }} />
    </div>
    <svg viewBox="0 0 316 146" className="mx-auto w-full max-w-md" role="img"
      aria-label={`timely pickups. A fell from 90% to 85%, B from 50% to 45%. district went from 70% to ${rate}%.`}>
      <g fontSize="13" fill="currentColor">
        <text x="2" y="14">timely pickup</text><text x="314" y="14" textAnchor="end">last month → now</text>
        {[90, 50, 70].map((before, i) => {
          const now = [85, 45, rate][i];
          const y = 39 + i * 36;
          return <g key={before} fontWeight={i === 2 ? 700 : 400}>
            <text x="2" y={y + 4}>{['site A', 'site B', 'district'][i]}</text>
            <line x1={x(40)} x2={x(90)} y1={y} y2={y} stroke="currentColor" opacity=".25" />
            <line x1={x(before)} x2={x(now)} y1={y} y2={y} stroke="var(--accent-jargon-hi)" strokeWidth="3" />
            <circle cx={x(before)} cy={y} r="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx={x(now)} cy={y} r="5" fill="var(--accent-jargon-hi)" />
            <text x="314" y={y + 4} textAnchor="end">{before}% → {now}%</text>
          </g>;
        })}
        <text x={x(40)} y="140" textAnchor="middle">40%</text><text x={x(90)} y="140" textAnchor="middle">90%</text>
      </g>
    </svg>
    <p aria-live="polite">{timelyA} timely pickups at A plus {timelyB} at B gives {rate}% overall. {rate > 70
      ? 'that reversal is Simpson’s paradox. more patients went to the higher-performing site.'
      : 'give site A more weight and watch the district rate move while the site rates hold steady.'}</p>
    <Check question="can you get the district to 77%?" pass={rate === 77}
      hint="you need 154 timely pickups. shift more patients to site A."
      why="136 + 18 = 154. keeping last month’s equal weights gives (85% + 45%) ÷ 2 = 65%, revealing the decline." />
  </>;
}

export function Runs() {
  const [last, setLast] = useState(22);
  const waits = [21, 18, 22, 20, 19, 16, 17, 18, 19, last];
  const shift = waits.slice(-6).every(n => n < 20);
  const start = shift ? 4 : 5;
  const x = (i: number) => 14 + 32 * i;
  const y = (value: number) => 84 - (value - 20) * 9;
  return <>
    <p>the baseline median wait is 20 minutes. move the last point to switch between a shift and a trend.</p>
    <svg viewBox="0 0 316 184" role="img" className="mx-auto w-full max-w-md"
      aria-label={`weekly waits in minutes. ${waits.join(', ')}. median 20.`}>
      <text x="3" y="14" fill="currentColor" fontSize="13">dashed line · median 20 min</text>
      <path d={`M3 ${y(20)} H313`} stroke="currentColor" strokeDasharray="4 4" opacity=".65" />
      <polyline points={waits.map((n, i) => x(i) + ',' + y(n)).join(' ')} stroke="currentColor" strokeWidth="2" fill="none" />
      <polyline points={waits.slice(start).map((n, i) => x(i + start) + ',' + y(n)).join(' ')}
        stroke="var(--accent-jargon-hi)" strokeWidth="3" fill="none" />
      {waits.map((n, i) => <g key={i} fill={i >= start ? 'var(--accent-jargon-hi)' : 'currentColor'}>
        <circle cx={x(i)} cy={y(n)} r={i === 9 ? 6 : 4} />
        <text x={x(i)} y={y(n) + (n < 20 ? 19 : -10)} fontSize="13" textAnchor="middle">{n}</text>
      </g>)}
      <path d={`M${x(start)} 162 v4 H${x(9)} v-4`} fill="none" stroke="var(--accent-jargon-hi)" strokeWidth="2" />
      <text x={(x(start) + x(9)) / 2} y="181" fill="currentColor" textAnchor="middle" fontSize="13">{shift ? '6 below 20' : '5 rising'}</text>
    </svg>
    <Range label="week 10 wait" value={last} min={14} max={26} display={last + ' min'} onChange={setLast} />
    <p aria-live="polite">{shift
      ? 'shift. six waits in a row fall below the median. they can zigzag and still count.'
      : 'trend. five waits rise in a row. a point on the median counts for direction but is skipped when counting a shift.'}</p>
    <Check question="what’s the highest whole-minute wait that gives a six-point shift below 20?" pass={last === 19}
      hint="get as close to the dashed line as possible while staying under it."
      why="19 gives six below the line. the two 19s count as one value for a trend, leaving just four rising points." />
  </>;
}
