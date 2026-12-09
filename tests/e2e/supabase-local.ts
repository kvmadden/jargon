// The one place the browser tests name their local Supabase host.
//
// playwright.config.ts points the dev server at this URL, and supabase-js
// names its saved session sb-<first label of the API host>-auth-token. A spec
// that plants a session must use AUTH_STORAGE_KEY rather than typing the key,
// so a renamed host cannot leave a spec signed out. The public export maps the
// host name, so the key it derives stays right there too.
export const LOCAL_E2E_SUPABASE_URL = 'http://jargon-local.localhost:54321';

export const AUTH_STORAGE_KEY = `sb-${new URL(LOCAL_E2E_SUPABASE_URL).hostname.split('.')[0]}-auth-token`;
