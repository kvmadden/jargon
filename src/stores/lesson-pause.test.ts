import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TermRow } from '../lib/database.types';
import { useUserStore } from './user-store';
import { lessonCheckpoint, useLessonStore } from './lesson-store';

const session = useLessonStore.getState;
const signIn = (id: string) => useUserStore.setState({ user: { id } as never });
const terms = [{ id: 'a' }, { id: 'b' }] as TermRow[];
const hit = { termId: 'a', outcome: 'correct', quizType: 'mc', xpEarned: 10 } as const;

describe('paused lessons', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    signIn('one');
    session().reset();
    session().start(null, terms, 'review');
  });
  afterEach(() => {
    session().reset();
    useUserStore.setState({ user: null });
    vi.useRealTimers();
  });

  it('restores an interrupted review without replaying completed work or counting idle time', async () => {
    const id = session().sessionId;
    session().submitCard(hit, 'advance');
    vi.advanceTimersByTime(300);
    session().pause();
    vi.advanceTimersByTime(20_000);
    session().pause();
    session().start(null, [terms[0]!]);
    await useLessonStore.persist.rehydrate();
    session().resume();
    session().resume();
    expect(session()).toMatchObject({ currentIndex: 1, sessionId: id, mode: 'review', pausedAt: null });
    expect(session().totals().xp).toBe(10);
    vi.advanceTimersByTime(200);
    session().submitCard({ ...hit, termId: 'b' }, 'advance');
    expect(session().results[1]?.timeMs).toBe(500);
    expect(session().currentIndex).toBe(2);
    session().submitCard({ ...hit, termId: 'b' }, 'advance');
    expect(session().totals().xp).toBe(20);
  });

  it('preserves the sentence detour, learned card and a missed term across pauses', async () => {
    session().markLearnCardSeen('a');
    session().submitCard(hit, 'sentence');
    session().pause();
    await useLessonStore.persist.rehydrate();
    session().resume();
    expect(session()).toMatchObject({ currentIndex: 0, sentenceModeFor: 'a', learnCardSeenForTerm: { a: true } });
    session().submitCard({ ...hit, quizType: 'sentence', outcome: 'wrong', xpEarned: 0 }, 'retry');
    session().pause();
    await useLessonStore.persist.rehydrate();
    session().resume();
    expect(session()).toMatchObject({ currentIndex: 1, sentenceModeFor: null, relearnCount: { a: 1 } });
    expect(session().terms.map(t => t.id)).toEqual(['a', 'b', 'a']);
    expect(session().results).toHaveLength(2);
    expect(session().totals().xp).toBe(10);
  });

  it('keeps a distinct pause for each account across sign-outs, starts and discards', async () => {
    const first = session().sessionId;
    session().submitCard(hit, 'advance');
    session().pause();
    useUserStore.setState({ user: null });
    expect(session()).toMatchObject({ active: false, terms: [], results: [], sessionId: '' });
    signIn('two');
    session().resume();
    session().submitCard(hit, 'advance');
    expect(session()).toMatchObject({ active: false, terms: [], results: [] });
    session().start(null, [terms[1]!]);
    const second = session().sessionId;
    expect(session()).toMatchObject({ ownerId: 'two', currentIndex: 0, terms: [{ id: 'b' }] });
    signIn('two'); // token refresh
    expect(session().pausedAt).toBeNull();
    signIn('one'); // automatically pause the other account before switching
    await useLessonStore.persist.rehydrate();
    expect(session()).toMatchObject({ ownerId: 'one', sessionId: first, currentIndex: 1, mode: 'review' });
    expect(session().pausedAt).not.toBeNull();
    session().resume();
    expect(session().totals().xp).toBe(10);
    session().reset();
    signIn('two');
    expect(session()).toMatchObject({ ownerId: 'two', sessionId: second, currentIndex: 0, results: [] });
    expect(session().pausedAt).not.toBeNull();
    session().reset();
    signIn('one');
    expect(session().active).toBe(false);
  });

  it('recovers a pending summary once even if another route tries to start first', async () => {
    const id = session().sessionId;
    session().submitCard(hit, 'advance');
    session().submitCard({ ...hit, termId: 'b' }, 'advance');
    signIn('another');
    session().start(null, [terms[1]!]);
    session().pause();
    signIn('one');
    await useLessonStore.persist.rehydrate();
    session().start(null, terms);
    expect(session().sessionId).toBe(id);
    expect(lessonCheckpoint(session(), 'one')?.to).toBe('/lesson/summary');
    expect(lessonCheckpoint(session(), 'two')).toBeNull();
    session().markCounted(id);
    signIn('another');
    expect(session().hasCounted(id)).toBe(false);
    expect(session().terms).toEqual([terms[1]]);
    session().reset();
    signIn('one');
    await useLessonStore.persist.rehydrate();
    expect(lessonCheckpoint(session(), 'one')).toBeNull();
    expect(session().hasCounted(id)).toBe(true);
    session().start(null, terms);
    expect(session().sessionId).not.toBe(id);
  });

  it('does not block a new start after explicitly discarding the paused session', () => {
    const id = session().sessionId;
    session().pause();
    session().reset();
    session().start(null, terms);
    expect(session().sessionId).not.toBe(id);
    expect(session().pausedAt).toBeNull();
  });
});
