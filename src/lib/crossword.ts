// Mini crossword generator. Pure functions, no I/O.
//
// A puzzle is built from the terms of one module or path. The clue for each
// word is the term's one-line definition, with the term itself blanked out
// wherever the definition happens to say it. The grid is capped at 8 columns
// so every cell can be a 44pt touch target on a 390pt-wide phone.
//
// The generator works for any term in any domain. A term is usable when its
// name is letters only (spaces, hyphens, slashes, periods and apostrophes are
// dropped). A name of 3 to 10 letters is the answer as it stands. A longer
// multi-word name gives one of its words as the answer, and the clue shows the
// rest of the name with a blank ("approval ___"), the way printed crosswords
// do. Terms with digits or other symbols are left out instead of being mangled
// into something unguessable.
//
// Words of 9 or 10 letters are wider than the grid, so they only ever run down.

import type { TermRow } from './database.types';

export const CROSSWORD_MAX_COLS = 8;
export const CROSSWORD_MAX_ROWS = 10;
/** Rows that fit above the clue panel on a 390x844 phone without scrolling. */
export const CROSSWORD_COMFORT_ROWS = 8;
export const CROSSWORD_MIN_ANSWER = 3;
export const CROSSWORD_MAX_ANSWER = 10;
/** A puzzle needs at least this many words to be worth showing. */
export const CROSSWORD_MIN_WORDS = 5;
export const CROSSWORD_MAX_WORDS = 8;

export type CrosswordDirection = 'across' | 'down';

export interface CrosswordEntry {
  termId: string;
  /** Uppercase letters only. */
  answer: string;
  clue: string;
  /** Letter counts per word of the answer, e.g. [4, 3] for "tool use". */
  enumeration: number[];
  /** Set when the answer is one word of a longer name: the name with that
   *  word blanked, e.g. "approval ___". Shown ahead of the clue. */
  frame?: string;
}

export interface CrosswordWord extends CrosswordEntry {
  row: number;
  col: number;
  direction: CrosswordDirection;
  /** Standard crossword number of the word's first cell. */
  number: number;
}

export interface CrosswordPuzzle {
  rows: number;
  cols: number;
  words: CrosswordWord[];
  /** rows x cols, each cell the solution letter or null for an empty cell. */
  solution: (string | null)[][];
}

const ALLOWED_TERM = /^[A-Za-z][A-Za-z\s\-/.']*$/;
/** Words too small or too common to stand in for a whole term. */
const FILLER_WORDS = new Set(['a', 'an', 'the', 'of', 'in', 'to', 'and', 'for', 'on', 'or', 'by', 'vs']);

/** "PR (pull request)" gives ["PR", "pull request"]. A plain name gives itself. */
function termNames(term: string): string[] {
  const base = term.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const paren = term.match(/\(([^)]*)\)\s*$/);
  const names = [base];
  if (paren && paren[1] && paren[1].trim()) names.push(paren[1].trim());
  return names.filter((n) => n.length > 0);
}

export interface CrosswordAnswer {
  answer: string;
  enumeration: number[];
  frame?: string;
}

function answerFromName(name: string): CrosswordAnswer | null {
  if (!ALLOWED_TERM.test(name)) return null;
  const rawParts = name.split(/[\s\-/]+/).filter((p) => p.length > 0);
  const parts = rawParts.map((p) => p.replace(/[^A-Za-z]/g, '')).filter((p) => p.length > 0);
  const whole = parts.join('').toUpperCase();
  if (whole.length >= CROSSWORD_MIN_ANSWER && whole.length <= CROSSWORD_MAX_ANSWER) {
    return { answer: whole, enumeration: parts.map((p) => p.length) };
  }
  if (parts.length < 2 || whole.length < CROSSWORD_MIN_ANSWER) return null;
  // Too long as a whole. Use one word of it and blank that word in the name.
  // Prefer a word that can run across (8 letters or fewer), then the longest.
  const usable = parts
    .map((p, index) => ({ p, index }))
    .filter(({ p }) => p.length >= CROSSWORD_MIN_ANSWER && p.length <= CROSSWORD_MAX_ANSWER && !FILLER_WORDS.has(p.toLowerCase()));
  if (usable.length === 0) return null;
  usable.sort((x, y) => {
    const xFits = x.p.length <= CROSSWORD_MAX_COLS ? 1 : 0;
    const yFits = y.p.length <= CROSSWORD_MAX_COLS ? 1 : 0;
    return yFits - xFits || y.p.length - x.p.length || x.index - y.index;
  });
  const pick = usable[0]!;
  let seen = -1;
  const frame = name.replace(/[A-Za-z.']+/g, (word) => {
    if (word.replace(/[^A-Za-z]/g, '').length === 0) return word;
    seen += 1;
    return seen === pick.index ? '___' : word;
  });
  return { answer: pick.p.toUpperCase(), enumeration: [pick.p.length], frame };
}

