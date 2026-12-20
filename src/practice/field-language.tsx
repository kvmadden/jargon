import { useId, useRef, useState } from 'react';
import { fieldTerms } from './field-terms';
import type { CareId } from './study-path';
import { quiet } from './challenge';
import { IdentifierDecode } from './IdentifierDecode';
import { decodeIdentifier } from './decoder';

function newOrder() {
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [order[i], order[other]] = [order[other], order[i]];
  }
  return order;
}

function Terms({ id }: { id: CareId }) {
  const terms = fieldTerms[id];
  const [selected, setSelected] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [choice, setChoice] = useState<number>();
  const [finished, setFinished] = useState(false);
  const prompt = useRef<HTMLParagraphElement>(null);
  const feedback = useId();
  const practice = !!queue.length;
  const target = terms[queue[0] ?? selected];
  const solved = practice && choice === queue[0];

  function step(order: number[], complete = false) {
    setQueue(order);
    setChoice(undefined);
    setFinished(complete);
    prompt.current?.focus({ preventScroll: true });
    prompt.current?.scrollIntoView?.({ block: 'nearest' });
  }

  return <div className="space-y-3 pb-4 text-sm leading-relaxed">
    <p ref={prompt} tabIndex={-1} className="scroll-mt-[112px]" aria-live="polite">
      {practice ? <>
        <span className="block font-semibold text-accent-jargon-hi">which term fits? · {5 - queue.length} of 4</span>
        {target.example}
      </> : finished ? 'All four matched. Choose a term to look back at its example.' : 'Choose a term to see how it applies here.'}
    </p>
    <div role="group" aria-label={practice ? 'choose the matching term' : 'terms in this case'}
      className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {terms.map((entry, index) => {
        const active = index === (practice ? choice : selected);
        return <button key={entry.term} type="button" aria-pressed={active}
          aria-describedby={active ? feedback : undefined}
          className={'min-h-[44px] min-w-0 rounded-lg border px-3 py-2 text-left font-semibold ' +
            (active ? 'border-accent-jargon-hi bg-accent-jargon/[0.12] underline underline-offset-4' : 'border-border-default')}
          onClick={() => {
            if (practice) setChoice(index);
            else setSelected(index);
          }}>
          {entry.term}
        </button>;
      })}
    </div>
    <div aria-live="polite" id={feedback}>
      {(!practice || choice !== undefined) && <div className="space-y-1 border-l-2 border-accent-jargon-hi pl-3">
        {practice && <p className="font-semibold">{solved ? 'That fits.' : 'Try another term.'}</p>}
        <p><strong>{terms[choice ?? selected].term}</strong> · {terms[choice ?? selected].meaning}</p>
        {!practice && decodeIdentifier(terms[choice ?? selected].term) && <IdentifierDecode query={terms[choice ?? selected].term} />}
        {!practice && <p className="text-text-secondary">{target.example}</p>}
      </div>}
    </div>
    <div className="flex flex-wrap items-center gap-3">
      {!practice && <button className={quiet} type="button" onClick={() => step(newOrder())}>
        {finished ? 'practice again' : 'match four examples'}
      </button>}
      {solved && <button className={quiet} type="button" onClick={() => { setSelected(queue[0]); step(queue.slice(1), queue.length === 1); }}>
        {queue.length > 1 ? 'next example' : 'finish matching'}
      </button>}
      {practice && <button className="min-h-[44px] font-semibold text-accent-jargon-hi" type="button"
        onClick={() => step([])}>back to definitions</button>}
    </div>
  </div>;
}

export function FieldLanguage({ id }: { id: CareId }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  return <div className="max-w-2xl border-y border-border-default">
    <button type="button" className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-accent-jargon-hi"
      aria-controls={panel} aria-expanded={open} onClick={() => setOpen(!open)}>
      key terms · 4 examples <span aria-hidden="true" className="text-lg">{open ? '−' : '+'}</span>
    </button>
    <div hidden={!open} id={panel}>{open && <Terms key={id} id={id} />}</div>
  </div>;
}
