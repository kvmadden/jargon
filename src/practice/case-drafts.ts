import type { Challenge } from './types';

export interface AnswerDraft {
  value: string;
  feedback?: 'correct' | 'missed' | 'compare' | 'solution';
  missed: boolean;
  checks: number[];
  reply: string;
  showReply: boolean;
}

interface CaseDraft {
  queue: number[];
  position: number;
  answer: AnswerDraft;
  question: Challenge;
  updated: number;
  sequence?: number;
}

// Typing only updates tab memory. The separate one-day copy is an explicit
// snapshot of this response. It never enters scoring, backups or model context.
const drafts = new Map<string, CaseDraft & { copy: string | null }>();
const prefix = 'jargon:practice:response:v1:';
const day = 24 * 60 * 60 * 1000;
let serial = 0;

// Closed browsers cannot run a timer. Remove expired text the next time
// this learner visits practice, even if they open an unrelated case.
export function expireResponses(user: string) {
  if (!user) return;
  const owner = prefix + '[' + JSON.stringify(user) + ',';
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(owner)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      let saved;
      try { saved = JSON.parse(raw)?.saved; } catch { /* malformed copy */ }
      if (Number.isSafeInteger(saved) && saved <= Date.now() && Date.now() - saved < day) continue;
      if (localStorage.getItem(key) === raw) localStorage.removeItem(key);
    }
  } catch { /* tab-only mode */ }
}

function revision(q: Challenge) {
  let n = 2166136261;
  for (const c of JSON.stringify(q)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
}

function restore(raw: string, updated: number, challenges: Challenge[]): CaseDraft | undefined {
  if (raw.length > 48_000) return;
  const row = JSON.parse(raw);
  if (!row || row.updated !== updated || !Number.isSafeInteger(row.saved) ||
      row.saved > Date.now() || Date.now() - row.saved >= day ||
      !Array.isArray(row.queue) || !row.queue.length || row.queue.length > challenges.length ||
      !row.queue.every((i: number) => Number.isInteger(i) && i >= 0 && i < challenges.length) ||
      new Set(row.queue).size !== row.queue.length || !Number.isInteger(row.position) ||
      row.position < 0 || row.position >= row.queue.length ||
      typeof row.value !== 'string' || !row.value.trim() || row.value.length > 4000 ||
      typeof row.reply !== 'string' || row.reply.length > 2000 || typeof row.missed !== 'boolean') return;
  const question = challenges[row.queue[row.position]];
  if (question.kind === 'choice' || revision(question) !== row.revision) return;
  // Always reopen for editing. A stored payload cannot award itself credit.
  return { question, position: row.position, queue: row.queue, updated, sequence: row.saved,
    answer: { value: row.value, reply: row.reply, missed: row.missed, checks: [], showReply: false } };
}

export function caseDraft(user: string, id: string, review: boolean, preview: boolean) {
  const key = JSON.stringify([user, id, review, preview]);
  const device = prefix + key;
  const allowed = !!user && !preview;
  let previous: string | null = null;
  function replace(raw: string) {
    if (localStorage.getItem(device) !== previous) return false;
    localStorage.setItem(device, raw);
    previous = raw;
    const draft = drafts.get(key);
    if (draft) draft.copy = raw;
    return true;
  }
  return {
    read(updated: number, challenges: Challenge[]) {
      const draft = drafts.get(key);
      // A browsed-away tab owns only the copy it actually saw, even if
      // someone has since saved a different answer to the same question.
      if (draft && draft.updated === updated && draft.question === challenges[draft.queue[draft.position]!]) {
        previous = draft.copy;
        return draft;
      }
      previous = null;
      if (!allowed) return;
      try {
        const raw = localStorage.getItem(device);
        if (!raw) return;
        const saved = restore(raw, updated, challenges);
        if (saved) {
          previous = raw;
          return saved;
        }
        const row = JSON.parse(raw);
        if (row?.updated > updated && row.saved > Date.now() - day) return;
        if (localStorage.getItem(device) === raw) localStorage.removeItem(device);
      } catch { return; }
    },
    keep(draft: CaseDraft) {
      serial = Math.max(Date.now(), serial + 1);
      drafts.set(key, { ...draft, sequence: serial, copy: previous });
    },
    hasCopy() { return !!previous; },
    changedElsewhere() {
      if (!allowed) return false;
      try {
        const raw = localStorage.getItem(device);
        // Even a miss changes the case revision. Don't orphan a different
        // saved response by changing its revision out from under it.
        return raw !== null && raw !== previous && JSON.parse(raw)?.saved > Date.now() - day;
      } catch { return false; }
    },
    markMiss(updated: number) {
      // A miss changes progress, but the learner is still on this question.
      // Carry forward only the saved snapshot, never their later typing.
      if (!previous) return;
      try {
        const row = JSON.parse(previous);
        if (Date.now() - row.saved < day) replace(JSON.stringify({ ...row, updated, missed: true }));
      } catch { /* the open tab still has the response */ }
    },
    save() {
      const draft = drafts.get(key);
      if (!allowed || !draft || draft.question.kind === 'choice') return false;
      const { value, reply, missed } = draft.answer;
      if (!value.trim() || value.length > 4000 || reply.length > 2000) return false;
      try {
        const next = JSON.stringify({ value, reply, missed, updated: draft.updated, saved: Date.now(),
          revision: revision(draft.question), position: draft.position, queue: draft.queue });
        return replace(next);
      } catch { return false; }
    },
    clear() {
      if (allowed && previous) try {
        if (localStorage.getItem(device) === previous) localStorage.removeItem(device);
        previous = null;
      } catch { return false; }
      drafts.delete(key);
      return true;
    },
  };
}
