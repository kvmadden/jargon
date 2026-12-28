import { memoryHooksForTrack, type MemoryHook } from './memory-hooks';

export type MemoryHookPref = {
  customHook?: string;
  useFallback?: boolean;
  dueAt?: number;
  streak?: number;
  misses?: number;
  lastReviewedAt?: number;
};

export type MemoryHookStore = Record<string, MemoryHookPref>;

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// Delayed retrieval schedule: a miss returns quickly (5 min) with the backup hook,
// while successful unaided recall expands across 1 day, 3 days, and 7 days.
const RETRIEVAL_DELAYS_MS = [1 * DAY_MS, 3 * DAY_MS, 7 * DAY_MS];
const MISS_RETRY_MS = 5 * MINUTE_MS;

const storageKey = (user: string) => 'jargon:memory-hooks:v1:' + user;

export function readMemoryHookPrefs(user: string): MemoryHookStore {
  try {
    const raw = localStorage.getItem(storageKey(user));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as MemoryHookStore)
      : {};
  } catch {
    return {};
  }
}

export function saveMemoryHookPrefs(user: string, store: MemoryHookStore): boolean {
  try {
    localStorage.setItem(storageKey(user), JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function updateMemoryHookPref(
  user: string,
  hookId: string,
  patch: Partial<MemoryHookPref>,
): MemoryHookStore {
  const current = readMemoryHookPrefs(user);
  const next: MemoryHookStore = {
    ...current,
    [hookId]: {
      ...current[hookId],
      ...patch,
    },
  };
  saveMemoryHookPrefs(user, next);
  return next;
}

export function clearCustomMemoryHook(user: string, hookId: string): MemoryHookStore {
  const current = readMemoryHookPrefs(user);
  const prev = current[hookId];
  if (!prev) return current;
  const { customHook: _removed, ...rest } = prev;
  const next: MemoryHookStore = { ...current, [hookId]: rest };
  saveMemoryHookPrefs(user, next);
  return next;
}

export function recordMemoryHookReview(
  user: string,
  hookId: string,
  { remembered, now = Date.now() }: { remembered: boolean; now?: number },
): MemoryHookStore {
  const current = readMemoryHookPrefs(user);
  const prev = current[hookId] ?? {};
  if (remembered) {
    const streak = (prev.streak ?? 0) + 1;
    const delay = RETRIEVAL_DELAYS_MS[Math.min(streak - 1, RETRIEVAL_DELAYS_MS.length - 1)]!;
    return updateMemoryHookPref(user, hookId, {
      streak,
      dueAt: now + delay,
      lastReviewedAt: now,
    });
  }
  return updateMemoryHookPref(user, hookId, {
    streak: 0,
    misses: (prev.misses ?? 0) + 1,
    useFallback: true,
    dueAt: now + MISS_RETRY_MS,
    lastReviewedAt: now,
  });
}

export function dueMemoryHooks(
  user: string,
  track: 'aigp' | 'cphq',
  now: number = Date.now(),
): MemoryHook[] {
  const prefs = readMemoryHookPrefs(user);
  return memoryHooksForTrack(track)
    .filter((hook) => {
      const dueAt = prefs[hook.id]?.dueAt;
      return typeof dueAt === 'number' && dueAt <= now;
    })
    .sort((a, b) => (prefs[a.id]?.dueAt ?? 0) - (prefs[b.id]?.dueAt ?? 0));
}
