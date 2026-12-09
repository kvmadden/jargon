import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Splash from './splash';
import { useUserStore } from '../stores/user-store';
import { checkAllowlist } from '../lib/data';
import { supabase } from '../lib/supabase';
import { inviteRemembered, rememberInvite } from '../lib/invite-cache';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => mockNavigate };
});
vi.mock('../lib/data', () => ({ checkAllowlist: vi.fn() }));
vi.mock('../lib/supabase', () => ({
  supabase: { auth: { signInWithOtp: vi.fn(), signInWithOAuth: vi.fn(), signOut: vi.fn(), getSession: vi.fn(), verifyOtp: vi.fn(), setSession: vi.fn() } },
}));

const signedIn = (id: string) => useUserStore.setState({ user: { id, email: `${id}@example.com` } as any, session: {} as any, loading: false });
const show = () =>
  render(
    <MemoryRouter>
      <Splash />
    </MemoryRouter>,
  );

describe('Splash: an account this device already let in', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.mocked(supabase.auth.getSession).mockImplementation(async () => ({ data: { session: { user: useUserStore.getState().user } } }) as any);
    window.localStorage.setItem('jargon-seen-landing', '1');
    useUserStore.setState({ user: null, session: null, loading: false });
  });

  it('goes straight to today without the checking screen', () => {
    rememberInvite('curator');
    vi.mocked(checkAllowlist).mockReturnValue(new Promise(() => {}));
    signedIn('curator');
    show();
    expect(mockNavigate).toHaveBeenCalledWith('/home', { replace: true });
    expect(screen.queryByText(/checking your invite/i)).toBeNull();
    // The check still runs, behind the scenes.
    expect(checkAllowlist).toHaveBeenCalledTimes(1);
  });

  it('still signs the session out when that background check says not invited', async () => {
    rememberInvite('curator');
    vi.mocked(checkAllowlist).mockResolvedValue({ allowed: false } as any);
    signedIn('curator');
    show();
    await waitFor(() => expect(supabase.auth.signOut).toHaveBeenCalledTimes(1));
    expect(inviteRemembered('curator')).toBe(false);
  });

  it('does not skip the check for a different account (control)', async () => {
    rememberInvite('someone-else');
    vi.mocked(checkAllowlist).mockReturnValue(new Promise(() => {}));
    signedIn('curator');
    show();
    expect(await screen.findByText(/checking your invite/i)).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('remembers the account once the full check passes', async () => {
    vi.mocked(checkAllowlist).mockResolvedValue({ allowed: true } as any);
    signedIn('curator');
    show();
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/home', { replace: true }));
    expect(inviteRemembered('curator')).toBe(true);
  });

  it('shows the invite-only card once after a background check turned the account away', () => {
    window.sessionStorage.setItem('jargon-invite-denied', '1');
    show();
    expect(screen.getByRole('heading', { name: /invite-only/i })).toBeInTheDocument();
  });
});

describe('Splash: the link opened in another app', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem('jargon-seen-landing', '1');
    useUserStore.setState({ user: null, session: null, loading: false });
    vi.mocked(supabase.auth.signInWithOtp).mockResolvedValue({ data: {}, error: null } as any);
  });

  async function reachPaste() {
    show();
    fireEvent.change(screen.getByPlaceholderText('your email'), { target: { value: 'curator@example.com' } });
    fireEvent.submit(screen.getByRole('button', { name: /send magic link/i }));
    fireEvent.click(await screen.findByRole('button', { name: /using the home screen app/i }));
    return screen.getByLabelText(/press and hold the link in the email/i);
  }

  it('finishes the sign-in from a pasted email link', async () => {
    vi.mocked(supabase.auth.verifyOtp).mockResolvedValue({ data: {}, error: null } as any);
    const input = await reachPaste();
    fireEvent.change(input, { target: { value: 'https://x.supabase.co/auth/v1/verify?token=abc123&type=magiclink' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in with it/i }));
    await waitFor(() => expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'abc123', type: 'magiclink' }));
  });

  it('says so plainly when the paste is not a link or a code, and calls nothing', async () => {
    const input = await reachPaste();
    fireEvent.change(input, { target: { value: 'hello there' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in with it/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/doesn't look like the link or the code/i);
    expect(supabase.auth.verifyOtp).not.toHaveBeenCalled();
    expect(supabase.auth.setSession).not.toHaveBeenCalled();
  });

  it('says so when the link was already used', async () => {
    vi.mocked(supabase.auth.verifyOtp).mockResolvedValue({ data: {}, error: { message: 'expired' } } as any);
    const input = await reachPaste();
    fireEvent.change(input, { target: { value: 'https://x.supabase.co/auth/v1/verify?token=abc123&type=magiclink' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in with it/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/did not work/i);
  });
});
