import type { ConceptResume } from './conceptResume';
import { ExplainTerm } from '../ExplainTerm';
import { EvidencePairs, evidencePairs } from './EvidencePairs';
import { eligibleTranscriptTermIds } from '../../lib/transcript-content';
import { eligibleVisualTermIds } from '../../lib/visual-content';
import { eligibleScenarioTermIds } from '../../lib/scenario-content';
import { ConceptStep } from './ConceptStep';
import { lessonPeers } from '../../lib/lesson-peers';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { TermRow } from '../../lib/database.types';

// Keep the workplace bank out of the initial lesson and dictionary bundles.
// If a lazy import fails, the existing local activity still works.
const WorkDecision = lazy(() => import('./WorkDecision').catch(() => ({
  default: ({ children }: import('./WorkDecision').DecisionProps) => <>{children}</>,
})));

export type Word = Pick<TermRow, 'id' | 'term' | 'one_line_definition'> & Partial<Pick<TermRow,
  'path' | 'long_definition' | 'example_in_sentence' | 'why_it_matters' | 'fill_in_blank_sentence' |
  'use_in_sentence_prompt' | 'expansion' | 'related_terms'>>;
type Props = { words: readonly Word[]; peers?: readonly Word[]; user: string };
type Progress = { count: number; retry: boolean };
const empty: Progress = { count: 0, retry: false };
const key = (user: string, id: string) => 'jargon:practice:word:v1:' + JSON.stringify([user, id]);
const button = 'min-h-[44px] rounded-lg border border-border-default px-3 py-2 text-sm font-semibold';
const active = ' border-accent-jargon-hi bg-accent-jargon/[0.14] text-accent-jargon-hi';
const letters = 'ABC';
const clean = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
const meaning = (t: Word) => clean(t.one_line_definition) || clean(t.long_definition);
const normalize = (s: string) => clean(s).toLowerCase();

function read(user: string, id: string): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(key(user, id)) ?? 'null');
    if (p && Number.isSafeInteger(p.count) && p.count > 0 && p.count < 1e9 && typeof p.retry === 'boolean') {
      return { count: p.count, retry: p.retry };
    }
  } catch { /* This round can run in memory. */ }
  return empty;
}

export { read as readWordProgress };

function unique(words: readonly Word[]) {
  const ids = new Set<string>();
  const names = new Set<string>();
  return words.filter(t => {
    const name = normalize(t.term);
    if (!t.id || !name || !meaning(t) || ids.has(t.id) || names.has(name)) return false;
    ids.add(t.id);
    names.add(name);
    return true;
  });
}

