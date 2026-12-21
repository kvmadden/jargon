import { useMemo, useRef, useState } from 'react';
import type { TermRow } from '../lib/database.types';
import { PATH_META } from '../lib/database.types';
import type { VisualSpec } from '../lib/visual-content';
import { seededRandom } from '../lib/crossword';
import { VisualDiagram, type VisualNodeState } from './visual-diagram';
import { QuizTeachPanel } from './quiz-card-mc';

interface Props {
  term: TermRow;
  spec: VisualSpec;
  onAnswer: (outcome: 'correct' | 'wrong') => void;
}

/**
 * Visual card. Shows how the current term connects to the terms around it,
 * with one small job to do:
 *   - 'order': the diagram starts as empty numbered slots and the learner taps
 *     the steps in order. A cycle gives the first step away, since a loop has
 *     no obvious starting point.
 *   - 'tap-node': a definition is shown and the learner taps the node it
 *     describes. The current term goes first and is the one that counts.
 * Any miss on the part that counts makes the card a miss for the term.
 */
export function QuizCardVisual({ term, spec, onAnswer }: Props) {
  return spec.interaction === 'order' ? (
    <OrderCard term={term} spec={spec} onAnswer={onAnswer} />
  ) : (
    <TapNodeCard term={term} spec={spec} onAnswer={onAnswer} />
  );
}

function Header({ term, spec, instruction }: { term: TermRow; spec: VisualSpec; instruction: string }) {
  return (
    <div>
      <p className="text-sm text-text-muted">{PATH_META[term.path]?.label ?? ''}</p>
      <h2 className="text-2xl font-semibold text-text-primary text-balance mt-2">{spec.title}</h2>
      <p className="text-sm text-text-secondary mt-2">{instruction}</p>
    </div>
  );
}

