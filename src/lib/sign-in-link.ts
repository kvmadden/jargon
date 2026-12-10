// The installed Home Screen app has its own storage, so a magic link that
// opens in Safari signs Safari in and leaves the app signed out. Pasting the
// link or the code from the email into the app finishes the
// sign-in where the learner actually is. This reads what was pasted.

export type PastedSignIn =
  | { kind: 'token-hash'; tokenHash: string; type: 'magiclink' | 'signup' | 'invite' | 'email' }
  | { kind: 'session'; accessToken: string; refreshToken: string }
  | { kind: 'code'; code: string };

const LINK_TYPES = new Set(['magiclink', 'signup', 'invite', 'email']);

export function readPastedSignIn(raw: string): PastedSignIn | null {
  const text = (raw ?? '').trim();
  if (!text) return null;
  const digits = text.replace(/[\s-]/g, '');
  // Supabase email codes are 6 to 10 digits, depending on the project setting.
  if (/^\d{6,10}$/.test(digits)) return { kind: 'code', code: digits };

  const match = text.match(/https?:\/\/\S+/);
  if (!match) return null;
  let url: URL;
  try {
    // Plain-text emails wrap links in brackets or end them with a full stop.
    url = new URL(match[0].replace(/[>)\].,'"]+$/, ''));
  } catch {
    return null;
  }
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  const accessToken = hash.get('access_token');
  const refreshToken = hash.get('refresh_token');
  if (accessToken && refreshToken) return { kind: 'session', accessToken, refreshToken };

  const tokenHash = url.searchParams.get('token_hash') ?? url.searchParams.get('token');
  const type = url.searchParams.get('type') ?? 'magiclink';
  if (tokenHash && LINK_TYPES.has(type)) {
    return { kind: 'token-hash', tokenHash, type: type as 'magiclink' | 'signup' | 'invite' | 'email' };
  }
  return null;
}
