import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudyData } from './use-study-data';
import { invalidateTermsCache } from './terms-cache';
import { useUserStore } from '../stores/user-store';

const termsQuery = vi.fn();

vi.mock('./supabase', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        order: () => {
          if (table === 'terms') return termsQuery();
          return Promise.resolve({ data: [], error: null });
        },
      }),
    }),
  },
}));

vi.mock('./data', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./data')>();
  return {
    ...actual,
    fetchUserProgress: vi.fn().mockResolvedValue({}),
    fetchStreakLog: vi.fn().mockResolvedValue([]),
    fetchUserProfile: vi.fn().mockResolvedValue(null),
  };
});

const term = (id: string) => ({
  id,
  term: id,
  path: 'git-cli',
  domain: 'coding',
  difficulty: 1,
  one_line_definition: 'x',
  long_definition: 'x',
  example_in_sentence: 'x',
  why_it_matters: 'x',
  related_terms: [],
  prerequisites: [],
  stretch_term: null,
  multiple_choice_distractors: ['a', 'b', 'c'],
});

describe('useStudyData and the terms cache', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    invalidateTermsCache();
    termsQuery.mockReset();
    termsQuery.mockResolvedValue({ data: [term('t1'), term('t2')], error: null });
    useUserStore.setState({ user: { id: 'curator' } as never, session: null, loading: false });
  });
  afterEach(() => {
    vi.useRealTimers();
    invalidateTermsCache();
  });

  it('loads the dictionary once for the first screen', async () => {
    const first = renderHook(() => useStudyData());
    await waitFor(() => expect(first.result.current.status).toBe('ready'));
    expect(termsQuery).toHaveBeenCalledTimes(1);
  });

  it('with reuseTerms, a screen opened after the cache aged out does not fetch the dictionary again', async () => {
    const first = renderHook(() => useStudyData());
    await waitFor(() => expect(first.result.current.status).toBe('ready'));
    expect(termsQuery).toHaveBeenCalledTimes(1);

    // A long lesson later: the five minute cache has expired.
    vi.setSystemTime(Date.now() + 20 * 60 * 1000);

    const summary = renderHook(() => useStudyData({ reuseTerms: true }));
    await waitFor(() => expect(summary.result.current.status).toBe('ready'));
    expect(summary.result.current.terms).toHaveLength(2);
    expect(termsQuery).toHaveBeenCalledTimes(1);
  });

  it('without reuseTerms, an expired cache still refreshes (the other screens keep their behavior)', async () => {
    const first = renderHook(() => useStudyData());
    await waitFor(() => expect(first.result.current.status).toBe('ready'));
    vi.setSystemTime(Date.now() + 20 * 60 * 1000);
    const again = renderHook(() => useStudyData());
    await waitFor(() => expect(again.result.current.status).toBe('ready'));
    expect(termsQuery).toHaveBeenCalledTimes(2);
  });
});
