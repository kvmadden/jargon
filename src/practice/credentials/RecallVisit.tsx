import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, Check, RotateCcw } from 'lucide-react';
import { answerRound, dayLabel, dueDay, localDay } from '../recall';
import { sections } from './catalog';
import type { Review } from './later';
import { saveMark, type Mark, type SaveNotice } from './saves';
import { ReadingSources } from './ReadingMenu';

type Props = { user: string; review: Review; mark: Mark; done: () => void };
export function RecallVisit({ user, review, mark, done }: Props) {
  const [shown, reveal] = useState(false);
  const [result, grade] = useState<string | null>(null);
  const [notice, report] = useState<SaveNotice>('saved');
  const [id, prompt, answer] = review.card;
  const page = sections[review.track].find((c) => c.card.id === id)!.card;
  const title = useRef<HTMLHeadingElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView?.({ block: 'start' });
  }, []);
  useEffect(() => {
    if (shown) {
      foot.current?.focus({ preventScroll: true });
      foot.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [shown, result]);
  function record(held: boolean) {
    const today = localDay(Date.now());
    const next = answerRound(review.state, held, today);
    if (next === review.state) {
      grade('The clock changed. This review is still pending.');
      return;
    }
    const status = saveMark(
      user,
      review.track,
      { ...mark, rounds: { ...mark.rounds, [review.key]: next } },
      mark,
      true,
    );
    report(status);
    if (status === 'saved')
      grade(
        next.left.length
          ? 'Next check for this chapter · ' + dayLabel(dueDay(next))
          : 'All three reviews for this chapter are complete.',
      );
    else grade('Your answer was not saved.');
  }
  return (
    <section className="lr lr-learn">
      <header className="lr-bar">
        <button type="button" onClick={done}>
          <ChevronLeft size={19} aria-hidden="true" />
          Study paths
        </button>
        <h1>{review.track} · recall</h1>
      </header>
      <article className="lr-memory">
        <h2 ref={title} tabIndex={-1}>
          {prompt}
        </h2>
        {!shown ? (
          <>
            <p>Answer in your own words. No timer.</p>
            <button type="button" className="lr-go" onClick={() => reveal(true)}>
              See the answer
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          </>
        ) : (
          <div className="lr-memory-response" ref={foot} tabIndex={-1}>
            <p>{answer}</p>
            {result ? (
              <>
                <p role="status">{result}</p>
                {notice !== 'saved' ? (
                  <p role="alert">
                    {notice === 'temporary'
                      ? 'Storage is unavailable. This check remains due.'
                      : 'Your progress changed in another tab. The newer bookmark is safe.'}
                  </p>
                ) : null}
                <button className="lr-go" type="button" onClick={done}>
                  Back to study paths
                  <ArrowRight size={19} />
                </button>
              </>
            ) : (
              <>
                <p className="lr-small">Did you know the answer and the reason before looking?</p>
                <div className="lr-rate">
                  <button type="button" onClick={() => record(false)}>
                    <RotateCcw size={18} aria-hidden="true" />I guessed or needed help
                  </button>
                  <button type="button" onClick={() => record(true)}>
                    <Check size={19} aria-hidden="true" />I knew both
                  </button>
                </div>
              </>
            )}
            <ReadingSources refs={page.refs} />
          </div>
        )}
      </article>
    </section>
  );
}
