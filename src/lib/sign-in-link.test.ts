import { describe, expect, it } from 'vitest';
import { readPastedSignIn } from './sign-in-link';

describe('readPastedSignIn', () => {
  it('reads the link as the email carries it', () => {
    expect(readPastedSignIn('https://x.supabase.co/auth/v1/verify?token=abc123&type=magiclink&redirect_to=https://jargon.example/')).toEqual({ kind: 'token-hash', tokenHash: 'abc123', type: 'magiclink' });
    expect(readPastedSignIn('  open this: https://x.supabase.co/auth/v1/verify?token_hash=zz&type=email ')).toEqual({ kind: 'token-hash', tokenHash: 'zz', type: 'email' });
  });
  it('reads the address Safari lands on after the link', () => {
    expect(readPastedSignIn('https://jargon.example/#access_token=a.b.c&refresh_token=r1&type=magiclink')).toEqual({ kind: 'session', accessToken: 'a.b.c', refreshToken: 'r1' });
  });
  it('reads a typed code with spaces or a dash', () => {
    expect(readPastedSignIn('123 456')).toEqual({ kind: 'code', code: '123456' });
    expect(readPastedSignIn('123-456')).toEqual({ kind: 'code', code: '123456' });
    expect(readPastedSignIn('1234567890')).toEqual({ kind: 'code', code: '1234567890' });
    expect(readPastedSignIn('12345')).toBeNull();
    expect(readPastedSignIn('12345678901')).toBeNull();
  });
  it('ignores the bracket or full stop a plain-text email puts after the link', () => {
    expect(readPastedSignIn('<https://x.supabase.co/auth/v1/verify?token=abc&type=magiclink>.')).toEqual({ kind: 'token-hash', tokenHash: 'abc', type: 'magiclink' });
  });
  it('refuses anything else', () => {
    expect(readPastedSignIn('')).toBeNull();
    expect(readPastedSignIn('hello')).toBeNull();
    expect(readPastedSignIn('https://jargon.example/')).toBeNull();
    expect(readPastedSignIn('https://x.supabase.co/auth/v1/verify?token=abc&type=recovery')).toBeNull();
    expect(readPastedSignIn('12345')).toBeNull();
  });
});
