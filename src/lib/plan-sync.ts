// The plan follows the account (phase 2a, 2026-12-09).
//
// The device copy (localStorage, see plan.ts) stays the first thing a screen
// shows, so the plan appears at once and still works offline. On load the app
// also reads the account copy (public.user_plans). Whichever copy changed last
// wins, and the loser is brought up to date. Every change writes both.
//
// If the account copy cannot be read (offline, or the table is not there yet)
// the device copy is used as before and nothing is lost: the next load tries
// again.

import { supabase } from './supabase';
import { parseGoals, type PlanGoal } from './plan';

export interface PlanCopy {
  goals: PlanGoal[];
  /** ISO time of the last change. Null for a device copy saved before sync existed. */
  updatedAt: string | null;
}

export type RemotePlan = PlanCopy | 'none' | 'unavailable';

export interface Reconciled {
  goals: PlanGoal[];
  /** Write this result to the account copy. */
  pushRemote: boolean;
  /** Write this result to the device copy. */
  saveLocal: boolean;
  /** Which copy won, for the log. */
  from: 'device' | 'account';
}

function time(iso: string | null): number {
  if (!iso) return Number.NEGATIVE_INFINITY;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : Number.NEGATIVE_INFINITY;
}

/**
 * Picks the copy to keep. Pure, so every case is tested without a network.
 *
 * - Account copy unreadable: keep the device copy, write nothing.
 * - No account copy yet: keep the device copy, and upload it when it has goals.
 * - Both: the newer one wins. A device copy with no time (saved before sync)
 *   loses to any account copy, so an old phone never wipes a newer plan.
 *   A tie keeps the account copy and writes nothing, since both already match.
 */
export function reconcilePlans(local: PlanCopy, remote: RemotePlan): Reconciled {
  if (remote === 'unavailable') {
    return { goals: local.goals, pushRemote: false, saveLocal: false, from: 'device' };
  }
  if (remote === 'none') {
    return { goals: local.goals, pushRemote: local.goals.length > 0, saveLocal: false, from: 'device' };
  }
  if (time(local.updatedAt) > time(remote.updatedAt)) {
    return { goals: local.goals, pushRemote: true, saveLocal: false, from: 'device' };
  }
  // Same time on both: they are already in step, so nothing is written.
  const inStep = local.updatedAt !== null && local.updatedAt === remote.updatedAt;
  return { goals: remote.goals, pushRemote: false, saveLocal: !inStep, from: 'account' };
}

/** The account copy, or 'none' when there is no row, or 'unavailable' on any error. */
export async function fetchRemotePlan(userId: string): Promise<RemotePlan> {
  try {
    const { data, error } = await supabase
      .from('user_plans')
      .select('goals, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      console.warn('[plan-sync] read failed, keeping the device copy', error);
      return 'unavailable';
    }
    if (!data) return 'none';
    const row = data as { goals: unknown; updated_at: string | null };
    return { goals: parseGoals(JSON.stringify({ goals: row.goals })), updatedAt: row.updated_at };
  } catch (err) {
    console.warn('[plan-sync] read failed, keeping the device copy', err);
    return 'unavailable';
  }
}

/** Writes the account copy. Returns false on any error, which is logged, never shown. */
export async function pushRemotePlan(userId: string, copy: PlanCopy): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_plans')
      .upsert({ user_id: userId, goals: copy.goals, updated_at: copy.updatedAt ?? new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) {
      console.warn('[plan-sync] write failed, the device copy is kept', error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[plan-sync] write failed, the device copy is kept', err);
    return false;
  }
}
