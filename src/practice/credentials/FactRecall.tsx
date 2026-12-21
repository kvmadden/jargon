import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft } from 'lucide-react';
import type { Track } from './packs';
import type { Reading } from './reader';
import { PronounceButton } from '../../components/pronounce-button';
import { showDecision } from '../Decision';
import './fact-recall.css';

type Props = {
  card: Reading;
  track: Track;
  start: number;
  close: () => void;
};

// This is a chance to retrieve an answer. Revealing it earns no credit and
// never changes a bookmark, a due date or an earlier assessment result.
export function FactRecall({ card, track, start, close }: Props) {
  const [index, setIndex] = useState(0);
  const [shown, reveal] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const textId = useId();
  const count = card.facts.length;
  const [name, detail, question] = card.facts[(start + index) % count]!;
  const last = index === count - 1;

  useLayoutEffect(() => {
    if (shown) {
      showDecision(answer.current);
    } else {
      heading.current?.focus({ preventScroll: true });
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [index, shown]);

  return (
    <section
      className="lr-recall"
      aria-label="Self-test"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <div className="lr-recall-nav">
        <button type="button" className="lr-inline" aria-label="Back to lesson" onClick={close}>
          <ChevronLeft size={20} aria-hidden="true" /> <span>Back to lesson</span>
        </button>
        <span aria-label={track + ', question ' + (index + 1) + ' of ' + count}>
          {track} · {index + 1} / {count}
        </span>
        <PronounceButton
          key={String(index) + '-' + shown}
          label={shown ? 'Hear question and answer' : 'Hear question'}
          className="lr-say"
          text={shown ? [question, name, detail].join(' ') : question!}
        />
      </div>
      <h1 ref={heading} tabIndex={-1}>
        {question}
      </h1>
      {shown ? (
        <div
          className="lr-recall-solution"
          ref={answer}
          tabIndex={-1}
          role="group"
          aria-label="Answer"
          aria-describedby={textId}
        >
          <div id={textId}>
            <h2>{name}</h2>
            <p>{detail}</p>
          </div>
          <button
            className="lr-go"
            type="button"
            onClick={() => {
              if (last) close();
              else {
                setIndex(index + 1);
                reveal(false);
              }
            }}
          >
            {last ? (
              <>
                Finish <Check size={20} aria-hidden="true" />
              </>
            ) : (
              <>
                Next question <ArrowRight size={20} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="lr-recall-prompt">
          <p>Try answering in your own words.</p>
          <button className="lr-go" type="button" onClick={() => reveal(true)}>
            Show answer <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