// Mask whole names only. A short term like "R" must leave "records" intact.
function mask(t: Word, text?: string | null) {
  const escaped = clean(t.term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp('(^|[^\\p{L}\\p{N}_])' + escaped + '(?![\\p{L}\\p{N}_])', 'giu');
  return clean(text).replace(pattern, '$1____');
}

function sequence<T>(values: T[], seed: string) {
  const list = values.slice();
  let n = Array.from(seed).reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);
  for (let i = list.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(n / 4294967296 * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function choicesFor(target: Word, pool: readonly Word[], count: number) {
  const others = lessonPeers(target, pool, count);
  return sequence([target, ...others.slice(0, 2)], target.id + '/' + count + '/pair');
}

function pieces(t: Word) {
  const words = meaning(t).split(' ');
  if (words.length < 4 || words.length > 35) return [];
  const size = Math.ceil(words.length / 5);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size).join(' '));
  return new Set(chunks).size > 1 ? chunks : [];
}

// Each lane joins the source clue to a lettered choice. The dashed lane keeps a
// wrong attempt visible next to the correct connection after the reveal.
function Connections({ size, pick, answer }: { size: number; pick?: number; answer: number }) {
  const x = (i: number) => (i + .5) * 276 / size;
  return <svg aria-hidden="true" viewBox="0 0 276 62" className="mx-auto block w-full max-w-xs" fill="currentColor">
    {Array.from({ length: size }, (_, i) => {
      const right = pick !== undefined && answer === i;
      return <g key={i} className={right ? 'text-accent-jargon-hi' : ''}>
        <path d={`M138 4 C138 23 ${x(i)} 15 ${x(i)} 37`} fill="none" stroke="currentColor"
          strokeDasharray={pick === i && !right ? '3 3' : undefined} strokeWidth={right ? 3 : 2}
          opacity={right || pick === i ? 1 : .24} className="motion-safe:transition-all motion-safe:duration-300" />
        <circle cx={x(i)} cy={48} r={12} fill="currentColor" opacity={right ? .25 : .09} />
        <text x={x(i)} y={53} fontSize={14} textAnchor="middle">{letters[i]}</text>
      </g>;
    })}
    <circle cx={138} cy={4} r={4} className="text-accent-jargon-hi" />
  </svg>;
}

function Activity({ more, advanceLabel, word, pool, count, offset, retry, onDone, onNext, single }: {
  more?: React.ReactNode; advanceLabel?: string; word: Word; pool: readonly Word[]; count: number; offset: number; retry: boolean;
  onDone: (retry: boolean) => void; onNext: () => void; single: boolean;
}) {
  const [pick, setPick] = useState<number>();
  const [selected, setSelected] = useState<number[]>([]);
  const [reveal, setReveal] = useState(false);
  const [unsure, setUnsure] = useState(false);
  const [result, setResult] = useState<boolean>();
  const options = choicesFor(word, pool, count);
  const answer = options.findIndex(t => t.id === word.id);
  const chunks = pieces(word);
  const parts = sequence(chunks, word.id + count);
  if (parts.join(' ') === meaning(word)) parts.push(parts.shift()!);
  const built = selected.map(i => parts[i]).join(' ');
  const example = clean(word.example_in_sentence);
  const sample = mask(word, example);
  const blank = (sample.includes('____') ? sample : mask(word, word.fill_in_blank_sentence)).replace(/_{3,}/g, '____');
  const clue = mask(word, meaning(word));
  const expansion = word.expansion?.not_abbreviation ? undefined : word.expansion?.parts?.find(p => p?.abbr && p.expansion);
  const why = clean(word.why_it_matters);
  const canMatch = options.length > 1 && clue.replace(/_/g, '').trim().length > 5;
  const modes = [
    canMatch && 'match', 'explain', chunks.length && 'build', why && 'impact',
    blank.includes('____') && blank.replace(/_/g, '').trim().length > 5 && 'context', example && 'apply',
    expansion && 'expand', !canMatch && clue.replace(/_/g, '').trim() && 'recall',
  ].filter(Boolean);
  const mode = modes[(count + offset) % modes.length];
  const matching = mode === 'match' || (mode === 'context' && options.length > 1);
  const scored = matching || mode === 'build';
  const done = result !== undefined;
  const [task, reference] = mode === 'impact' ? ['what difference would knowing this make at work?', why]
    : mode === 'apply' ? [clean(word.use_in_sentence_prompt) || 'use this in a sentence a teammate would recognize.', example]
    : mode === 'expand' ? ['what does “' + expansion?.abbr + '” stand for here?', expansion?.expansion]
    : mode === 'context' ? ['which term did the lesson use here?', word.term]
    : mode === 'recall' ? ['which word goes with this meaning?', word.term]
    : ['explain this to a new teammate without using the term.', meaning(word)];
  function finish(ok: boolean) {
    if (done) return;
    setResult(ok);
    onDone(unsure || !ok);
  }
  return <div className="space-y-3 pb-3 leading-relaxed [overflow-wrap:anywhere]">
    <p className="text-sm text-text-secondary">{retry ? 'another look' : 'word practice'} · {matching
      ? mode === 'match' ? 'connect the meaning' : 'fill the gap'
      : mode === 'build' ? 'rebuild the definition' : 'self-check'}</p>
    <div className="rounded-xl bg-bg-base p-3 font-medium">{mode === 'match' || mode === 'context' || mode === 'recall'
      ? mode === 'context' ? blank : clue : word.term}</div>
    {matching ? <>
      <Connections size={options.length} pick={pick} answer={answer} />
      {options.map((option, i) => <button key={option.id} type="button" disabled={done} aria-pressed={pick === i}
        className={button + ' block w-full text-left' + (done && i === answer ? active : '')}
        onClick={() => { setPick(i); finish(answer === i); }}>
        <span className="mr-2 font-mono text-accent-jargon-hi">{letters[i]}</span>{option.term}
      </button>)}
    </> : mode === 'build' ? <>
      <p className="text-sm">tap the pieces in the order used in the lesson.</p>
      <p aria-live="polite" className="min-h-[44px] border-l-2 border-accent-jargon-hi pl-3">{built || '…'}</p>
      {!done && <div className="flex flex-wrap gap-2">
        {parts.map((part, i) => <button key={i} type="button" disabled={selected.includes(i)}
          className={button + ' text-left disabled:opacity-40'} onClick={() => setSelected([...selected, i])}>{part}</button>)}
        <button type="button" className={button} disabled={!selected.length} onClick={() => setSelected(selected.slice(0,-1))}>undo</button>
        <button type="button" className={button + active} disabled={parts.length !== selected.length}
          onClick={() => finish(built === meaning(word))}>check order</button>
      </div>}
    </> : <>
      <p>{task}</p>
      {reveal ? <>
        <p className="border-l-2 border-accent-jargon-hi pl-3">{reference}</p>
        {!done && <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={() => finish(false)}>bring it back</button>
          <button type="button" className={button + active} onClick={() => finish(true)}>got the idea</button>
        </div>}
      </> : <button type="button" className={button + active} onClick={() => setReveal(true)}>compare with the lesson</button>}
    </>}
    {!done && scored && <label className="flex min-h-[44px] items-center gap-2 text-sm text-text-secondary">
      <input type="checkbox" checked={unsure} onChange={e => setUnsure(e.target.checked)} />guessing · revisit this
    </label>}
    {done && <>
      <div role="status" className="space-y-2 text-sm">
        {scored && <p><strong>{result ? 'yes. ' : 'compare. '}{word.term} · </strong>{meaning(word)}</p>}
        {pick !== undefined && pick !== answer && <p>{options[pick].term} · {meaning(options[pick])}</p>}
        {mode === 'context' && matching && <p>{sample.includes('____') ? example : blank.replace(/____/g, () => word.term)}</p>}
        {(!result || unsure) && <p className="text-accent-jargon-hi">marked for another look</p>}
      </div>
      {more}
      <button type="button" className={button + active} onClick={onNext}>{advanceLabel ?? (single ? 'another way →' : 'next word →')}</button>
    </>}
  </div>;
}

function compareNeed(x: Progress, y: Progress) {
  return Number(y.retry) - Number(x.retry) || x.count - y.count;
}

export function firstPracticeWord(words: readonly Word[], user: string) {
  return words.map(w => ({ id: w.id, ...read(user, w.id) })).sort(compareNeed)[0].id;
}

export function Round({ words, peers = [], user, complete, resume, onCheckpoint }: Props & {
  complete?: (retry: string[]) => void;
  resume?: ConceptResume;
  onCheckpoint?: (next: ConceptResume) => void;
}) {
  const [progress, setProgress] = useState(() => new Map(words.map(t => [t.id, read(user, t.id)])));
  const [failed, setFailed] = useState(false);
  function byNeed(a: Word, b: Word) {
    return compareNeed(progress.get(a.id)!, progress.get(b.id)!);
  }
  const [current, setCurrent] = useState(() => words.find(w => w.id === resume?.current)
    ?? (complete ? words[0] : words.slice().sort(byNeed)[0]));
  const [last, setLast] = useState(resume?.last ?? '');
  const [turn, setTurn] = useState(resume?.turn ?? 0);
  // A restored result is read-only. Never mount an answerable activity for a
  // turn already counted, even if the next activity would use another format.
  const [restored, setRestored] = useState(!!resume?.committed);
  const marked = useRef(restored);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (turn) {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [turn]);
  const [snapshot, setSnapshot] = useState(progress.get(current.id)!);
  function mark(retry: boolean) {
    if (marked.current) return;
    marked.current = true;
    const next = { count: snapshot.count + 1, retry };
    setProgress(new Map(progress).set(current.id, next));
    try { localStorage.setItem(key(user, current.id), JSON.stringify(next)); }
    catch { setFailed(true); }
    if (resume && onCheckpoint) {
      const misses = new Set(resume.retry);
      if (retry) misses.add(current.id);
      else misses.delete(current.id);
      onCheckpoint({ ...resume, committed: true, retry: [...misses] });
    }
  }
  function advance() {
    const gap = words.filter(t => t.id !== current.id && (words.length <= 2 || t.id !== last));
    if (complete && turn + 1 >= words.length) {
      complete(resume?.retry ?? words.filter(t => progress.get(t.id)?.retry).map(t => t.id));
      return;
    }
    const next = complete ? words[turn + 1] : gap.sort(byNeed)[0] ?? current;
    if (resume && onCheckpoint) {
      onCheckpoint({ ...resume, current: next.id, last: current.id, turn: turn + 1, committed: false });
    }
    marked.current = false;
    setRestored(false);
    setSnapshot(progress.get(next.id)!);
    setLast(current.id);
    setCurrent(next);
    setTurn(t => t + 1);
  }
  const answered = restored || progress.get(current.id)!.count > snapshot.count;
  const actions = {
    more: answered ? <ExplainTerm user={user} term={current} /> : null,
    advanceLabel: complete && turn + 1 === words.length ? 'finish set →' : undefined,
  };
  const hasCase = eligibleScenarioTermIds.has(current.id) && eligibleTranscriptTermIds.has(current.id)
    && eligibleVisualTermIds.has(current.id);
  const workplace = !hasCase && current.path && snapshot.count % 4 === 0;
  // Three different clue sets between workplace turns, including on a retry.
  const pass = snapshot.count - Math.ceil(snapshot.count / 4);
  const pairs = hasCase ? null : evidencePairs(current, [...words, ...peers], workplace ? snapshot.count : pass);
  const fallback = pairs ? <EvidencePairs {...actions} key={turn} pairs={pairs} retry={snapshot.retry} single={words.length === 1}
    onDone={mark} onNext={advance} /> :
    <Activity {...actions} key={turn} word={current} offset={words.findIndex(t => t.id === current.id)} pool={unique([...words, ...peers])}
      count={snapshot.count} retry={snapshot.retry} onDone={mark} onNext={advance} single={words.length === 1} />;
  const pending = [...progress.values()].filter(p => p.retry).length;
  const tried = [...progress.values()].filter(p => p.count > 0).length;
  return <div tabIndex={-1} ref={top} className="scroll-mt-[92px] focus:outline-none">
    {complete && <p className="mb-2 text-sm text-text-secondary">concept {turn + 1} of {words.length}</p>}
    {!complete && words.length > 1 && <div className="mb-3 space-y-2">
      <p className="text-sm text-text-secondary">{tried} of {words.length} tried · {pending} to revisit</p>
      <div className="flex h-2 overflow-hidden rounded-full bg-bg-base">
        <span className="bg-accent-jargon motion-safe:transition-all" style={{ width: 100 * (tried - pending) / words.length + '%' }} />
        <span className="bg-text-secondary motion-safe:transition-all" style={{ width: 100 * pending / words.length + '%' }} />
      </div>
    </div>}
    {restored ? <div className="space-y-3 pb-3">
      <p role="status" className="text-sm text-text-secondary">already answered{resume?.retry.includes(current.id) && ' · marked for another look'}</p>
      <p><strong>{current.term} · </strong>{meaning(current)}</p>
      {actions.more}
      <button type="button" className={button + active} onClick={advance}>
        {actions.advanceLabel ?? (words.length === 1 ? 'another way →' : 'next word →')}
      </button>
    </div> : hasCase ? <ConceptStep {...actions} key={turn} id={current.id} offset={words.findIndex(t => t.id === current.id)}
      count={snapshot.count} retry={snapshot.retry} onDone={mark} onNext={advance} single={words.length === 1} /> :
    workplace ? <Suspense fallback={<p className="py-3 text-sm text-text-secondary">loading a workplace decision…</p>}>
      <WorkDecision key={turn} word={current} {...actions} retry={snapshot.retry} single={words.length===1} onDone={mark} onNext={advance}>
        {fallback}
      </WorkDecision>
    </Suspense> : fallback}
    {failed && <p role="alert" className="pb-3 text-sm">this browser couldn’t save. practice continues here.</p>}
  </div>;
}

export function WordPractice({ words, peers = [], user }: Props) {
  const [opened, setOpened] = useState(false);
  const targets = unique(words);
  if (!targets.length || !user) return null;
  return <details onToggle={e => { if (e.currentTarget.open) setOpened(true); }}
    className="my-2 min-w-0 rounded-xl border border-border-default bg-surface-card px-4 text-text-primary">
    <summary className="min-h-[44px] cursor-pointer py-3 text-sm font-semibold text-accent-jargon-hi">
      {targets.length === 1 ? 'practice this word' : 'practice these words'}
    </summary>
    {opened && <Round key={JSON.stringify([user, targets.map(t => t.id)])} words={targets} peers={peers} user={user} />}
  </details>;
}
