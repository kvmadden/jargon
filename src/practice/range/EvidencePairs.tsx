import { useState } from 'react';
import type { Word } from './WordPractice';
import { lessonPeers } from '../../lib/lesson-peers';

// Build a contrast from lesson text the learner already has. Never invent
// alternate meanings or award credit for matching the length of a definition.
function mask(row: Word, raw = '') {
  const name = row.term.trim().replace(/[.*+?^$}{()|[\]\\]/g, '\\$&');
  const pattern = new RegExp('(^|[^\\p{L}\\p{N}_])' + name + '(?![\\p{L}\\p{N}_])', 'giu');
  return raw.trim().replace(pattern, '$1___').replace(/_{3,}/g, '___');
}
function clue(row: Word, mode: number) {
  if (mode === 0) {
    const sample = mask(row, row.example_in_sentence ?? '');
    return sample.includes('___') ? sample : mask(row, row.fill_in_blank_sentence ?? '');
  }
  return mask(row, mode === 1 ? row.one_line_definition : row.fill_in_blank_sentence ?? '');
}

function shuffled(n: number, salt: string) {
  const result = Array.from({ length: n }, (_,i) => i);
  let state = Array.from(salt).reduce((h,c) => Math.imul(h ^ c.charCodeAt(0),16777619),2166136261);
  for (let i = n - 1; i > 0; i--) {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    const j = Math.floor(state * (i + 1) / 4294967296);
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}

export function evidencePairs(target: Word, pool: readonly Word[], count: number) {
  if (!target.path) return null;
  const peers = lessonPeers(target, pool, count);
  if (!peers.length) return null;
  const salt = target.id + '/' + count;
  for (const mode of [count % 3, (count + 1) % 3, (count + 2) % 3]) {
    const used = new Set<string>();
    const source = [target, ...peers].flatMap(row => {
      const line = clue(row,mode);
      const key = line.replace(/\s+/g,' ').toLowerCase();
      if ((mode !== 1 && !line.includes('___')) || key.replace(/[_\W]/g,'').length < 8 || used.has(key)) return [];
      used.add(key);
      return [{ row, line }];
    });
    if (source.length < 2 || source[0].row.id !== target.id) continue;
    // Rotate among real neighbors even in small paths.
    const neighbors = source.slice(1);
    const rows = [source[0], ...shuffled(neighbors.length,salt + '/pick').slice(0,2).map(i => neighbors[i])];
    return { mode, rows, order: shuffled(rows.length,salt + '/left'), options: shuffled(rows.length,salt + '/right') };
  }
  return null;
}

type SetOfPairs = NonNullable<ReturnType<typeof evidencePairs>>;
const base = 'min-h-[46px] rounded-lg border border-border-default py-2 px-3 text-left text-sm';
const high = ' border-accent-jargon-hi bg-accent-jargon/[0.16] text-accent-jargon-hi';

export function EvidencePairs({ more, advanceLabel, pairs, retry, single, onDone, onNext }: {
  more?: React.ReactNode; advanceLabel?: string;
  pairs: SetOfPairs; retry: boolean; single: boolean; onDone: (retry: boolean) => void; onNext: () => void;
}) {
  const [{ rows, order, options, mode }] = useState(pairs);
  const [links, setLinks] = useState<number[]>([]);
  const [done,setDone] = useState(false);
  const [guess,setGuess] = useState(false);
  const complete = links.length === rows.length;
  const score = links.filter((n,i) => n === order[i]).length;
  const y = (i: number) => 18 + i * 37;
  const line = (i: number, j: number) => 'M 27 ' + y(i) + ' C 103 ' + y(i) + ', 111 ' + y(j) + ', 187 ' + y(j);
  return <div className="space-y-3 pb-3 [overflow-wrap:anywhere]">
    <p className="text-sm text-text-secondary">{retry ? 'another look' : 'connect the clues'} · {mode === 1 ? 'meanings' : 'in use'}</p>
    {order.map((idx, i) => <div key={idx} className={'rounded-lg border p-3 ' +
      (!done && i === links.length ? 'border-accent-jargon-hi bg-bg-base' : 'border-border-default')}>
      <p className="text-sm leading-relaxed"><b className="mr-2 text-accent-jargon-hi">{i+1}</b>{rows[idx].line}</p>
      {links[i] !== undefined && <p className="mt-1 text-sm font-semibold">
        {done && links[i] !== idx ? 'you chose ' : ''}{rows[links[i]].row.term}
      </p>}
      {done && links[i] !== idx && <p className="mt-1 text-sm text-accent-jargon-hi">fits here · {rows[idx].row.term}</p>}
    </div>)}
    <div className="flex items-center gap-2">
      <svg viewBox={'0 0 212 ' + rows.length * 37} className="w-1/2" aria-hidden="true">
        {order.map((idx,i) => <g key={i}>
          {links[i] !== undefined && <path d={line(i,options.indexOf(links[i]))} fill="none"
            stroke="currentColor" strokeWidth="2" className={done && links[i] !== idx ? 'text-text-secondary' : 'text-accent-jargon-hi'}
            strokeDasharray={done && links[i] !== idx ? '5 5' : undefined} />}
          {done && links[i] !== idx && <path d={line(i,options.indexOf(idx))} fill="none" stroke="currentColor" strokeWidth="3" className="text-accent-jargon-hi" />}
          <text x="9" y={y(i)+5} fill="currentColor" fontSize="17">{i+1}</text>
          <text x="194" y={y(i)+5} fill="currentColor" fontSize="17">{'ABC'[i]}</text>
        </g>)}
      </svg>
      <div className="grid w-1/2 gap-1">
        {options.map((idx,i) => <button type="button" key={idx} disabled={done || links.includes(idx)}
          className={base + (!done && links.includes(idx) ? high : '')} onClick={() => setLinks([...links,idx])}>
          <b className="mr-2 text-accent-jargon-hi">{'ABC'[i]}</b>{rows[idx].row.term}
        </button>)}
      </div>
    </div>
    {!done ? <>
      <p aria-live="polite" className="text-sm">{complete ? 'ready to check' : 'pick a term for line ' + (links.length + 1)}</p>
      <label className="flex min-h-[44px] items-center gap-2 text-sm text-text-secondary">
        <input type="checkbox" checked={guess} onChange={e => setGuess(e.target.checked)} />guessing · revisit this
      </label>
      <div className="flex gap-2">
        <button className={base + ' disabled:opacity-40'} type="button" disabled={!links.length}
          onClick={() => setLinks(links.slice(0,-1))}>undo</button>
        <button className={base + high + ' disabled:opacity-40'} type="button" disabled={!complete}
          onClick={() => {setDone(true); onDone(guess || score !== rows.length);}}>check connections</button>
      </div>
    </> : <>
      <div role="status" className="space-y-2 text-sm">
        <p className="font-semibold">{score} of {rows.length} connected{guess || score !== rows.length ? ' · marked for another look' : ''}</p>
        {score !== rows.length && <p className="text-text-secondary">the dashed lines show your misses. follow the solid lines for the right pairs.</p>}
        {order.map(idx => <p key={idx}><strong>{rows[idx].row.term}</strong> · {mode === 1
          ? rows[idx].row.example_in_sentence || rows[idx].row.why_it_matters || rows[idx].row.one_line_definition
          : rows[idx].row.one_line_definition}</p>)}
      </div>
      {more}
      <button type="button" className={base + high} onClick={onNext}>{advanceLabel ?? (single ? 'another way →' : 'next word →')}</button>
    </>}
  </div>;
}
