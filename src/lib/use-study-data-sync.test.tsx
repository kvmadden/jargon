import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlanGoal } from './plan';

vi.mock('./data', () => ({
  fetchAllTerms: vi.fn(async () => []),
  fetchUserProgress: vi.fn(async () => ({})),
  fetchStreakLog: vi.fn(async () => []),
  fetchUserProfile: vi.fn(async () => null),
}));

let resolveRemote: (value: unknown) => void = () => {};
const pushRemotePlan = vi.fn(async () => true);
vi.mock('./plan-sync', async (importOriginal) => {
  const real = await importOriginal<typeof import('./plan-sync')>();
  return {
    ...real,
    fetchRemotePlan: vi.fn(() => new Promise((r) => { resolveRemote = r; })),
    pushRemotePlan: (...args: unknown[]) => pushRemotePlan(...(args as [])),
  };
});

vi.mock('../stores/user-store', () => ({
  useUserStore: (pick: (s: { user: { id: string } }) => unknown) => pick({ user: { id: 'u1' } }),
}));

import { useStudyData } from './use-study-data';
import { loadPlanCopy, saveGoals } from './plan';

function goal(id: string): PlanGoal {
  return { id, programId: 'pmp-exam', name: null, targetDate: null, startedOn: '2026-12-09', startMastered: 0, startStarted: 0, source: 'you' };
}

describe('plan sync inside useStudyData', () => {
  beforeEach(() => {
    window.localStorage.clear();
    pushRemotePlan.mockClear();
  });

  it('never lets a late account copy overwrite a save made while it loaded', async () => {
    saveGoals('u1', [goal('old')], '2026-12-09T08:00:00.000Z');
    const { result } = renderHook(() => useStudyData());
    await waitFor(() => expect(result.current.goals.map((g) => g.id)).toEqual(['old']));

    act(() => {
      result.current.setGoals([goal('just-added')]);
    });
    // The account copy, newer than the device copy at load but older than the edit, arrives late.
    await act(async () => {
      resolveRemote({ goals: [goal('from-laptop')], updatedAt: '2026-12-09T09:00:00.000Z' });
    });

    expect(result.current.goals.map((g) => g.id)).toEqual(['just-added']);
    expect(loadPlanCopy('u1').goals.map((g) => g.id)).toEqual(['just-added']);
    // Only the edit was pushed, never the stale copy read at load.
    expect(pushRemotePlan).toHaveBeenCalledTimes(1);
    expect(pushRemotePlan.mock.calls[0]).toEqual(['u1', expect.objectContaining({ goals: [goal('just-added')] })]);
  });

  it('takes a newer account copy when nothing was edited, and keeps the old device goals aside', async () => {
    window.localStorage.setItem('jargon-plan:u1', JSON.stringify({ version: 1, goals: [goal('old-phone')] }));
    const { result } = renderHook(() => useStudyData());
    await act(async () => {
      resolveRemote({ goals: [goal('from-laptop')], updatedAt: '2026-12-09T09:00:00.000Z' });
    });
    await waitFor(() => expect(result.current.goals.map((g) => g.id)).toEqual(['from-laptop']));
    const backup = JSON.parse(window.localStorage.getItem('jargon-plan-backup:u1') ?? '{}');
    expect(backup.goals.map((g: PlanGoal) => g.id)).toEqual(['old-phone']);
    expect(pushRemotePlan).not.toHaveBeenCalled();
  });

  it('keeps a stamped device plan aside when a newer account copy with other goals replaces it', async () => {
    // Saved on this phone after the sync code shipped but before the table went live.
    saveGoals('u1', [goal('phone-edit')], '2026-12-09T08:00:00.000Z');
    const { result } = renderHook(() => useStudyData());
    await act(async () => {
      resolveRemote({ goals: [goal('laptop-edit')], updatedAt: '2026-12-09T09:00:00.000Z' });
    });
    await waitFor(() => expect(result.current.goals.map((g) => g.id)).toEqual(['laptop-edit']));
    const backup = JSON.parse(window.localStorage.getItem('jargon-plan-backup:u1') ?? '{}');
    expect(backup.goals.map((g: PlanGoal) => g.id)).toEqual(['phone-edit']);
  });

  it('writes no backup when the account copy holds the same goals', async () => {
    saveGoals('u1', [goal('same')], '2026-12-09T08:00:00.000Z');
    const { result } = renderHook(() => useStudyData());
    await act(async () => {
      resolveRemote({ goals: [goal('same')], updatedAt: '2026-12-09T09:00:00.000Z' });
    });
    await waitFor(() => expect(loadPlanCopy('u1').updatedAt).toBe('2026-12-09T09:00:00.000Z'));
    expect(result.current.goals.map((g) => g.id)).toEqual(['same']);
    expect(window.localStorage.getItem('jargon-plan-backup:u1')).toBeNull();
  });
  it('never replaces the first backup on a later sync', async () => {
    window.localStorage.setItem('jargon-plan-backup:u1', JSON.stringify({ version: 1, goals: [goal('original')], updatedAt: null }));
    saveGoals('u1', [goal('synced-once')], '2026-12-09T08:00:00.000Z');
    const { result } = renderHook(() => useStudyData());
    await act(async () => {
      resolveRemote({ goals: [goal('laptop-edit')], updatedAt: '2026-12-09T09:00:00.000Z' });
    });
    await waitFor(() => expect(result.current.goals.map((g) => g.id)).toEqual(['laptop-edit']));
    const backup = JSON.parse(window.localStorage.getItem('jargon-plan-backup:u1') ?? '{}');
    expect(backup.goals.map((g: PlanGoal) => g.id)).toEqual(['original']);
  });
});
