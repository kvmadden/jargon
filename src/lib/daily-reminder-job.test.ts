// The daily reminder job (api/cron/daily-reminder.ts), with the database and
// the push service replaced by fakes. Checks who gets a push, what it says,
// and that the schedule and the service worker agree with the code.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REMINDER_CRON } from './reminder';

const sendNotification = vi.fn();
// Same shape as the real package: named exports, no default.
vi.mock('web-push', () => ({ setVapidDetails: vi.fn(), sendNotification: (...a: unknown[]) => sendNotification(...a) }));

import handler from '../../api/cron/daily-reminder';

const dueRow = { mastery_score: 0.9, correct_count: 4, next_review_at: '2026-01-01T00:00:00Z' };
const sub = (id: string, user: string, last: string | null = null) => ({
  id, user_id: user, endpoint: `https://web.push.apple.com/${id}`, p256dh: 'k', auth: 'a', last_sent_on: last,
});

function run(opts: { auth?: string; query?: Record<string, string> } = {}) {
  let status = 0;
  let body: any = null;
  const res = { status(code: number) { status = code; return res; }, json(b: unknown) { body = b; } };
  return handler({ method: 'GET', headers: { authorization: opts.auth ?? 'Bearer cron' }, query: opts.query }, res).then(() => ({ status, body }));
}

