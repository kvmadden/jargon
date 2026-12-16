import { careIds } from './study-path';
import type { CareId } from './study-path';
import type { Progress, RecordOfCase } from './progress';

export type Round = { base: number; day: number; left: number[]; retry: boolean };
export type Rounds = Partial<Record<CareId, Round>>;
export type Due = { id: CareId; state: Round; due: number };
const ms = 86400000;

// Count local calendar days, even when a clock change makes one day 23 or 25 hours.
export function localDay(timestamp: number) {
  const d = new Date(timestamp);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / ms;
}
export function dayLabel(day: number) {
  return new Date(day * ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}
export function dueDay(round: Round) {
  return round.day + (round.retry ? 1 : round.left.length === 3 ? 2 : round.left.length === 2 ? 7 : 21);
}
export function firstRecall(record: RecordOfCase): Round {
  return { base: record.updated, day: localDay(record.updated), left: [0,1,2], retry: record.missed.length > 0 };
}
export function upcoming(data: Progress, rounds: Rounds) {
  const queue: Due[] = [];
  for (const id of careIds) {
    const rec = data[id];
    if (!rec?.done || !Number.isFinite(localDay(rec.updated)) || rec.updated <= 0) continue;
    const saved = rounds[id];
    // A fresh pass or correction restarts this topic from its new completion date.
    const state = saved?.base === rec.updated ? saved : firstRecall(rec);
    if (state.left.length) queue.push({ id, state, due: dueDay(state) });
  }
  return queue.sort((a,b) => a.due - b.due || Number(b.state.retry) - Number(a.state.retry));
}

// An error moves the question behind its siblings. Clear a round only on a correct first attempt.
export function answerRound(state: Round, correct: boolean, today: number): Round {
  const [current, ...rest] = state.left;
  if (current === undefined || today < dueDay(state)) return state;
  return { base: state.base, day: today, left: correct ? rest : [...rest, current], retry: !correct };
}

// One record per user and week prevents a write for one topic overwriting a second tab’s work on another.
export function recallKey(user: string, id: CareId) {
  return 'jargon:recall:v1:' + JSON.stringify([user,id]);
}

export function readRound(user: string, id: CareId): Round | undefined {
  try {
    const raw = JSON.parse(localStorage.getItem(recallKey(user,id)) ?? 'null');
    if (!raw || !Number.isSafeInteger(raw.base) || raw.base <= 0 || !Number.isSafeInteger(raw.day)
      || raw.day < localDay(raw.base) || raw.day > localDay(Date.now()) + 1
      || typeof raw.retry !== 'boolean' || !Array.isArray(raw.left) || raw.left.length > 3
      || !raw.left.every((n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 3)
      || new Set(raw.left).size !== raw.left.length || (!raw.left.length && raw.retry)) return;
    return {base: raw.base, day: raw.day, left: raw.left, retry: raw.retry};
  } catch { return; }
}

export function readRounds(user: string): Rounds {
  return Object.fromEntries(careIds.map(id => [id,readRound(user,id)]));
}

export function saveRound(user: string, id: CareId, state: Round) {
  try {
    const { base, day, left, retry } = state;
    localStorage.setItem(recallKey(user,id), JSON.stringify({ base, day, left, retry }));
    return true;
  } catch { return false; }
}