/** The crossword answer for a term name, or null when the term cannot be used. */
export function crosswordAnswer(term: string): CrosswordAnswer | null {
  if (typeof term !== 'string') return null;
  for (const name of termNames(term)) {
    const parsed = answerFromName(name);
    if (parsed) return parsed;
  }
  return null;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Blank the term out of its own definition so the clue never contains the
 * answer. Pass `answer` too, and that single word is blanked wherever it
 * stands alone.
 */
export function crosswordClue(term: string, definition: string, answer?: string): string {
  const def = typeof definition === 'string' ? definition.trim() : '';
  if (!def) return '';
  const targets = termNames(term).filter((n) => n.length >= 2);
  if (answer && answer.length >= 2) targets.push(answer);
  let clue = def;
  for (const name of targets) {
    const body = escapeRegExp(name).replace(/(?:\\?[\s\-])+/g, '[\\s\\-]+');
    clue = clue.replace(new RegExp(`\\b${body}(?:e?s)?\\b`, 'gi'), '___');
  }
  return clue;
}

/** Turn terms into crossword entries, dropping unusable terms and duplicate answers. */
export function crosswordEntriesFromTerms(terms: readonly TermRow[]): CrosswordEntry[] {
  const out: CrosswordEntry[] = [];
  const seenAnswers = new Set<string>();
  const seenIds = new Set<string>();
  for (const t of Array.isArray(terms) ? terms : []) {
    if (!t || typeof t.id !== 'string' || seenIds.has(t.id)) continue;
    const parsed = crosswordAnswer(t.term);
    if (!parsed || seenAnswers.has(parsed.answer)) continue;
    const clue = crosswordClue(t.term, t.one_line_definition, parsed.answer);
    if (!clue) continue;
    seenIds.add(t.id);
    seenAnswers.add(parsed.answer);
    out.push({
      termId: t.id,
      answer: parsed.answer,
      clue,
      enumeration: parsed.enumeration,
      ...(parsed.frame ? { frame: parsed.frame } : {}),
    });
  }
  return out;
}

/** Small deterministic generator (mulberry32) so a seed always gives the same puzzle. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Placed {
  entry: CrosswordEntry;
  row: number;
  col: number;
  direction: CrosswordDirection;
}

type Board = Map<string, string>;
const key = (r: number, c: number) => `${r},${c}`;

function cellsOf(p: Pick<Placed, 'row' | 'col' | 'direction'>, length: number): Array<[number, number]> {
  const cells: Array<[number, number]> = [];
  for (let i = 0; i < length; i++) {
    cells.push(p.direction === 'across' ? [p.row, p.col + i] : [p.row + i, p.col]);
  }
  return cells;
}

function bounds(placed: Placed[]): { minR: number; maxR: number; minC: number; maxC: number } {
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;
  for (const p of placed) {
    const len = p.entry.answer.length;
    const endR = p.direction === 'down' ? p.row + len - 1 : p.row;
    const endC = p.direction === 'across' ? p.col + len - 1 : p.col;
    minR = Math.min(minR, p.row);
    maxR = Math.max(maxR, endR);
    minC = Math.min(minC, p.col);
    maxC = Math.max(maxC, endC);
  }
  return { minR, maxR, minC, maxC };
}

/**
 * Can `answer` sit at this spot? Standard crossword rules: letters must agree
 * where words cross, the cells just before and after the word must be empty,
 * a shared cell must belong to a word running the other way, and a newly
 * filled cell may not touch another word side by side (that would spell an
 * accidental two-letter word). Returns the number of crossings, or -1.
 */
function crossingsAt(
  board: Board,
  usedBy: Map<string, Set<CrosswordDirection>>,
  answer: string,
  row: number,
  col: number,
  direction: CrosswordDirection,
): number {
  const dr = direction === 'down' ? 1 : 0;
  const dc = direction === 'across' ? 1 : 0;
  if (board.has(key(row - dr, col - dc))) return -1;
  if (board.has(key(row + dr * answer.length, col + dc * answer.length))) return -1;
  let crossings = 0;
  for (let i = 0; i < answer.length; i++) {
    const r = row + dr * i;
    const c = col + dc * i;
    const existing = board.get(key(r, c));
    if (existing !== undefined) {
      if (existing !== answer[i]) return -1;
      // A shared cell must be a true crossing. Lying along a word that
      // already runs this way (AGENT inside AGENTLOOP) would swallow it.
      if (usedBy.get(key(r, c))?.has(direction)) return -1;
      crossings += 1;
    } else {
      // Side neighbours, perpendicular to the word's direction.
      if (board.has(key(r - dc, c - dr)) || board.has(key(r + dc, c + dr))) return -1;
    }
  }
  return crossings;
}

function layoutOnce(
  ordered: CrosswordEntry[],
  maxCols: number,
  maxRows: number,
  maxWords: number,
  rand: () => number,
): Placed[] {
  const placed: Placed[] = [];
  const board: Board = new Map();
  // Which cells belong to an across word and which to a down word, so a new
  // word never runs along the top of an existing one in the same direction.
  const usedBy = new Map<string, Set<CrosswordDirection>>();

  const commit = (p: Placed) => {
    placed.push(p);
    cellsOf(p, p.entry.answer.length).forEach(([r, c], i) => {
      board.set(key(r, c), p.entry.answer[i]!);
      const k = key(r, c);
      const set = usedBy.get(k) ?? new Set<CrosswordDirection>();
      set.add(p.direction);
      usedBy.set(k, set);
    });
  };

  for (const entry of ordered) {
    if (placed.length >= maxWords) break;
    const answer = entry.answer;
    if (placed.length === 0) {
      // The first word runs across when it fits the width, down when it does not.
      if (answer.length <= maxCols) commit({ entry, row: 0, col: 0, direction: 'across' });
      else if (answer.length <= maxRows) commit({ entry, row: 0, col: 0, direction: 'down' });
      continue;
    }
    let best: { p: Placed; score: number } | null = null;
    for (const [k, letter] of board) {
      const [rStr, cStr] = k.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      for (let i = 0; i < answer.length; i++) {
        if (answer[i] !== letter) continue;
        for (const direction of ['across', 'down'] as const) {
          const row = direction === 'down' ? r - i : r;
          const col = direction === 'across' ? c - i : c;
          const crossings = crossingsAt(board, usedBy, answer, row, col, direction);
          if (crossings < 1) continue;
          const candidate: Placed = { entry, row, col, direction };
          const b = bounds([...placed, candidate]);
          const height = b.maxR - b.minR + 1;
          const width = b.maxC - b.minC + 1;
          if (width > maxCols || height > maxRows) continue;
          // More crossings and a tighter box both read as a better puzzle.
          const score = crossings * 10 - (width * height) / 10 + rand();
          if (!best || score > best.score) best = { p: candidate, score };
        }
      }
    }
    if (best) commit(best.p);
  }
  return placed;
}

function finalize(placed: Placed[]): CrosswordPuzzle {
  const b = bounds(placed);
  const rows = b.maxR - b.minR + 1;
  const cols = b.maxC - b.minC + 1;
  const solution: (string | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null as string | null),
  );
  const shifted = placed.map((p) => ({ ...p, row: p.row - b.minR, col: p.col - b.minC }));
  for (const p of shifted) {
    cellsOf(p, p.entry.answer.length).forEach(([r, c], i) => {
      solution[r]![c] = p.entry.answer[i]!;
    });
  }
  // Number word starts in reading order. An across and a down word that
  // start in the same cell share a number, as in any printed crossword.
  const starts = Array.from(new Set(shifted.map((p) => key(p.row, p.col))))
    .map((k) => k.split(',').map(Number) as [number, number])
    .sort((a, b2) => a[0] - b2[0] || a[1] - b2[1]);
  const numberAt = new Map(starts.map(([r, c], i) => [key(r, c), i + 1] as const));
  const words: CrosswordWord[] = shifted
    .map((p) => ({
      ...p.entry,
      row: p.row,
      col: p.col,
      direction: p.direction,
      number: numberAt.get(key(p.row, p.col))!,
    }))
    .sort((a, b2) => a.number - b2.number || (a.direction === 'across' ? -1 : 1));
  return { rows, cols, words, solution };
}

