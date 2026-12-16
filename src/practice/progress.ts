import type { PracticeCase, Challenge } from './types';

// A cursor is the next challenge to solve. A miss stays on the list until the
// learner solves it again on a fresh pass. Never save answers or draft text.
export type RecordOfCase = { cursor: number; missed: number[]; done: boolean; updated: number };
export type Progress = Record<string, RecordOfCase | undefined>;
export const fresh = (): RecordOfCase => ({ cursor: 0, missed: [], done: false, updated: 0 });
export const storageKey = (user: string) => 'jargon:practice:v1:' + user;

export function readPractice(user: string, catalog: PracticeCase[]): Progress {
  const records: Progress = {};
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey(user)) || '{}');
    for (const item of catalog) {
      const r = raw?.[item.id];
      const valid = (n: number) => Number.isInteger(n) && n >= 0 && n < item.challenges.length;
      if (!r || !valid(r.cursor) || !Array.isArray(r.missed) || !Number.isFinite(r.updated)) continue;
      records[item.id] = { cursor: r.cursor, missed: [...new Set<number>(r.missed.filter(valid))],
        done: r.done === true, updated: r.updated };
    }
  } catch { /* Private browsing or malformed data. The next write is checked. */ }
  return records;
}

export function savePractice(user: string, data: Progress): boolean {
  try {
    localStorage.setItem(storageKey(user), JSON.stringify(data));
    return true;
  } catch { return false; }
}

export function preferred(items: PracticeCase[], data: Progress) {
  const active = items.filter(c => data[c.id] && !data[c.id]?.done);
  active.sort((a, b) => (data[b.id]?.updated ?? 0) - (data[a.id]?.updated ?? 0));
  return active[0] ?? items.find(c => !data[c.id]?.done) ?? items.find(c => data[c.id]?.missed.length);
}

export function markMiss(r: RecordOfCase, step: number): RecordOfCase {
  return { ...r, missed: [...new Set([...r.missed, step])], updated: Date.now() };
}

export function advance(r: RecordOfCase, step: number, total: number, retry: boolean, missed: boolean): RecordOfCase {
  const last = step + 1 >= total;
  return {
    cursor: retry ? r.cursor : last ? 0 : step + 1,
    missed: missed ? [...new Set([...r.missed, step])] : r.missed.filter(i => i !== step),
    done: r.done || (!retry && last),
    updated: Date.now(),
  };
}

export function numberValue(value: string) {
  const v = value.trim().replace('−', '-').replace(/%$/, '').trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function isCorrect(q: Challenge, value: string) {
  if (q.kind === 'choice') return value === String(q.correct);
  if (q.kind === 'brief') return false; // self-reviewed, never machine-scored
  if (q.unit !== '%' && value.includes('%')) return false;
  const n = numberValue(value);
  return n !== null && Math.abs(q.answer - n) <= (q.tolerance ?? 0.000001);
}

// A different tab may have finished a different case while this one was open.
export function mergePractice(local: Progress, remote: Progress): Progress {
  const merged = { ...local };
  for (const [id, r] of Object.entries(remote)) {
    if (r && r.updated > (local[id]?.updated ?? -1)) merged[id] = r;
  }
  return merged;
}
