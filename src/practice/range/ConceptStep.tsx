import { useState } from 'react';
import { VisualDiagram, type VisualNodeState } from '../../components/visual-diagram';
import { scenarioForTermId } from '../../lib/scenario-content';
import { getTranscript } from '../../lib/transcript-content';
import { visualForTermId } from '../../lib/visual-content';

const button = 'min-h-[48px] rounded-lg border border-border-default px-3 py-2 text-left font-medium';
const selected = ' border-accent-jargon-hi bg-accent-jargon/[0.16] text-accent-jargon-hi';
const orderOf = (n: number, seed: string) => {
  const ids = Array.from({ length: n }, (_, i) => i);
  let state = Array.from(seed).reduce((x,c) => Math.imul(x ^ c.charCodeAt(0), 16777619), 2166136261);
  for (let i = n - 1; i > 0; --i) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(state / 4294967296 * (i + 1));
    [ids[i],ids[j]] = [ids[j],ids[i]];
  }
  return ids;
};

type Props = {
  more?: React.ReactNode; advanceLabel?: string;
  id: string; count: number; offset: number; retry: boolean; single: boolean;
  onDone: (retry: boolean) => void; onNext: () => void;
};

// The term is hidden until the decision. Even when practicing a single
// concept, the next turn asks for a different kind of evidence.
export function ConceptStep({ more, advanceLabel, id, count, offset, retry, single, onDone, onNext }: Props) {
  const [pick, setPick] = useState<number>();
  const [unsure, setUnsure] = useState(false);
  const [placed, setPlaced] = useState<number[]>([]);
  const scene = scenarioForTermId(id)!;
  const chat = getTranscript(id)!;
  const spec = visualForTermId(id)!;
  const mode = (offset + count) % 3;
  const isMap = mode === 1;
  const ordering = isMap && spec.interaction === 'order';
  const target = spec.nodes.findIndex(n => n.termId === id);
  const card = mode === 0 ? scene : chat;
  const correct = isMap ? target : card.correctIndex;
  const done = pick !== undefined;
  const order = orderOf(isMap ? spec.nodes.length : 4, id + '/' + count);
  const fixed = ordering && spec.kind === 'cycle' ? [0] : [];
  const available = order.filter(i => !fixed.includes(i));
  // A cycle supplies its first step. Removing it from a shuffled array can
  // leave the rest in the exact sequence being tested.
  if (ordering && available.length > 1 && available.every((node, i) => node === fixed.length + i)) {
    available.push(available.shift()!);
  }
  const attempt = [...fixed, ...placed];
  const isRight = ordering ? attempt.every((n,i) => n === i) : pick === correct;
  const states: Record<string, VisualNodeState> = {};
  spec.nodes.forEach((n,i) => {
    if (ordering && !done && i >= fixed.length) states[n.id] = 'slot';
    else if (done && ordering) states[n.id] = attempt[i] === i ? 'right' : 'wrong';
    else if (done && i === target) states[n.id] = 'right';
    else if (done && isMap && i === pick) states[n.id] = 'wrong';
  });
  const commit = (i: number) => {
    if (done) return;
    setPick(i);
    onDone(unsure || (ordering ? !isRight : i !== correct));
  };
  const answer = ordering ? spec.nodes.map(n => n.label).join(' → ')
    : isMap ? spec.nodes[target].label : card.options[correct];
  return <div className="space-y-3 pb-3 [overflow-wrap:anywhere]">
    <p className="text-sm text-text-secondary">{retry ? 'another look' : 'word practice'} · {isMap
      ? ordering ? 'put it in order' : 'tap the diagram' : mode === 0 ? 'make the call' : chat.contextLabel}</p>
    <p className="whitespace-pre-line rounded-xl bg-bg-base p-3 font-medium leading-relaxed">{isMap
      ? ordering ? spec.title + '. Pick the steps in sequence' + (fixed.length ? ' after step 1.' : '.')
        : spec.nodes[target].clue
      : mode === 0 ? scene.prompt : chat.snippet}</p>
    {isMap && <VisualDiagram spec={spec} states={states} disabled={done}
      onNodeTap={ordering ? undefined : node => commit(spec.nodes.findIndex(n => n.id === node))} />}
    {ordering && !done && <>
      <p aria-live="polite" className="min-h-[44px] border-l-2 border-accent-jargon pl-3 text-sm">
        {attempt.map(i => spec.nodes[i].label).join(' → ') || 'your order'}
      </p>
      <div className="flex flex-wrap gap-2">
        {available.map(i =>
          <button key={i} className={button + ' disabled:opacity-40'} type="button" disabled={placed.includes(i)}
            onClick={() => setPlaced([...placed, i])}>{spec.nodes[i].label}</button>)}
        <button className={button} type="button" disabled={!placed.length} onClick={() => setPlaced(placed.slice(0,-1))}>undo</button>
        <button className={button + selected + ' disabled:opacity-40'} type="button" disabled={attempt.length !== order.length}
          onClick={() => commit(0)}>check order</button>
      </div>
    </>}
    {!isMap && <div className="grid gap-2">{order.map((i, index) =>
      <button key={i} type="button" className={button + (done && i === correct ? selected : '')}
        disabled={done} aria-pressed={pick === i} onClick={() => commit(i)}>
        <span className="mr-2 font-mono text-accent-jargon-hi">{'ABCD'[index]}</span>
        {card.options[i]}{done && i === pick ? ' · your pick' : ''}
      </button>)}</div>}
    {!done ? <label className="flex min-h-[44px] items-center gap-2 text-sm text-text-secondary">
      <input type="checkbox" checked={unsure} onChange={e => setUnsure(e.target.checked)} />guessing · revisit this
    </label> : <>
      <div role="status" className="space-y-2 leading-relaxed">
        <p className="text-accent-jargon-hi"><strong>{isRight ? 'yes' : 'best fit'} · {answer}</strong></p>
        {ordering && !isRight && <p className="text-sm">you chose {attempt.map(i => spec.nodes[i].label).join(' → ')}</p>}
        <p>{mode === 0 ? scene.why : isMap ? spec.caption : spec.nodes[target]?.clue ?? spec.caption}</p>
        {!isMap && <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-accent-jargon-hi">see the connection</summary>
          <VisualDiagram spec={spec} states={states} />
          <p className="text-sm text-text-secondary">{spec.caption}</p>
        </details>}
        {(!isRight || unsure) && <p className="text-sm text-text-secondary">marked for another look in a different format</p>}
      </div>
      {more}
      <button className={button + selected} type="button" onClick={onNext}>{advanceLabel ?? (single ? 'another way →' : 'next word →')}</button>
    </>}
  </div>;
}
