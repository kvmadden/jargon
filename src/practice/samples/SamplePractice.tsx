import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { samplesByTopic } from './cases';
import type { Sample } from '../../lib/demo-links';

type Props = { topic: Sample; onExit: () => void };
type Turn = { index: number; choice: number; unsure: boolean };

export function SamplePractice({ topic, onExit }: Props) {
  const items = samplesByTopic[topic];
  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState(() => items.map((_, i) => i));
  const [record, setRecord] = useState<Turn[]>([]);
  const [pick, setPick] = useState<number>();
  const [unsure, setUnsure] = useState(false);
  const index = queue[record.length];
  const q = items[index];
  const review = record.filter(t => t.unsure || t.choice !== items[t.index].answer);
  const correct = record.filter(t => t.choice === items[t.index].answer).length;
  const heading = useRef<HTMLHeadingElement>(null);
  const outcome = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    if (round || record.length) heading.current?.closest('main')?.scrollIntoView?.({ block: 'start' });
  }, [round, record.length]);
  useLayoutEffect(() => {
    if (pick === undefined) return;
    const el = outcome.current;
    el?.focus({ preventScroll: true });
    if (el) el.scrollIntoView?.({ block: el.offsetHeight > window.innerHeight - 40 ? 'start' : 'nearest' });
  }, [pick]);

  function advance() {
    if (pick === undefined) return;
    setRecord([...record, { index, choice: pick, unsure }]);
    setPick(undefined);
    setUnsure(false);
  }

  const order = q?.choices.map((_, i) => (i + round) % q.choices.length);
  const done = pick !== undefined;
  return <>
    <div className="sample-heading">
      <p className="sample-label">{topic} · {round ? 'review' : 'practice'}{q && ' · ' + (record.length + 1) + ' / ' + queue.length}</p>
      <h1 ref={heading} tabIndex={-1}>{q ? 'Your turn' : 'How it went'}</h1>
    </div>
    {q ? <section aria-label="practice question" className="sample-task">
      <p>{q.prompt}</p>
      {q.evidence && <dl className="sample-data">
        {q.evidence.map(([label, value]) => <div key={label}>
          <dt>{label}</dt><dd>{value}</dd>
        </div>)}
      </dl>}
      <h2>{q.ask}</h2>
      <div className="sample-answers">
        {order.map((i, pos) => <button key={i} type="button" disabled={done}
          data-result={!done ? undefined : q.answer === i ? 'correct' : pick === i ? 'miss' : undefined}
          aria-pressed={pick === i} onClick={() => setPick(i)}>
          <span aria-hidden="true">{done && q.answer === i ? <Check size={18} /> : pick === i ? <X size={18} /> : 'ABCD'[pos]}</span>
          <span>{q.choices[i][0]}
            {done && q.answer === i && <span className="sr-only"> · correct answer</span>}
            {pick === i && <span className="sr-only"> · your choice</span>}
          </span>
        </button>)}
      </div>
      {pick === undefined ?
        <label className="sample-flag">
          <input type="checkbox" checked={unsure} onChange={e => setUnsure(e.currentTarget.checked)} />
          Review this even if I’m right
        </label> :
        <div className="sample-feedback" ref={outcome} tabIndex={-1}>
          <div role="status">
            <h3>{pick === q.answer ? 'Correct' : 'Check the difference'}</h3>
            {pick !== q.answer && <p>{q.choices[pick][1]}</p>}
            {pick !== q.answer && <p><strong>{q.choices[q.answer][0]}</strong></p>}
            <p>{q.choices[q.answer][1]}</p>
          </div>
          <button type="button" className="sample-primary" onClick={advance}>
            {record.length + 1 < queue.length ? 'Next case' : 'See results'} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>}
    </section> : <section className="sample-task" aria-label="practice results">
      <h2>{correct} of {queue.length} correct {round ? 'on this review' : 'on the first try'}</h2>
      {review.length ? <>
        <p>{review.length} {review.length === 1 ? 'case' : 'cases'} to revisit, including any you marked for review.</p>
        <button type="button" className="sample-primary" onClick={() => {
          setRound(round + 1);
          setQueue(review.map(t => t.index));
          setRecord([]);
        }}><RotateCcw aria-hidden="true" size={18} /> Review these cases</button>
      </> : <p>You finished this sample. Try another topic below.</p>}
    </section>}
    <button className="sample-link" type="button" onClick={onExit}>← back to the example</button>
  </>;
}
