import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Check, CircleHelp, ScanSearch, X } from 'lucide-react';

export type Reading = { title: string; body: ReactNode };
export type ReadingProps = {
  parts: readonly Reading[];
  step: number | null;
  change: (step: number | null) => void;
  name?: string;
  label?: string;
  compact?: boolean;
  children?: (toggle: ReactNode) => ReactNode;
  panelId?: string;
};

// Same controls under every figure. The relevant label and the original figure
// remain in view, with a fresh plain-language explanation for each state.
export function ReadFigure({
  parts,
  step,
  change,
  name = 'chart',
  label,
  compact,
  children,
  panelId,
}: ReadingProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const note = useRef<HTMLDivElement>(null);
  // Only move for an explicit guide action when the note is outside the
  // viewport. Never drive touch/wheel scrolling or follow browser resize.
  useLayoutEffect(() => {
    const node = note.current;
    if (!compact || step === null || !node) return;
    const box = node.getBoundingClientRect();
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    if (box.top >= 0 && box.bottom <= viewport) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView?.({
      block: box.height >= viewport - 24 ? 'start' : 'nearest',
      behavior: reduced ? 'instant' : 'smooth',
    });
  }, [step, compact]);
  const defaultId = useId();
  const id = panelId ?? defaultId;
  const Icon = step !== null ? X : compact ? CircleHelp : ScanSearch;
  const actionLabel = compact ? 'Guide' : (label ?? 'How to read this ' + name);
  const closeLabel = compact ? 'Close' : 'Close walkthrough';
  const stage = step === null ? undefined : parts[step];
  const last = step === parts.length - 1;
  const progress = step === null ? null : step + 1 + ' / ' + parts.length;
  const done = () => {
    change(null);
    requestAnimationFrame(() => ref.current?.focus({ preventScroll: true }));
  };
  // Let a figure place the toggle beside its caption. The note stays
  // outside the chart so the grid can give it the space used by the answer.
  const toggle = (
    <button
      type="button"
      ref={ref}
      className="jv-help"
      aria-expanded={!!stage}
      aria-controls={id}
      aria-label={compact ? (stage ? 'Close guide' : 'Guide to this chart') : undefined}
      onClick={() => (stage ? done() : change(0))}
    >
      <Icon aria-hidden="true" size={compact || stage ? 17 : 18} />
      {stage ? closeLabel : actionLabel}
    </button>
  );
  return (
    <div className="jv-reader">
      {children ? children(toggle) : toggle}
      <div id={id} ref={note} hidden={!stage} className="jv-explain">
        {stage && step !== null ? (
          <>
            <div role="status" aria-atomic="true">
              <p className="jv-reading-title">
                {!compact && <span>{progress}</span>} {stage.title}
              </p>
              {compact ? (
                <p className="jv-read-copy">
                  <span>{stage.body}</span>
                  {/* Size the guide from its own text so Back and Next keep
                      their position when a different note is selected. */}
                  {parts.map(
                    ({ title, body }) =>
                      typeof body === 'string' && <span aria-hidden="true" key={title} data-fit={body} />,
                  )}
                </p>
              ) : (
                <p>{stage.body}</p>
              )}
            </div>
            <div className="jv-directions">
              <button
                type="button"
                className="jv-help"
                onClick={() => change(step - 1)}
                disabled={step === 0}
              >
                <ChevronLeft size={17} aria-hidden="true" />
                Back
              </button>
              {compact && <span>{progress}</span>}
              <button type="button" className="jv-help" onClick={() => (last ? done() : change(step + 1))}>
                {last ? 'Got it' : compact ? 'Next' : 'Next step'}
                {last ? (
                  <Check size={17} aria-hidden="true" />
                ) : (
                  <ChevronRight size={17} aria-hidden="true" />
                )}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
