import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkAllowlist } from './data';
import { supabase } from './supabase';
import { forgetInvite, inviteRemembered, recheckInvite, rememberInvite, takeInviteDenied } from './invite-cache';

vi.mock('./data', () => ({ checkAllowlist: vi.fn() }));
vi.mock('./supabase', () => ({ supabase: { auth: { signOut: vi.fn(), getSession: vi.fn() } } }));

describe('invite cache', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: { user: { id: 'a' } } } } as any);
  });

  it('remembers one account and no other', () => {
    expect(inviteRemembered('a')).toBe(false);
    rememberInvite('a');
    expect(inviteRemembered('a')).toBe(true);
    expect(inviteRemembered('b')).toBe(false);
    forgetInvite();
    expect(inviteRemembered('a')).toBe(false);
  });

  it('signs out and forgets when the background check says not invited', async () => {
    rememberInvite('a');
    vi.mocked(checkAllowlist).mockResolvedValue({ allowed: false } as any);
    expect(await recheckInvite('a')).toBe('denied');
    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
    expect(inviteRemembered('a')).toBe(false);
    expect(takeInviteDenied()).toBe(true);
    expect(takeInviteDenied()).toBe(false);
  });

  it('never signs out a different account that signed in while the check was out', async () => {
    rememberInvite('a');
    vi.mocked(checkAllowlist).mockResolvedValue({ allowed: false } as any);
    vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: { user: { id: 'b' } } } } as any);
    expect(await recheckInvite('a')).toBe('unknown');
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
    expect(takeInviteDenied()).toBe(false);
  });

  it('keeps the session when the account is still invited', async () => {
    rememberInvite('a');
    vi.mocked(checkAllowlist).mockResolvedValue({ allowed: true } as any);
    expect(await recheckInvite('a')).toBe('allowed');
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
    expect(inviteRemembered('a')).toBe(true);
  });

  it('changes nothing when the check cannot be reached', async () => {
    rememberInvite('a');
    vi.mocked(checkAllowlist).mockRejectedValue(new Error('offline'));
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await recheckInvite('a')).toBe('unknown');
    spy.mockRestore();
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
    expect(inviteRemembered('a')).toBe(true);
    expect(takeInviteDenied()).toBe(false);
  });
});