function Outcome({
  term,
  spec,
  missed,
  onAnswer,
}: {
  term: TermRow;
  spec: VisualSpec;
  missed: boolean;
  onAnswer: (outcome: 'correct' | 'wrong') => void;
}) {
  const sentRef = useRef(false);
  const send = (outcome: 'correct' | 'wrong') => {
    if (sentRef.current) return;
    sentRef.current = true;
    onAnswer(outcome);
  };
  return (
    <div className="mt-4" role="status" aria-live="polite">
      <p className="text-sm text-text-secondary leading-relaxed">{spec.caption}</p>
      {missed ? (
        <QuizTeachPanel term={term} onContinue={() => send('wrong')} />
      ) : (
        <button
          type="button"
          autoFocus
          onClick={() => send('correct')}
          className="w-full bg-accent-jargon text-text-primary font-semibold text-sm rounded-lg py-3 min-h-[44px] mt-4 inline-flex items-center justify-center gap-2 active:bg-accent-jargon-lo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
        >
          continue
          <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );
}

function OrderCard({ term, spec, onAnswer }: Props) {
  const given = spec.kind === 'cycle' ? 1 : 0;
  const [placed, setPlaced] = useState(given);
  const [misses, setMisses] = useState(0);
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null);

  const chips = useMemo(() => {
    const rand = seededRandom(`${spec.id}:${term.id}`);
    const rest = spec.nodes.slice(given);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [rest[i], rest[j]] = [rest[j]!, rest[i]!];
    }
    // A shuffle that lands in the right order is no puzzle. Rotate it once.
    if (rest.length > 1 && rest.every((n, i) => n.id === spec.nodes[given + i]!.id)) {
      rest.push(rest.shift()!);
    }
    return rest;
  }, [spec, term.id, given]);

  const done = placed >= spec.nodes.length;
  const states: Record<string, VisualNodeState> = {};
  spec.nodes.forEach((n, i) => {
    states[n.id] = i < placed ? (done ? 'right' : 'default') : 'slot';
  });

  function tap(nodeId: string) {
    if (done) return;
    if (spec.nodes[placed]!.id === nodeId) {
      setPlaced(placed + 1);
      setShake(null);
    } else {
      setMisses(misses + 1);
      setShake((prev) => ({ id: nodeId, n: (prev?.n ?? 0) + 1 }));
    }
  }

  return (
    <div className="flex-1 min-w-0 flex flex-col p-4 overflow-y-auto [overflow-wrap:anywhere]" data-testid="visual-card">
      <Header
        term={term}
        spec={spec}
        instruction={
          spec.kind === 'cycle'
            ? 'tap the steps in order, starting after step 1.'
            : 'tap the steps in order, first to last.'
        }
      />
      <div className="mt-4">
        <VisualDiagram spec={spec} states={states} />
      </div>
      {done ? (
        <Outcome term={term} spec={spec} missed={misses > 0} onAnswer={onAnswer} />
      ) : (
        <div className="mt-4">
          <p className="text-2xs font-mono uppercase tracking-wider text-text-muted" aria-live="polite">
            step {placed + 1} of {spec.nodes.length}
          </p>
          <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="steps to place">
            {chips.map((n) => {
              const used = spec.nodes.findIndex((s) => s.id === n.id) < placed;
              const shaking = shake?.id === n.id;
              return (
                <button
                  key={shaking ? `${n.id}-${shake!.n}` : n.id}
                  type="button"
                  onClick={() => tap(n.id)}
                  disabled={used}
                  className={`rounded-full max-w-full px-4 py-2 min-h-[44px] text-sm font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon ${
                    used
                      ? 'bg-bg-base border-border-default text-text-muted opacity-40'
                      : 'bg-surface-card border-border-default text-text-primary active:bg-accent-jargon/[0.12] active:border-accent-jargon'
                  } ${shaking ? 'animate-shake-wrong motion-reduce:animate-none border-accent-triage' : ''}`}
                >
                  {n.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function TapNodeCard({ term, spec, onAnswer }: Props) {
  // The current term goes first and is the one that counts. Up to two more
  // nodes follow as a quick tour of the rest of the diagram.
  const rounds = useMemo(() => {
    const withClue = spec.nodes.filter((n) => !!n.clue);
    const primary = withClue.find((n) => n.termId === term.id);
    const rand = seededRandom(`${spec.id}:${term.id}`);
    const others = withClue.filter((n) => n !== primary);
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [others[i], others[j]] = [others[j]!, others[i]!];
    }
    return primary ? [primary, ...others.slice(0, 2)] : others.slice(0, 3);
  }, [spec, term.id]);

  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [primaryMissed, setPrimaryMissed] = useState(false);
  const done = round >= rounds.length;
  const target = rounds[Math.min(round, rounds.length - 1)];

  const states: Record<string, VisualNodeState> = {};
  if (done) {
    for (const n of spec.nodes) if (n.termId === term.id) states[n.id] = 'current';
  } else if (picked && target) {
    states[target.id] = 'right';
    if (picked !== target.id) states[picked] = 'wrong';
  }

  function tap(nodeId: string) {
    if (done || picked || !target) return;
    setPicked(nodeId);
    if (nodeId !== target.id && round === 0) setPrimaryMissed(true);
  }

  function next() {
    setPicked(null);
    setRound(round + 1);
  }

  if (!target) return null;

  return (
    <div className="flex-1 min-w-0 flex flex-col p-4 overflow-y-auto [overflow-wrap:anywhere]" data-testid="visual-card">
      <Header term={term} spec={spec} instruction="tap the box that matches the definition." />
      {!done && (
        <div className="bg-surface-card border border-border-default rounded-lg p-4 mt-4" aria-live="polite">
          <p className="text-2xs font-mono uppercase tracking-wider text-text-muted">
            {round + 1} of {rounds.length}
          </p>
          <p className="text-base text-text-primary leading-snug mt-1">{target.clue}</p>
        </div>
      )}
      <div className="mt-4">
        <VisualDiagram spec={spec} states={states} onNodeTap={tap} disabled={done || !!picked} />
      </div>
      {done ? (
        <Outcome term={term} spec={spec} missed={primaryMissed} onAnswer={onAnswer} />
      ) : (
        picked && (
          <div className="mt-4" role="status" aria-live="polite">
            <p className="text-sm text-text-secondary">
              {picked === target.id ? 'that is the one.' : `it is ${target.label}.`}
            </p>
            <button
              type="button"
              autoFocus
              onClick={next}
              className="w-full bg-surface-card border border-accent-jargon text-text-primary font-semibold text-sm rounded-lg py-3 min-h-[44px] mt-3 inline-flex items-center justify-center gap-2 active:bg-accent-jargon/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
            >
              {round + 1 >= rounds.length ? 'see the whole picture' : 'next'}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )
      )}
    </div>
  );
}
