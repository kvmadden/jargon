import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import './decision.css';

type Choices = readonly (readonly [label: string, feedback: string])[];

export function DecisionChoices({
  choices,
  order,
  onChoose,
}: {
  choices: Choices;
  order: readonly number[];
  onChoose: (index: number) => void;
}) {
  return (
    <div className="decision-choices">
      {order.map((i, position) => (
        <button key={i} type="button" onClick={() => onChoose(i)}>
          <span aria-hidden="true">{'ABCD'[position]}</span>
          <span>{choices[i]![0]}</span>
        </button>
      ))}
    </div>
  );
}

export function DecisionReview({
  choices,
  best,
  pick,
  previous = false,
  children,
}: {
  choices: Choices;
  best: number;
  pick: number;
  previous?: boolean;
  children?: ReactNode;
}) {
  return (
    <div role="status" aria-atomic="true" className="decision-review">
      {previous ? (
        <p>You answered an earlier version. Your original result is saved.</p>
      ) : (
        pick !== best && (
          <div>
            <h3>
              <X aria-hidden="true" size={16} />
              Your choice
            </h3>
            <p>{choices[pick]![0]}</p>
            <p>{choices[pick]![1]}</p>
          </div>
        )
      )}
      <div className="decision-best">
        <h3>
          <Check aria-hidden="true" size={16} />
          {!previous && pick === best ? 'Correct' : 'Best answer'}
        </h3>
        <p>{choices[best]![0]}</p>
        <p>{choices[best]![1]}</p>
      </div>
      {children}
    </div>
  );
}

// Preserve the current scroll position whenever the full explanation fits.
// On short screens show the start of a long explanation, never just its button.
export function showDecision(el: HTMLElement | null) {
  if (!el) return;
  el.focus({ preventScroll: true });
  const bounds = el.getBoundingClientRect();
  const viewport = window.visualViewport?.height ?? window.innerHeight;
  if (bounds.top < 12 || bounds.bottom > viewport - 12)
    el.scrollIntoView?.({ block: el.offsetHeight > viewport - 40 ? 'start' : 'nearest' });
}