export interface BuildCrosswordOptions {
  /** Same seed, same puzzle. */
  seed?: string;
  /** A term that must be in the puzzle (the lesson's current term). */
  requiredTermId?: string;
  maxCols?: number;
  maxRows?: number;
  minWords?: number;
  maxWords?: number;
  attempts?: number;
}

/**
 * Build a mini crossword from the given entries. Returns null when fewer than
 * `minWords` can be fitted (too few usable terms, or terms that share no
 * letters), or when the required term cannot be placed.
 */
export function buildCrossword(
  entries: readonly CrosswordEntry[],
  options: BuildCrosswordOptions = {},
): CrosswordPuzzle | null {
  const maxCols = options.maxCols ?? CROSSWORD_MAX_COLS;
  const maxRows = options.maxRows ?? CROSSWORD_MAX_ROWS;
  const minWords = options.minWords ?? CROSSWORD_MIN_WORDS;
  const maxWords = options.maxWords ?? CROSSWORD_MAX_WORDS;
  const attempts = options.attempts ?? 60;
  const rand = seededRandom(options.seed ?? 'jargon');

  const usable: CrosswordEntry[] = [];
  const answers = new Set<string>();
  for (const e of Array.isArray(entries) ? entries : []) {
    if (!e || typeof e.answer !== 'string' || !/^[A-Z]+$/.test(e.answer)) continue;
    if (e.answer.length < CROSSWORD_MIN_ANSWER || e.answer.length > Math.min(Math.max(maxCols, maxRows), CROSSWORD_MAX_ANSWER)) continue;
    if (answers.has(e.answer)) continue;
    answers.add(e.answer);
    usable.push(e);
  }
  const required = options.requiredTermId
    ? usable.find((e) => e.termId === options.requiredTermId)
    : undefined;
  if (options.requiredTermId && !required) return null;
  if (usable.length < minWords) return null;

  let best: Placed[] | null = null;
  let bestScore = -Infinity;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const rest = usable.filter((e) => e !== required);
    // Shuffle, then lean toward longer words first. They leave more letters
    // to cross. The first attempt is a plain longest-first pass.
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [rest[i], rest[j]] = [rest[j]!, rest[i]!];
    }
    const jitter = attempt === 0 ? 0 : 3;
    // Words wider than the grid can only run down and make the puzzle tall,
    // so they wait until the shorter words have had their turn.
    const weight = new Map(
      rest.map((e) => [e, (e.answer.length > maxCols ? 2 : e.answer.length) + rand() * jitter] as const),
    );
    rest.sort((a, b) => weight.get(b)! - weight.get(a)!);
    const ordered = required ? [required, ...rest] : rest;
    const placed = layoutOnce(ordered, maxCols, maxRows, maxWords, rand);
    if (required && !placed.some((p) => p.entry === required)) continue;
    const b = bounds(placed);
    const height = b.maxR - b.minR + 1;
    const area = height * (b.maxC - b.minC + 1);
    // More words is better, but not at any height. Up to 8 rows the whole
    // grid sits above the pinned clue panel on a phone. Each row past that
    // costs more than a word is worth, so a 6-word puzzle that fits beats an
    // 8-word puzzle that scrolls.
    const tall = Math.max(0, height - CROSSWORD_COMFORT_ROWS);
    const score = placed.length * 100 - tall * 250 - area / 2;
    if (score > bestScore) {
      best = placed;
      bestScore = score;
    }
  }
  if (!best || best.length < minWords) return null;
  return finalize(best);
}

