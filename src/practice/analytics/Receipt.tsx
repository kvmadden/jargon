import { useState } from 'react';
import { Check, Choices, Range } from './shared';

const ink = 'var(--accent-jargon-hi)';

export function Receipt() {
  const [delay, setDelay] = useState(40);
  const [stop, setStop] = useState(0);
  // 20 requests. Acknowledgment time is the last step after intake.
  const intake = [0, 3, 5, 6, 8, 9, 12, 13, 16, 17, 18, 19, 23, 24, 26, 27, 31, 32, 35, 45];
  const times = intake.map(n => n + [0, delay, 70][stop]);
  const met = times.filter(n => n <= 60).length;
  const x = (n: number) => 12 + 2.3 * n;
  const labels = ['logged', 'receipt delivered', 'decision sent'];
  return <>
    <p>“i submitted the appeal. did anybody get it?” the team promises a receipt within one hour for at least 95% of requests. pick the event that stops the clock.</p>
    <Choices label="stop the clock when" options={labels} value={stop} onChange={setStop} />
    <figure>
      <svg viewBox="0 0 300 180" className="mx-auto block w-full max-w-md" fill="currentColor" fontSize="14"
        role="img" aria-label={labels[stop] + '. ' + met + ' of 20 within one hour. Times in minutes ' + times.join(', ')}>
        <rect x="6" y="27" width={x(60) - 6} height="121" rx="6" fill={ink} opacity=".13" />
        <text x="10" y="17">within 1 hour</text>
        <text x="286" y="17" textAnchor="end">over 1 hour</text>
        <path d="M150 22 V150" stroke="currentColor" strokeDasharray="3 3" />
        {times.map((n, i) => <g key={i} className="motion-safe:transition-transform motion-safe:duration-500"
          style={{ transform: 'translate(' + x(n) + 'px,' + (41 + (i % 5) * 23) + 'px)' }}>
          {n <= 60 ? <circle r={5} fill={ink} /> :
            <path d="M-5 -5 L5 5 M-5 5 L5 -5" stroke="currentColor" strokeWidth="2.5" />}
        </g>)}
        {[0, 30, 60, 90, 120].map(t => <text key={t} textAnchor="middle" x={x(t)} y="169">{t}</text>)}
      </svg>
      <figcaption className="text-sm text-text-secondary">minutes from submission · each mark is one appeal. crosses missed the hour.</figcaption>
    </figure>
    {stop === 1 && <Range label="delay after logging" value={delay} min={0} max={60} step={5} display={delay + ' min'} onChange={setDelay} />}
    <p aria-live="polite"><strong>{met} of 20 · {met * 5}%.</strong> {stop === 0
      ? 'the dashboard looks great. a timestamp in our system tells the patient nothing.'
      : stop === 2 ? 'a decision answers a different question. a person can get a timely receipt and wait longer for a decision.'
      : 'each 5-minute reduction moves every receipt left. the slowest request may still miss the deadline.'}</p>
    <Check question="what’s the longest fixed delay that still meets the patient-facing target?"
      pass={stop === 1 && met >= 19 && delay === 25}
      hint="measure the message the patient gets. you can miss one of twenty. watch the second-slowest receipt."
      why="the second-slowest request takes 35 minutes to log. add 25 to reach exactly 60. one request takes 70 minutes, leaving 19 on time." />
  </>;
}
