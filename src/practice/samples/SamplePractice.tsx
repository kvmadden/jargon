import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { DecisionChoices, DecisionReview, showDecision } from '../Decision';
import { samplesByTopic } from './cases';
import type { Sample } from '../../lib/demo-links';

type Props = { topic: Sample };
type Turn = { index: number; choice: number; unsure: boolean };

export function SamplePractice({ topic }: Props) {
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
    if (round || record.length) heading.current?.closest('.sample-root')?.scrollIntoView?.({ block: 'start' });
  }, [round, record.length]);
  useLayoutEffect(() => {
    if (pick !== undefined) showDecision(outcome.current);
  }, [pick]);

  function advance() {
    if (pick === undefined) return;
    setRecord([...record, { index, choice: pick, unsure }]);
    setPick(undefined);
    setUnsure(false);
  }

  const order = q?.choices.map((_, i) => (i + round) % q.choices.length);
  return <>
    {q ? <section aria-label="practice question" className="sample-task">
      <h1 className="sample-label sample-index" ref={heading} tabIndex={-1}>
        <span>{topic} · {round ? 'review' : 'practice'}</span>
        <span>{record.length + 1} / {queue.length}</span>
      </h1>
      <p>{q.prompt}</p>
      {q.evidence && <dl className="sample-data">
        {q.evidence.map(([label, value]) => <div key={label}>
          <dt>{label}</dt><dd>{value}</dd>
        </div>)}
      </dl>}
      <h2>{q.ask}</h2>
      {pick === undefined ? <div className="sample-response">
        <DecisionChoices choices={q.choices} order={order} onChoose={setPick} />
        <label className="sample-flag">
          <input type="checkbox" checked={unsure} onChange={e => setUnsure(e.currentTarget.checked)} />
          Review this even if I’m right
        </label>
      </div> :
        <div className="sample-feedback" ref={outcome} tabIndex={-1}>
          <DecisionReview choices={q.choices} best={q.answer} pick={pick} />
          <button type="button" className="sample-primary" onClick={advance}>
            {record.length + 1 < queue.length ? 'Next case' : 'See results'} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>}
    </section> : <section className="sample-task" aria-label="practice results">
      <h1 className="sample-label" ref={heading} tabIndex={-1}>{topic} · results</h1>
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
  </>;
}