/** The cells a word covers, in order. */
export function crosswordWordCells(word: Pick<CrosswordWord, 'row' | 'col' | 'direction' | 'answer'>): Array<[number, number]> {
  return cellsOf(word, word.answer.length);
}

/** Minutes a puzzle of this size usually takes, for the "about N min" label. */
export function crosswordMinutes(wordCount: number): number {
  return Math.max(1, Math.round((wordCount * 25) / 60));
}

export interface LessonCrosswordArgs {
  /** The lesson's current term. It is always in the puzzle. */
  primary: TermRow;
  /** Candidate terms, usually the module or path the lesson draws from. */
  pool: readonly TermRow[];
  /** Only terms in this set join the puzzle beside the primary term. */
  seenTermIds: ReadonlySet<string>;
  seed: string;
}

/**
 * Crossword for a lesson card: the current term plus terms the learner has
 * already met. Unseen terms are left out, because a definition clue for a word
 * nobody has taught you yet is a guess, not a review.
 */
export function buildLessonCrossword({ primary, pool, seenTermIds, seed }: LessonCrosswordArgs): CrosswordPuzzle | null {
  if (!primary) return null;
  const candidates = [primary, ...pool.filter((t) => t && t.id !== primary.id && seenTermIds.has(t.id))];
  const entries = crosswordEntriesFromTerms(candidates);
  if (!entries.some((e) => e.termId === primary.id)) return null;
  return buildCrossword(entries, { seed, requiredTermId: primary.id });
}

