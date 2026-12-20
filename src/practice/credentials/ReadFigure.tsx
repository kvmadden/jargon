import { useId, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Check, ScanSearch, X } from 'lucide-react';

export type Reading = { title: string; body: ReactNode };
export type ReadingProps = {
  parts: readonly Reading[];
  step: number | null;
  change: (step: number | null) => void;
  name?: string;
  label?: string;
};

// Same controls under every figure. The relevant label and the original figure
// remain in view, with a fresh plain-language explanation for each state.
export function ReadFigure({ parts, step, change, name = 'chart', label }: ReadingProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const id = useId();
  const stage = step === null ? undefined : parts[step];
  const last = step === parts.length - 1;
  const done = () => {
    change(null);
    requestAnimationFrame(() => ref.current?.focus({ preventScroll: true }));
  };
  return (
    <div className="jv-reader">
      <button
        type="button"
        ref={ref}
        className="jv-help"
        aria-expanded={!!stage}
        aria-controls={id}
        onClick={() => (stage ? done() : change(0))}
      >
        {stage ? <X aria-hidden="true" size={17} /> : <ScanSearch aria-hidden="true" size={18} />}
        {stage ? 'Close walkthrough' : (label ?? 'How to read this ' + name)}
      </button>
      <div id={id} hidden={!stage} className="jv-explain">
        {stage && step !== null ? (
          <>
            <div role="status" aria-atomic="true">
              <p className="jv-reading-title">
                <span>
                  {step + 1} / {parts.length}
                </span>{' '}
                {stage.title}
              </p>
              <p>{stage.body}</p>
            </div>
            <div className="jv-directions">
              <button type="button" className="jv-help" onClick={() => change(step - 1)} disabled={step === 0}>
                <ChevronLeft size={17} aria-hidden="true" />
                Back
              </button>
              <button type="button" className="jv-help" onClick={() => (last ? done() : change(step + 1))}>
                {last ? 'Got it' : 'Next step'}
                {last ? <Check size={17} aria-hidden="true" /> : <ChevronRight size={17} aria-hidden="true" />}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
