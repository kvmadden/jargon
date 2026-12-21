// The Home Screen app and Safari have separate storage. Only the address
// and request time are useful on return. They confer no access.
const key = 'jargon-pending-email';
export const maxAge = 60 * 60 * 1000;
export type PendingEmail = { email: string; sentAt: number };

export function forgetEmail(request?: PendingEmail) {
  try {
    if (request && localStorage.getItem(key) !== JSON.stringify(request)) return;
    localStorage.removeItem(key);
  } catch { /* Storage is optional. */ }
}

export function readPendingEmail(): PendingEmail | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw);
    const age = Date.now() - value.sentAt;
    if (Object.keys(value).length === 2 && typeof value.email === 'string'
        && value.email.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(value.email)
        && Number.isSafeInteger(value.sentAt) && age >= 0 && age < maxAge) {
      return { email: value.email, sentAt: value.sentAt };
    }
  } catch { /* Ignore a malformed or unavailable record. */ }
  forgetEmail();
  return null;
}

export function rememberEmail(email: string): PendingEmail {
  const request = { email, sentAt: Date.now() };
  try { localStorage.setItem(key, JSON.stringify(request)); }
  catch { forgetEmail(); }
  return request;
}
