import { beforeEach, describe, expect, it } from 'vitest';
import type { TermRow } from '@/lib/database.types';
import { useLessonStore } from '@/stores/lesson-store';
import { useUserStore } from '@/stores/user-store';

const STORAGE_KEY = 'jargon-lesson-session:learner';

function makeTerm(id: string): TermRow {
  return {
    id,
    term: id,
    pronunciation: null,
    path: 'git-cli',
    domain: 'coding',
    difficulty: 1,
    one_line_definition: `definition of ${id}`,
    long_definition: `long definition of ${id}`,
    example_in_sentence: `${id} in a sentence`,
    why_it_matters: 'matters',
    related_terms: [],
    prerequisites: [],
    stretch_term: null,
    multiple_choice_distractors: ['a', 'b', 'c'],
    fill_in_blank_sentence: null,
    use_in_sentence_prompt: `Use ${id} in a sentence.`,
    source: 'curated',
    reviewed_at: null,
    reviewed_by: null,
    etymology: null,
    etymology_generated_at: null,
    created_at: '2026-01-01T00:00:00Z',
  };
}

type SavedLesson = Record<string, unknown>;

async function storage() {
  const persistStorage = useLessonStore.persist.getOptions().storage;
  if (!persistStorage) throw new Error('lesson persist storage is missing');
  return persistStorage;
}

async function resume(partial: SavedLesson) {
  const persistStorage = await storage();
  await persistStorage.setItem(STORAGE_KEY, {
    state: { ownerId: 'learner', pausedAt: null, ...partial } as never,
    version: 0,
  });
  await useLessonStore.persist.rehydrate();
}

beforeEach(async () => {
  useUserStore.setState({ user: { id: 'learner' } as never });
  useLessonStore.getState().reset();
  await useLessonStore.persist.rehydrate();
  useLessonStore.getState().reset();
});

describe('lesson session rehydrate', () => {
  it('keeps a valid in-progress lesson, including review mode and the card index', async () => {
    const term = makeTerm('fictional-branch');
    await resume({
      active: true,
      pathId: 'git-cli',
      mode: 'review',
      sessionId: 'sess-keep',
      terms: [term],
      initialTermsCount: 1,
      currentIndex: 0,
      results: [],
      countedSessionIds: ['sess-older'],
    });

    const state = useLessonStore.getState();
    expect(state.active).toBe(true);
    expect(state.mode).toBe('review');
    expect(state.sessionId).toBe('sess-keep');
    expect(state.currentIndex).toBe(0);
    expect(state.terms.map((row) => row.id)).toEqual(['fictional-branch']);
    expect(state.countedSessionIds).toEqual(['sess-older']);
  });

  it('does not assign an older ownerless session to the next learner', async () => {
    await resume({
      active: true, ownerId: null, sessionId: 'legacy',
      terms: [makeTerm('fictional-branch')], currentIndex: 0, results: [],
    });
    expect(useLessonStore.getState().active).toBe(false);
  });

  it('rejects a session saved in the wrong account slot', async () => {
    await resume({
      active: true, ownerId: 'other', sessionId: 'wrong-account',
      terms: [makeTerm('fictional-branch')], currentIndex: 0, results: [],
      countedSessionIds: ['other-session'],
    });
    expect(useLessonStore.getState()).toMatchObject({ active: false, terms: [], countedSessionIds: [] });
  });

  it('resets an active resume that has no cards left', async () => {
    await resume({
      active: true,
      pathId: 'git-cli',
      mode: 'lesson',
      sessionId: 'sess-empty',
      terms: [],
      currentIndex: 0,
    });

    const state = useLessonStore.getState();
    expect(state.active).toBe(false);
    expect(state.sessionId).toBe('');
    expect(state.terms).toEqual([]);
    expect(state.pathId).toBeNull();
  });

  it('resets when the card index, session id, or a term row is unusable', async () => {
    const term = makeTerm('fictional-commit');

    await resume({
      active: true,
      sessionId: 'sess-negative',
      terms: [term],
      currentIndex: -1,
    });
    expect(useLessonStore.getState().active).toBe(false);

    await resume({
      active: true,
      sessionId: '',
      terms: [term],
      currentIndex: 0,
    });
    expect(useLessonStore.getState().active).toBe(false);

    await resume({
      active: true,
      sessionId: 'sess-bad-term',
      terms: [null, term],
      currentIndex: 0,
    });
    expect(useLessonStore.getState().active).toBe(false);

    await resume({
      active: true,
      sessionId: 'sess-bad-id',
      terms: [{ ...term, id: 4 }],
      currentIndex: 0,
    });
    expect(useLessonStore.getState().active).toBe(false);

    await resume({
      active: true,
      sessionId: 'sess-null-index',
      terms: [term],
      currentIndex: null,
    });
    expect(useLessonStore.getState().active).toBe(false);
  });

  it('leaves an inactive snapshot alone even when its card list is empty', async () => {
    await resume({
      active: false,
      pathId: 'kept-path',
      mode: 'review',
      sessionId: '',
      terms: [],
      currentIndex: -3,
    });

    const state = useLessonStore.getState();
    expect(state.active).toBe(false);
    expect(state.pathId).toBe('kept-path');
    expect(state.mode).toBe('review');
    expect(state.currentIndex).toBe(-3);
  });

  it('replaces a non-array counted-session list during resume', async () => {
    await resume({
      active: false,
      pathId: 'kept-path',
      countedSessionIds: 'sess-not-a-list',
    });

    expect(useLessonStore.getState().countedSessionIds).toEqual([]);
    expect(useLessonStore.getState().pathId).toBe('kept-path');
  });

  it('clearStorage removes the saved session', async () => {
    useLessonStore.getState().start('git-cli', [makeTerm('fictional-branch')]);
    const persistStorage = await storage();
    expect(await persistStorage.getItem(STORAGE_KEY)).not.toBeNull();

    useLessonStore.persist.clearStorage();

    expect(await persistStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
