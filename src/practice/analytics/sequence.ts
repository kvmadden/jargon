import { caseByKey, type Area } from '../range/registry';
import type { Example } from './examples';

type CoreTopic = Example['kind'];
export type Topic = string;
export const domains = [
  'quality leadership and integration', 'performance and process improvement',
  'population health and care transitions', 'health data analytics', 'patient safety',
  'quality review and accountability', 'regulatory and accreditation',
] as const;

// Teaching emphasis, not an exam blueprint. Start with one of each, then go deeper on data.
export const byDomain = {
  orders: 3, reach: 2, fairness: 4, speed: 1, tracer: 6, charter: 0, timeliness: 5,
  limits: 3, voice: 5, runs: 3, mailing: 4, studies: 3, mix: 2, '95% CI': 3, signals: 1,
  tests: 3, agreement: 5, risk: 3, waits: 3, alerts: 3, forest: 3,
} satisfies Record<CoreTopic, number>;
export const topics = Object.keys(byDomain) as CoreTopic[];
export const qualityAreas: Area[] = domains.map((name, i) => ({ name, keys: topics.filter(t => byDomain[t] === i) }));
export const variants = 8;
type Totals = { count: number; right: number; last: number; revisit: boolean };
export type History = Partial<Record<Topic, Totals>>;
export const attempts = (state: History, keys?: readonly string[]) => (keys ?? Object.keys(state)).reduce((n, t) => n + (state[t]?.count ?? 0), 0);

export function chooseTopic(state: History, poolKeys: readonly string[] = topics): Topic {
  const turn = attempts(state);
  // Two intervening questions before a fresh challenge. Keep two difficult topics
  // from crowding everything else out and serve the oldest eligible miss first.
  const byAge = (a: Topic, b: Topic) => (state[a]?.last ?? 0) - (state[b]?.last ?? 0);
  const fresh = poolKeys.filter(t => (state[t]?.count ?? 0) < variants);
  const pool = fresh.length ? fresh : poolKeys;
  const spaced = pool.filter(t => !state[t] || turn - state[t]!.last >= 2);
  const due = spaced.filter(t => state[t]?.revisit);
  const available = spaced.length ? spaced : pool;
  // Leave regular space for untouched topics even after several consecutive misses.
  const exploreNew = turn % 4 === 2 && available.some(t => !state[t]) && due.length > 1;
  if (due.length && !exploreNew) {
    return due.sort(byAge)[0];
  }
  return [...available].sort((a, b) => (state[a]?.count ?? 0) - (state[b]?.count ?? 0) || byAge(a, b))[0];
}

export function record(state: History, topic: Topic, right: boolean, unsure: boolean): History {
  const old = state[topic];
  const count = (old?.count ?? 0) + 1;
  return { ...state, [topic]: {
    count, last: attempts(state) + 1, revisit: unsure || !right,
    // Count a distinct prompt once. Practicing an old one cannot inflate first attempts.
    right: (old?.right ?? 0) + Number(right && count <= variants),
  } };
}

export function domainSummary(history: History, scope: Area[] = qualityAreas) {
  return scope.map(({ name, keys: items }) => {
    const seen = items.reduce((n, t) => n + Math.min(history[t]?.count ?? 0, variants), 0);
    const right = items.reduce((n, t) => n + (history[t]?.right ?? 0), 0);
    const review = items.filter(t => history[t]?.revisit);
    return { name, seen, right, review, total: items.length * variants };
  });
}

// Device only. No draft, letter, confidence rating, date, or free text.
const key = (user: string) => 'jargon:practice:concepts:v1:' + JSON.stringify(user);
const integer = (n: unknown) => Number.isSafeInteger(n) && Number(n) >= 0 && Number(n) < 1e9;
export function readHistory(user?: string): History {
  if (!user) return {};
  try {
    const raw = JSON.parse(localStorage.getItem(key(user)) || '{}');
    const state: History = {};
    for (const t of caseByKey.keys()) {
      const row = raw?.[t];
      if (!row || !integer(row.count) || !row.count || !integer(row.right) || row.right > Math.min(row.count, variants)
        || !integer(row.last) || !row.last || typeof row.revisit !== 'boolean') continue;
      state[t] = { count: row.count, right: row.right, last: row.last, revisit: row.revisit };
    }
    const n = attempts(state);
    const turns = Object.values(state).map(v => v!.last);
    if (turns.some(i => i > n) || turns.length !== new Set(turns).size) return {};
    return state;
  } catch { return {}; }
}

export function saveHistory(user: string, state: History) {
  try { localStorage.setItem(key(user), JSON.stringify(state)); return true; }
  catch { return false; }
}
