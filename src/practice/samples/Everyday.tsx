import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

// Compare a repeat with a new request, and a retry-aware desk with one
// that creates a ticket on every delivery. These are counterfactuals for
// the second attempt, never another side effect on top of the display.
const examples = [
  {
    label: 'elevator', start: 'call the elevator', repeat: 'press again', action: 'press', result: 'call',
    prompt: 'You’re on floor 3. Press Up to call the elevator.',
    first: 'Up is lit. What if you press it again before the elevator arrives?',
    compare: 'Change the second press', options: ['Up again', 'Down instead'],
    why: 'Up was already lit. Two presses left one call waiting.',
    other: 'Down asks for a different trip. Now both directions have a call waiting.',
    takeaway: 'Pressing Up again while it’s lit is idempotent. Repeating the same request leaves the same result.',
  },
  {
    label: 'shopping', start: 'simulate checkout', repeat: 'retry payment', action: 'attempt', result: 'charge',
    prompt: 'Pay for one order. This shop accepts each payment ID once.',
    first: 'The shop took payment #47. The receipt never reached you. Retry with #47.',
    compare: 'Change the retry', options: ['Same ID', 'New ID'],
    why: 'The shop recognizes #47 and returns the receipt without charging you again.',
    other: 'The shop sees #48 as a new purchase. It charges you again, even for the same amount.',
    takeaway: 'The retry is idempotent because the shop checks the ID before charging. A missing reply can hide a successful payment.',
  },
  {
    label: 'work orders', start: 'report the leak', repeat: 'resend report', action: 'attempt', result: 'ticket',
    prompt: 'Water is dripping from the ceiling. Send report #14 to maintenance.',
    first: 'The desk opened a ticket. Your connection dropped before the reply. Send #14 again.',
    compare: 'How should the desk handle repeats?', options: ['Match by ID', 'File each copy'],
    why: 'The desk finds #14 on file. It keeps the original ticket open.',
    other: 'The same report created two tickets. Even with an ID, filing every copy duplicates the work.',
    takeaway: 'Matching the ID makes this retry idempotent. Recording both attempts in a log is fine. Opening a second ticket changes the result.',
  },
];

export function Everyday({ onPractice }: { onPractice: () => void }) {
  const [index, choose] = useState(0);
  const [count, setCount] = useState(0);
  const [other, change] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const example = useRef<HTMLElement>(null);
  const row = examples[index];
  const complete = count === 2;
  const effects = other ? 2 : count ? 1 : 0;
  useLayoutEffect(() => {
    if (!complete || !example.current || !next.current) return;
    const bounds = example.current.getBoundingClientRect();
    // On a short or enlarged screen, keep the comparison in view before its CTA.
    if (next.current.getBoundingClientRect().bottom - bounds.top + 16 > window.innerHeight) {
      example.current.scrollIntoView?.({ block: 'start' });
    } else {
      next.current.scrollIntoView?.({ block: 'nearest' });
    }
  }, [complete]);
  function restart(i: number) {
    choose(i);
    setCount(0);
    change(false);
  }
  return <>
    <div role="group" aria-label="pick a familiar example" className="sample-switch">
      {examples.map(({ label }, i) => <button type="button" key={label} aria-pressed={i === index}
        onClick={() => { if (index !== i) restart(i); }}>{label}</button>)}
    </div>
    <section ref={example} aria-label={row.label} className="sample-example">
      <p>{complete ? row.compare : count ? row.first : row.prompt}</p>
      {complete && <div role="group" aria-label={row.compare} className="sample-switch">
        {row.options.map((option, i) => <button key={option} type="button" aria-pressed={Number(other) === i}
          onClick={() => change(!!i)}>{option}</button>)}
      </div>}
      <div role="status" aria-atomic="true">
        <div className="sample-counts">
          <span><b>{count}</b>{' '}{row.action}{count !== 1 && (row.action === 'press' ? 'es' : 's')}</span>
          <svg width="64" height="48" viewBox="0 0 64 48" aria-hidden="true" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <g opacity={count ? 1 : .35}>
              <path d={other ? 'M6 12H58m-6 -6 6 6-6 6' : 'M6 12C32 12 21 24 43 24H58m-6 -6 6 6-6 6'} />
              <circle cx="6" cy="12" r="3" fill="currentColor" />
            </g>
            <g opacity={complete ? 1 : .25}>
              <path d={other ? 'M6 36H58m-6 -6 6 6-6 6' : 'M6 36C32 36 21 24 43 24'} />
              <circle cx="6" cy="36" r="3" fill="currentColor" />
            </g>
          </svg>
          <span><b>{effects}</b>{' '}{row.result}{effects !== 1 && 's'}</span>
        </div>
        {complete && <p className="sample-note">{other ? row.other : row.why}</p>}
      </div>
      {complete ? <>
        <p className="sample-rule">{row.takeaway}</p>
        <button ref={next} type="button" className="sample-primary" onClick={onPractice}>
          check my understanding <ArrowRight size={18} aria-hidden="true" />
        </button>
        <button className="sample-link" type="button" onClick={() => restart(index)}>start over</button>
      </> : <button className="sample-primary" type="button"
        onClick={() => setCount(count + 1)}>{count ? row.repeat : row.start}</button>}
    </section>
  </>;
}
