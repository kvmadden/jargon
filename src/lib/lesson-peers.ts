import type { TermRow } from './database.types';
import { GUIDED_PROGRAMS } from './guided-programs';

const moduleById = new Map<string, readonly string[]>();
for (const course of Object.values(GUIDED_PROGRAMS)) {
  for (const m of course.modules) for (const id of m.termIds) moduleById.set(id, m.termIds);
}

type Peer = Pick<TermRow, 'id' | 'term' | 'one_line_definition'> &
  Partial<Pick<TermRow, 'path' | 'domain' | 'related_terms' | 'difficulty'>>;

const normalize = (s: string) => s.toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
const order = (seed: string) => Array.from(seed)
  .reduce((h, c) => Math.imul(16777619, h ^ c.charCodeAt(0)), 2166136261) >>> 0;

// Pair a word with other real concepts. A review can span unrelated subjects,
// so a generic "nearest difficulty" fallback can turn into an obvious giveaway.
export function lessonPeers<T extends Peer>(target: T, pool: readonly T[], turn = 0): T[] {
  const group = moduleById.get(target.id);
  const rank = (term: T) => {
    const near = target.related_terms?.includes(term.id);
    const back = term.related_terms?.includes(target.id);
    const together = group?.includes(term.id);
    if (target.domain && term.domain && target.domain !== term.domain) return 0;
    if (!near && !back && !together && target.path !== term.path) return 0;
    if (!near && !back && !together && group && !moduleById.has(term.id)) return 0;
    return 5 + 12 * Number(!!together) + 7 * Number(!!near) + 4 * Number(!!back)
      - Math.abs((term.difficulty ?? 1) - (target.difficulty ?? 1));
  };
  const names = new Set([normalize(target.term)]);
  const definitions = new Set([normalize(target.one_line_definition)]);
  const ids = new Set([target.id]);
  const peers: T[] = [];
  const candidates = pool.map(t => ({ t, score: t.id === target.id ? 0 : rank(t) }))
    .filter(x => x.score > 0)
    .map(x => ({ ...x, tie: order(target.id + '/' + turn + '/' + x.t.id) }))
    .sort((a,b) => b.score - a.score || a.tie - b.tie);
  for (const { t } of candidates) {
    const name = normalize(t.term);
    const definition = normalize(t.one_line_definition);
    if (!name || !definition || ids.has(t.id) || names.has(name) || definitions.has(definition)) continue;
    peers.push(t);
    ids.add(t.id);
    names.add(name);
    definitions.add(definition);
    if (peers.length === 3) break;
  }
  return peers;
}

// Whole sets only. Mixing terse fallback fragments and a single genuine
// definition would tell learners which answer to pick just by looking at it.
export function definitionOptions(term: TermRow, peers: readonly TermRow[]) {
  const similar = peers.length === 3 ? peers.map(p => p.one_line_definition) : term.multiple_choice_distractors;
  return [term.one_line_definition, ...similar];
}
