// Vercel serverless function: the daily review reminder.
//
// Vercel Cron calls this once a day (vercel.json, 13:00 UTC, about 8 AM
// Eastern). For every device that turned the reminder on in settings it counts
// that learner's due terms and, when there is at least one, sends one web push:
// "N terms due, about M min." A learner with nothing due gets nothing.
//
// Secrets live only in the Vercel runtime: CRON_SECRET (who may call this),
// SUPABASE_SERVICE_ROLE_KEY or REMINDER_SERVICE_ROLE_KEY (read subscriptions and
// progress) and
// VAPID_PRIVATE_KEY (sign the pushes). None of them reach the client bundle.

// Named imports. web-push 4 is an ES module with no default export.
import { sendNotification, setVapidDetails } from 'web-push';
import { isPushServiceEndpoint, reminderDueCount, reminderMessage, type ReminderProgressRow } from '../../src/lib/reminder.js';

export const config = {
  runtime: 'nodejs',
  maxDuration: 60,
};

interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
}

interface SubscriptionRow {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  last_sent_on: string | null;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }

  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    res.status(503).json({ error: 'server misconfigured: CRON_SECRET missing in Vercel env' });
    return;
  }
  const authorization = req.headers.authorization;
  if (Array.isArray(authorization) || authorization !== `Bearer ${cronSecret}`) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '';
  // REMINDER_SERVICE_ROLE_KEY is the same key under a name only this job
  // reads. It lets the reminder run without also switching on the weekly
  // ingest job, which calls a paid model and reads SUPABASE_SERVICE_ROLE_KEY.
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.REMINDER_SERVICE_ROLE_KEY || '';
  const vapidPublic = process.env.VITE_VAPID_PUBLIC_KEY ?? '';
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY ?? '';
  const missing = [
    !supabaseUrl && 'SUPABASE_URL',
    !serviceKey && 'SUPABASE_SERVICE_ROLE_KEY or REMINDER_SERVICE_ROLE_KEY',
    !vapidPublic && 'VITE_VAPID_PUBLIC_KEY',
    !vapidPrivate && 'VAPID_PRIVATE_KEY',
  ].filter(Boolean);
  if (missing.length > 0) {
    res.status(500).json({ error: `server misconfigured: ${missing.join(', ')} missing in Vercel env` });
    return;
  }

  // ?dry=1 counts what would go out and sends nothing. For checking the job by hand.
  const dry = req.query?.dry === '1';
  const rest = (path: string, init: RequestInit = {}) =>
    fetch(`${supabaseUrl}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: serviceKey,
        authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        ...(init.headers ?? {}),
      },
    });

  try {
    setVapidDetails(process.env.VAPID_SUBJECT ?? 'https://jargon.kvmadden.com', vapidPublic, vapidPrivate);

    const subsRes = await rest('push_subscriptions?select=id,user_id,endpoint,p256dh,auth,last_sent_on');
    if (!subsRes.ok) {
      res.status(502).json({ error: `could not read push_subscriptions: ${subsRes.status}` });
      return;
    }
    const subs = (await subsRes.json()) as SubscriptionRow[];

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const dueByUser = new Map<string, number>();
    const tally = { devices: subs.length, sent: 0, nothing_due: 0, already_sent_today: 0, expired: 0, failed: 0, refused: 0, dry };

    for (const sub of subs) {
      // The endpoint came from a browser. Only post to the push services
      // browsers really use, never to an address a learner made up.
      if (!isPushServiceEndpoint(sub.endpoint)) {
        tally.refused += 1;
        continue;
      }
      if (sub.last_sent_on === today) {
        tally.already_sent_today += 1;
        continue;
      }
      let due = dueByUser.get(sub.user_id);
      if (due === undefined) {
        const progressRes = await rest(
          `user_progress?select=mastery_score,correct_count,next_review_at&user_id=eq.${encodeURIComponent(sub.user_id)}&next_review_at=lte.${encodeURIComponent(now.toISOString())}`,
        );
        if (!progressRes.ok) {
          tally.failed += 1;
          continue;
        }
        due = reminderDueCount((await progressRes.json()) as ReminderProgressRow[], now);
        dueByUser.set(sub.user_id, due);
      }
      const message = reminderMessage(due);
      if (!message) {
        tally.nothing_due += 1;
        continue;
      }
      if (dry) {
        tally.sent += 1;
        continue;
      }
      const row = `push_subscriptions?id=eq.${encodeURIComponent(sub.id)}`;
      try {
        await sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(message),
          // A reminder nobody saw by the evening is not worth delivering.
          { TTL: 12 * 60 * 60, urgency: 'normal' },
        );
        tally.sent += 1;
        const stamped = await rest(row, { method: 'PATCH', body: JSON.stringify({ last_sent_on: today, last_error: null }) });
        if (!stamped.ok) tally.failed += 1;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          // The device dropped the subscription (app removed, permission withdrawn).
          tally.expired += 1;
          await rest(row, { method: 'DELETE' });
        } else {
          tally.failed += 1;
          await rest(row, { method: 'PATCH', body: JSON.stringify({ last_error: `push service answered ${status ?? 'no status'}` }) });
        }
      }
    }

    // Vercel's cron alerting keys on this status. Every send failing is an outage.
    const allFailed = tally.failed > 0 && tally.sent === 0;
    res.status(allFailed ? 502 : 200).json(tally);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : String(err) });
  }
}
