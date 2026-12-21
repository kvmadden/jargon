import { localDay, type Round } from '../recall';
import { courses, sections } from './catalog';
import { manuals, firstFile, practiceOrder, pristineFile, type FileProgress } from './standard-files';
import { claimWalk } from './claims';
import type { Track } from './packs';

export type Mark = {
  id: string;
  changed: number;
  readAt: number;
  seen: string[];
  file: FileProgress;
  claimStep: number;
  fact: number;
  finished: boolean;
  view: 'brief' | 'books';
  rounds: Record<string, Round>;
  retryGuides: boolean;
};
export const bookmarkKey = (user: string, track: Track) =>
  'jargon:reading:v1:' + JSON.stringify([user, track]);
export function freshMark(track: Track): Mark {
  return {
    id: sections[track][0]!.card.id,
    changed: 0,
    readAt: 0,
    seen: [],
    file: firstFile(),
    claimStep: 0,
    fact: 0,
    finished: false,
    view: 'books',
    rounds: {},
    retryGuides: false,
  };
}
const index = (x: unknown, n: number): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < n;
const ids = (x: unknown): x is number[] =>
  Array.isArray(x) && x.every((n) => index(n, manuals.length)) && new Set(x).size === x.length;
function validFile(f: FileProgress) {
  const n = manuals.length;
  if (
    !f ||
    !ids(f.read) ||
    !ids(f.later) ||
    !index(f.current, n) ||
    !f.read.includes(f.current) ||
    !index(f.trial, n) ||
    !index(f.first, n + 1) ||
    typeof f.help !== 'boolean'
  )
    return false;
  if (f.stage === 'learn') return f.pick === null && f.clue === null && f.first === 0 && f.later.length === 0;
  if (
    f.read.length !== n ||
    f.current !== practiceOrder[f.trial] ||
    f.first + f.later.length !== f.trial + Number(f.stage === 'feedback')
  )
    return false;
  if (f.stage === 'choose') return f.pick === null && f.clue === null;
  if (f.stage === 'explain') return index(f.pick, n) && f.clue === null;
  return f.stage === 'feedback' && index(f.pick, n) && index(f.clue, 2);
}
function validRound(r: Round | undefined): r is Round {
  return (
    !!r &&
    Number.isSafeInteger(r.base) &&
    r.base > 0 &&
    Number.isSafeInteger(r.day) &&
    r.day >= localDay(r.base) &&
    r.day <= localDay(Date.now()) + 1 &&
    Array.isArray(r.left) &&
    r.left.every((x) => index(x, 3)) &&
    r.left.length === new Set(r.left).size &&
    typeof r.retry === 'boolean' &&
    (!r.retry || r.left.length > 0)
  );
}
function parse(text: string | null, track: Track): Mark {
  const empty = freshMark(track);
  if (!text) return empty;
  let candidate: Mark;
  try {
    candidate = JSON.parse(text);
  } catch {
    return empty;
  }
  const rows = sections[track],
    row = rows.find((r) => r.card.id === candidate?.id);
  if (
    !row ||
    !Array.isArray(candidate.seen) ||
    !candidate.seen.every((id) => rows.some((r) => r.card.id === id)) ||
    !Number.isSafeInteger(candidate.changed) ||
    candidate.changed < 0 ||
    !validFile(candidate.file) ||
    !index(candidate.claimStep, claimWalk.length) ||
    !index(candidate.fact, row.card.facts.length) ||
    typeof candidate.finished !== 'boolean'
  )
    return empty;
  const rounds: Record<string, Round> = {};
  for (const { cards } of courses[track].chapters) {
    const key = cards[0]!.id,
      r = candidate.rounds?.[key];
    if (validRound(r) && cards.every((c) => candidate.seen.includes(c.id))) rounds[key] = r;
  }
  return {
    ...candidate,
    // An unfinished pair should refer to the same case on both steps.
    file:
      !candidate.file.revision && ['choose', 'explain'].includes(candidate.file.stage)
        ? pristineFile(candidate.file, candidate.file.trial)
        : candidate.file,
    readAt: Number.isSafeInteger(candidate.readAt) ? candidate.readAt : candidate.changed,
    rounds,
    retryGuides: candidate.retryGuides === true,
    view: candidate.view === 'brief' ? 'brief' : 'books',
    seen: [...new Set(candidate.seen)],
  };
}
export function readMark(user: string, track: Track): Mark {
  try {
    return parse(localStorage.getItem(bookmarkKey(user, track)), track);
  } catch {
    return freshMark(track);
  }
}
export type SaveNotice = 'saved' | 'temporary' | 'conflict';
export function saveMark(
  user: string,
  track: Track,
  next: Mark,
  prior: Mark,
  preservePlace = false,
): SaveNotice {
  const key = bookmarkKey(user, track);
  try {
    const current = parse(localStorage.getItem(key), track);
    if (current.changed !== prior.changed) return 'conflict';
    const changed = Math.max(Date.now(), prior.changed + 1);
    const readAt = preservePlace ? current.readAt : changed;
    localStorage.setItem(key, JSON.stringify({ ...next, changed, readAt }));
    next.readAt = readAt;
    next.changed = changed;
    return 'saved';
  } catch {
    return 'temporary';
  }
}
