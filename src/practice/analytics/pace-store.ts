// A mix is reconstructed from catalog keys, never from a saved search, prompt,
// selected answer or personal text. Keep v1 set lengths readable.
export type TurnMark = { topic: string; count: number; recorded: boolean };
export type Pace = { amount: number; done: number; paused: boolean; turn?: TurnMark };
export const initial = { amount: 0, done: 0, paused: false };
export const sizes = [3, 5, 10];
const key = (user: string, keys: readonly string[]) => 'jargon:practice:pace:v1:' + JSON.stringify([user, ...keys]);
const latest = (user: string) => 'jargon:practice:last-mix:v1:' + JSON.stringify(user);
const count = (n: number) => Number.isSafeInteger(n) && n >= 0 && n < 1e9;

export function readPace(user: string | undefined, keys: string[]): Pace {
  if (!user) return initial;
  try {
    const p = JSON.parse(localStorage.getItem(key(user, keys)) ?? 'null');
    if (!p || !(p.amount === 0 || sizes.includes(p.amount)) || !count(p.done) ||
        (p.amount && p.done > p.amount) || typeof p.paused !== 'boolean') return initial;
    const { amount, done, paused, turn } = p;
    const valid = turn && keys.includes(turn.topic) && count(turn.count) && typeof turn.recorded === 'boolean';
    return { amount, done, paused, turn: valid ? { topic: turn.topic, count: turn.count, recorded: turn.recorded } : undefined };
  } catch { return initial; }
}

function readIndex(user: string): string[] | undefined {
  const ids = JSON.parse(localStorage.getItem(latest(user)) ?? 'null');
  if (Array.isArray(ids) && ids.length && ids.length <= 512 && ids.length === new Set(ids).size &&
      ids.every(k => typeof k === 'string' && k.length > 0 && k.length <= 128)) return ids;
}

export function lastMix(user: string, includeFinished = false) {
  try {
    const keys = user && readIndex(user);
    if (!keys) return;
    const p = readPace(user, keys);
    if (!p.paused && !p.amount && !p.turn) return;
    if (!includeFinished && p.amount && p.done >= p.amount) return;
    const progress = p.amount ? p.done + ' of ' + p.amount : String(p.done);
    return { keys, label: 'resume mixed practice · ' + progress + ' answered' };
  } catch { return; }
}

export function writePace(user: string, keys: string[], p: Pace) {
  const id = key(user, keys);
  if (p.amount || p.paused || p.turn) {
    localStorage.setItem(id, JSON.stringify(p));
    localStorage.setItem(latest(user), JSON.stringify(keys));
  } else {
    localStorage.removeItem(id);
    if (localStorage.getItem(latest(user)) === JSON.stringify(keys)) localStorage.removeItem(latest(user));
  }
}
