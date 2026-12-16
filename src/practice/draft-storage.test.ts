import { afterEach, expect, it, vi } from 'vitest';
import { caseDraft } from './case-drafts';
import { cases } from './catalog';

const questions = cases.find(c => c.id === 'delivery')!.challenges;
const response = {
  queue: questions.map((_, i) => i), position: 2, question: questions[2], updated: 7,
  answer: { value: 'fictional detail', reply: '', missed: false, checks: [], showReply: false },
};
function start(user: string) {
  const draft = caseDraft(user, 'delivery', false, false);
  draft.read(7, questions);
  draft.keep(response);
  expect(draft.save()).toBe(true);
  return draft;
}
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

it('rejects expired, mismatched and malformed copies on a fresh load', () => {
  for (const [i, patch] of [{ saved: Date.now() - 86_400_001 }, { revision: -1 }, { queue: [999] }, { value: [] }].entries()) {
    const user = 'validation-' + i;
    start(user);
    const key = localStorage.key(0)!;
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), ...patch }));
    // New references stand in for a reload so the in-memory draft cannot mask the result.
    expect(caseDraft(user, 'delivery', false, false).read(7, structuredClone(questions))).toBeUndefined();
    expect(localStorage.length).toBe(0);
  }
});

it('restores just the response as editable work and never trusts stored feedback', () => {
  start('restore');
  const key = localStorage.key(0)!;
  const row = JSON.parse(localStorage.getItem(key)!);
  expect(Object.keys(row).sort()).toEqual(['missed','position','queue','reply','revision','saved','updated','value']);
  localStorage.setItem(key, JSON.stringify({ ...row, feedback: 'correct', checks: [0, 1] }));
  const loaded = caseDraft('restore', 'delivery', false, false).read(7, structuredClone(questions));
  expect(loaded?.answer).toEqual(response.answer);
  for (const other of [caseDraft('restore', 'delivery', true, false), caseDraft('restore', 'delivery', false, true),
    caseDraft('other', 'delivery', false, false)]) expect(other.read(7, questions)).toBeUndefined();
});

it('does not overwrite or delete a newer copy in another tab', () => {
  const older = start('other-tab');
  const key = localStorage.key(0)!;
  const row = JSON.parse(localStorage.getItem(key)!);
  localStorage.setItem(key, JSON.stringify({ ...row, value: 'updated elsewhere' }));
  expect(older.save()).toBe(false);
  older.clear();
  expect(localStorage.getItem(key)).toContain('updated elsewhere');
});

it('does not lose the tab draft when device storage is blocked', () => {
  const draft = caseDraft('blocked', 'delivery', false, false);
  draft.keep(response);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error('blocked'); });
  expect(draft.save()).toBe(false);
  expect(draft.read(7, questions)?.answer.value).toBe('fictional detail');
});

it('does not adopt another tab’s copy when reopening a different unsaved answer', () => {
  const owner = start('browsing');
  const key = localStorage.key(0)!;
  const row = JSON.parse(localStorage.getItem(key)!);
  owner.keep({ ...response, answer: { ...response.answer, value: 'my unsaved changes' } });
  localStorage.setItem(key, JSON.stringify({ ...row, value: 'their saved changes' }));
  const back = caseDraft('browsing', 'delivery', false, false);
  expect(back.read(7, questions)?.answer.value).toBe('my unsaved changes');
  expect(back.save()).toBe(false);
  back.clear();
  expect(localStorage.getItem(key)).toContain('their saved changes');
});

it('a stale view cannot discard a copy from a later step', () => {
  start('later');
  const key = localStorage.key(0)!;
  const row = JSON.parse(localStorage.getItem(key)!);
  localStorage.setItem(key, JSON.stringify({ ...row, updated: 99, value: 'newer step' }));
  const back = caseDraft('later', 'delivery', false, false);
  back.read(7, questions);
  back.clear();
  expect(localStorage.getItem(key)).toContain('newer step');
});

it('removes expired responses for this learner when another practice page opens', async () => {
  const { expireResponses } = await import('./case-drafts');
  const past = vi.spyOn(Date, 'now').mockReturnValue(Date.now() - 86_400_001);
  start('expired');
  start('separate');
  past.mockRestore();
  expireResponses('expired');
  expect(localStorage.length).toBe(1);
  expect(localStorage.key(0)).toContain('separate');
});