describe('daily reminder job', () => {
  let subs: ReturnType<typeof sub>[];
  let progress: Record<string, unknown[]>;
  let writes: Array<{ method: string; url: string; body?: string }>;

  beforeEach(() => {
    vi.stubEnv('CRON_SECRET', 'cron');
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service');
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'pub');
    vi.stubEnv('VAPID_PRIVATE_KEY', 'priv');
    sendNotification.mockReset().mockResolvedValue({ statusCode: 201 });
    subs = [];
    progress = {};
    writes = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
      const method = init.method ?? 'GET';
      if (method !== 'GET') {
        writes.push({ method, url, body: init.body as string | undefined });
        return new Response('[]', { status: 200 });
      }
      if (url.includes('/push_subscriptions')) return new Response(JSON.stringify(subs), { status: 200 });
      const user = /user_id=eq\.([^&]+)/.exec(url)![1]!;
      return new Response(JSON.stringify(progress[user] ?? []), { status: 200 });
    }));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('refuses a caller without the cron secret', async () => {
    expect((await run({ auth: 'Bearer nope' })).status).toBe(401);
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it('names the missing setting instead of sending', async () => {
    vi.stubEnv('VAPID_PRIVATE_KEY', '');
    const out = await run();
    expect(out.status).toBe(500);
    expect(out.body.error).toContain('VAPID_PRIVATE_KEY');
  });

  it('runs on the reminder-only key when the shared service key is not set', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    expect((await run()).status).toBe(500);
    vi.stubEnv('REMINDER_SERVICE_ROLE_KEY', 'service');
    expect((await run()).status).toBe(200);
  });

  it('sends "N terms due, about M min." to a learner with terms due, and nothing to one without', async () => {
    subs = [sub('s1', 'u-due'), sub('s2', 'u-idle')];
    progress = { 'u-due': Array(12).fill(dueRow), 'u-idle': [{ ...dueRow, mastery_score: 0.1 }] };
    const out = await run();
    expect(out.status).toBe(200);
    expect(out.body).toMatchObject({ devices: 2, sent: 1, nothing_due: 1, failed: 0 });
    expect(sendNotification).toHaveBeenCalledTimes(1);
    const [target, payload] = sendNotification.mock.calls[0]!;
    expect(target.endpoint).toBe('https://web.push.apple.com/s1');
    expect(JSON.parse(payload)).toEqual({ title: 'jargon', body: '12 terms due, about 5 min.', url: '/review' });
    // The device is stamped so a retry the same day does not send again.
    expect(writes).toHaveLength(1);
    expect(writes[0]!.method).toBe('PATCH');
    expect(JSON.parse(writes[0]!.body!).last_sent_on).toBe(new Date().toISOString().slice(0, 10));
  });

  it('never posts to an address that is not a push service', async () => {
    subs = [{ ...sub('s1', 'u-due'), endpoint: 'https://internal.example/hook' }];
    progress = { 'u-due': [dueRow] };
    const out = await run();
    expect(out.body).toMatchObject({ sent: 0, refused: 1 });
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it('does not send twice in one day', async () => {
    subs = [sub('s1', 'u-due', new Date().toISOString().slice(0, 10))];
    progress = { 'u-due': [dueRow] };
    const out = await run();
    expect(out.body).toMatchObject({ sent: 0, already_sent_today: 1 });
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it('forgets a device whose subscription is gone', async () => {
    subs = [sub('s1', 'u-due')];
    progress = { 'u-due': [dueRow] };
    sendNotification.mockRejectedValue(Object.assign(new Error('gone'), { statusCode: 410 }));
    const out = await run();
    expect(out.body).toMatchObject({ sent: 0, expired: 1, failed: 0 });
    expect(writes.map((w) => w.method)).toEqual(['DELETE']);
  });

  it('reports an outage when every send fails', async () => {
    subs = [sub('s1', 'u-due')];
    progress = { 'u-due': [dueRow] };
    sendNotification.mockRejectedValue(Object.assign(new Error('boom'), { statusCode: 500 }));
    const out = await run();
    expect(out.status).toBe(502);
    expect(JSON.parse(writes[0]!.body!).last_error).toContain('500');
  });

  it('a dry run counts and sends nothing', async () => {
    subs = [sub('s1', 'u-due')];
    progress = { 'u-due': [dueRow] };
    const out = await run({ query: { dry: '1' } });
    expect(out.body).toMatchObject({ sent: 1, dry: true });
    expect(sendNotification).not.toHaveBeenCalled();
    expect(writes).toEqual([]);
  });
});

describe('reminder wiring', () => {
  const root = process.cwd();

  it('imports what the installed web-push package really exports', async () => {
    const real = await vi.importActual<Record<string, unknown>>('web-push');
    const source = readFileSync(resolve(root, 'api/cron/daily-reminder.ts'), 'utf8');
    const names = /import \{([^}]+)\} from 'web-push'/.exec(source)![1]!.split(',').map((n) => n.trim());
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(typeof real[name], `web-push export ${name}`).toBe('function');
    expect(source).not.toMatch(/import \w+ from 'web-push'/);
  });

  // Vercel runs the api functions as plain ES modules. An import of a local
  // file with no ending crashes the function on load (both cron functions did
  // this on 2026-12-08). Walk every local import the functions reach.
  it('every local file the cron functions import resolves as a plain ES module', () => {
    const importRe = /^\s*(?:import|export)\s+(type\s+)?[^'"]*?from\s+'(\.[^']*)'/gm;
    const seen = new Set<string>();
    const queue = readdirSync(resolve(root, 'api/cron')).filter((f) => f.endsWith('.ts')).map((f) => resolve(root, 'api/cron', f));
    expect(queue.length).toBeGreaterThanOrEqual(2);
    let checked = 0;
    while (queue.length > 0) {
      const file = queue.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      const source = readFileSync(file, 'utf8');
      for (const m of source.matchAll(importRe)) {
        if (m[1]) continue; // type-only imports are erased
        checked += 1;
        expect(m[2], `${file} imports ${m[2]} with no .js ending`).toMatch(/\.js$/);
        const target = resolve(dirname(file), m[2]!.replace(/\.js$/, '.ts'));
        expect(existsSync(target), `${target} exists`).toBe(true);
        queue.push(target);
      }
    }
    expect(checked).toBeGreaterThanOrEqual(3);
  });

  it('schedules the job at the time the app states', () => {
    const vercel = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'));
    const cron = vercel.crons.find((c: { path: string }) => c.path === '/api/cron/daily-reminder');
    expect(cron?.schedule).toBe(REMINDER_CRON);
  });

  it('the service worker shows the push and opens the app on a tap', () => {
    const sw = readFileSync(resolve(root, 'public/sw.js'), 'utf8');
    expect(sw).toContain("addEventListener('push'");
    expect(sw).toContain("addEventListener('notificationclick'");
    expect(sw).toContain('showNotification');
    // Every icon the notification names is a real file.
    for (const m of sw.matchAll(/icon: '([^']+)'/g)) {
      expect(() => readFileSync(resolve(root, 'public', m[1]!.replace(/^\//, '')))).not.toThrow();
    }
  });
});
