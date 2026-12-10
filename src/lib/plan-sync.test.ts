import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlanGoal } from './plan';

const query = {
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  upsert: vi.fn(),
};
vi.mock('./supabase', () => ({
  supabase: {
    from: vi.fn(() => query),
  },
}));

import { fetchRemotePlan, pushRemotePlan, reconcilePlans } from './plan-sync';
import { loadPlanCopy, saveGoals } from './plan';

function goal(id: string): PlanGoal {
  return { id, programId: 'pmp-exam', name: null, targetDate: '2027-01-15', startedOn: '2026-12-09', startMastered: 0, startStarted: 0, source: 'you' };
}

describe('reconcilePlans', () => {
  const local = { goals: [goal('phone')], updatedAt: '2026-12-09T10:00:00.000Z' };

  it('keeps the device copy and writes nothing when the account copy cannot be read', () => {
    expect(reconcilePlans(local, 'unavailable')).toEqual({ goals: local.goals, pushRemote: false, saveLocal: false, from: 'device' });
  });
  it('uploads the device copy when the account has none yet', () => {
    expect(reconcilePlans(local, 'none')).toMatchObject({ goals: local.goals, pushRemote: true, saveLocal: false });
  });
  it('uploads nothing when neither copy has goals', () => {
    expect(reconcilePlans({ goals: [], updatedAt: null }, 'none').pushRemote).toBe(false);
  });
  it('takes the account copy when it changed later', () => {
    const remote = { goals: [goal('laptop')], updatedAt: '2026-12-09T11:00:00.000Z' };
    expect(reconcilePlans(local, remote)).toEqual({ goals: remote.goals, pushRemote: false, saveLocal: true, from: 'account' });
  });
  it('keeps the device copy and uploads it when it changed later', () => {
    const remote = { goals: [goal('laptop')], updatedAt: '2026-12-09T09:00:00.000Z' };
    expect(reconcilePlans(local, remote)).toMatchObject({ goals: local.goals, pushRemote: true, saveLocal: false, from: 'device' });
  });
  it('lets any account copy beat a device copy saved before sync existed', () => {
    const old = { goals: [goal('old-phone')], updatedAt: null };
    const remote = { goals: [goal('laptop')], updatedAt: '2026-01-01T00:00:00.000Z' };
    expect(reconcilePlans(old, remote).goals).toEqual(remote.goals);
  });
  it('writes nothing on a tie, since both copies already match', () => {
    const remote = { goals: [goal('laptop')], updatedAt: local.updatedAt };
    expect(reconcilePlans(local, remote)).toMatchObject({ from: 'account', saveLocal: false, pushRemote: false });
  });
  it('treats an unreadable time as oldest', () => {
    const remote = { goals: [goal('laptop')], updatedAt: 'not a time' };
    expect(reconcilePlans(local, remote).from).toBe('device');
  });
});

describe('the device copy carries its time', () => {
  beforeEach(() => window.localStorage.clear());

  it('saves and reads back the time', () => {
    saveGoals('u1', [goal('a')], '2026-12-09T10:00:00.000Z');
    expect(loadPlanCopy('u1')).toEqual({ goals: [goal('a')], updatedAt: '2026-12-09T10:00:00.000Z' });
  });
  it('reads a copy saved before sync as having no time', () => {
    window.localStorage.setItem('jargon-plan:u1', JSON.stringify({ version: 1, goals: [goal('a')] }));
    expect(loadPlanCopy('u1')).toEqual({ goals: [goal('a')], updatedAt: null });
  });
  it('reads garbage as an empty plan with no time', () => {
    window.localStorage.setItem('jargon-plan:u1', '{not json');
    expect(loadPlanCopy('u1')).toEqual({ goals: [], updatedAt: null });
  });
});

describe('fetchRemotePlan and pushRemotePlan', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('returns none when the learner has no row', async () => {
    query.maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await fetchRemotePlan('u1')).toBe('none');
  });
  it('returns the goals, cleaned, with the row time', async () => {
    query.maybeSingle.mockResolvedValue({ data: { goals: [goal('a'), { junk: true }], updated_at: '2026-12-09T10:00:00Z' }, error: null });
    expect(await fetchRemotePlan('u1')).toEqual({ goals: [goal('a')], updatedAt: '2026-12-09T10:00:00Z' });
  });
  it('returns unavailable when the table is missing or the read fails', async () => {
    query.maybeSingle.mockResolvedValue({ data: null, error: { code: 'PGRST205', message: 'table not found' } });
    expect(await fetchRemotePlan('u1')).toBe('unavailable');
    query.maybeSingle.mockRejectedValue(new Error('offline'));
    expect(await fetchRemotePlan('u1')).toBe('unavailable');
  });
  it('upserts one row per learner and reports failure without throwing', async () => {
    query.upsert.mockResolvedValue({ error: null });
    expect(await pushRemotePlan('u1', { goals: [goal('a')], updatedAt: '2026-12-09T10:00:00.000Z' })).toBe(true);
    expect(query.upsert).toHaveBeenCalledWith(
      { user_id: 'u1', goals: [goal('a')], updated_at: '2026-12-09T10:00:00.000Z' },
      { onConflict: 'user_id' },
    );
    query.upsert.mockResolvedValue({ error: { message: 'denied' } });
    expect(await pushRemotePlan('u1', { goals: [], updatedAt: null })).toBe(false);
  });
});