export interface PracticeCrosswordArgs {
  /** Every term of the path or module being practiced. */
  terms: readonly TermRow[];
  progressByTermId: Record<string, { correct_count?: number; incorrect_count?: number; next_review_at?: string | null }>;
  seed: string;
}

/**
 * Crossword for the practice page, where the learner asked for a puzzle.
 * Terms already met come first, the ones due soonest leading. Only when those
 * cannot make a puzzle are unmet terms let in, and the caller is told so it
 * can say so on screen.
 */
export function buildPracticeCrossword({
  terms,
  progressByTermId,
  seed,
}: PracticeCrosswordArgs): { puzzle: CrosswordPuzzle; includesUnseen: boolean } | null {
  const safeTerms = Array.isArray(terms) ? terms.filter(Boolean) : [];
  const progress = progressByTermId && typeof progressByTermId === 'object' ? progressByTermId : {};
  const answered = (id: string) => {
    const row = progress[id];
    return !!row && (row.correct_count ?? 0) + (row.incorrect_count ?? 0) > 0;
  };
  const dueAt = (id: string) => {
    const at = progress[id]?.next_review_at;
    const time = at ? new Date(at).getTime() : NaN;
    return isNaN(time) ? Number.MAX_SAFE_INTEGER : time;
  };
  const seen = safeTerms
    .filter((t) => answered(t.id))
    .sort((a, b) => dueAt(a.id) - dueAt(b.id) || a.id.localeCompare(b.id));
  const fromSeen = buildCrossword(crosswordEntriesFromTerms(seen.slice(0, 16)), { seed });
  if (fromSeen) return { puzzle: fromSeen, includesUnseen: false };
  const unseen = safeTerms.filter((t) => !answered(t.id)).sort((a, b) => a.id.localeCompare(b.id));
  const mixed = buildCrossword(crosswordEntriesFromTerms([...seen, ...unseen].slice(0, 24)), { seed });
  return mixed ? { puzzle: mixed, includesUnseen: unseen.length > 0 } : null;
}
