// Remembers, on this device, that this account already passed the invite
// check, so opening the app goes straight to today instead of waiting on
// "checking your invite" every time.
//
// It is a speed-up, not the gate. The check still runs on every launch, in
// the background, and a "not invited" answer signs the session out exactly as
// the splash does. A failed or slow check changes nothing.

import { checkAllowlist } from './data';
import { supabase } from './supabase';

const OK_KEY = 'jargon-invite-ok';
const DENIED_KEY = 'jargon-invite-denied';

export function inviteRemembered(userId: string): boolean {
  try {
    return window.localStorage.getItem(OK_KEY) === userId;
  } catch {
    return false;
  }
}

export function rememberInvite(userId: string): void {
  try {
    window.localStorage.setItem(OK_KEY, userId);
  } catch {
    // A device that refuses storage just checks every time.
  }
}

export function forgetInvite(): void {
  try {
    window.localStorage.removeItem(OK_KEY);
  } catch {
    // Nothing to forget.
  }
}

/** True once after a background check turned the account away. */
export function takeInviteDenied(): boolean {
  try {
    const denied = window.sessionStorage.getItem(DENIED_KEY) === '1';
    if (denied) window.sessionStorage.removeItem(DENIED_KEY);
    return denied;
  } catch {
    return false;
  }
}

export async function recheckInvite(userId: string): Promise<'allowed' | 'denied' | 'unknown'> {
  try {
    const result = await checkAllowlist();
    if (result.allowed) return 'allowed';
    // A stale answer must never sign out a newer session. If someone else
    // signed in on this device while the check was out, leave them alone.
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.id !== userId) return 'unknown';
    forgetInvite();
    try {
      window.sessionStorage.setItem(DENIED_KEY, '1');
    } catch {
      // The sign-out below still happens.
    }
    await supabase.auth.signOut();
    return 'denied';
  } catch (err) {
    console.error('[invite] background check failed', err);
    return 'unknown';
  }
}
