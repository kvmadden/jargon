// The device side of the daily review reminder.
//
// Web Push on an iPhone works only for a site added to the Home Screen
// (iOS 16.4 and later), and the permission prompt must come from a tap. So
// the settings screen asks this module what state the device is in before it
// offers the switch, and says plainly why when it cannot.

import { supabase } from './supabase';
import { isPushServiceEndpoint } from './reminder';

export type ReminderSupport =
  /** This device can take the reminder. */
  | 'ready'
  /** An iPhone or iPad browser tab. Push works only from the Home Screen. */
  | 'needs-home-screen'
  /** The learner said no at the system prompt. Only the device settings can undo that. */
  | 'blocked'
  /** No push support here, or this build has no push key. */
  | 'unsupported';

const VAPID_PUBLIC_KEY: string | undefined = import.meta.env.VITE_VAPID_PUBLIC_KEY;

interface PushEnv {
  navigator: Navigator;
  window: Window;
  hasKey: boolean;
}

function env(): PushEnv | null {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return null;
  return { navigator, window, hasKey: !!VAPID_PUBLIC_KEY };
}

/** True for iPhone and iPad, including an iPad that reports itself as a Mac. */
export function isAppleTouchDevice(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints' | 'platform'>): boolean {
  const ua = nav.userAgent ?? '';
  if (/iPhone|iPad|iPod/.test(ua)) return true;
  return nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1;
}

/** True when the app was opened from the Home Screen rather than a browser tab. */
export function isStandalone(win: Window, nav: Navigator): boolean {
  const iosStandalone = (nav as Navigator & { standalone?: boolean }).standalone === true;
  const displayMode = typeof win.matchMedia === 'function' && win.matchMedia('(display-mode: standalone)').matches;
  return iosStandalone || displayMode;
}

export function reminderSupport(e: PushEnv | null = env()): ReminderSupport {
  if (!e) return 'unsupported';
  const { navigator: nav, window: win } = e;
  const hasPush = 'serviceWorker' in nav && 'PushManager' in win && 'Notification' in win;
  if (!hasPush) {
    // An iPhone tab has no PushManager at all until the app is on the Home Screen.
    return isAppleTouchDevice(nav) && !isStandalone(win, nav) ? 'needs-home-screen' : 'unsupported';
  }
  if (!e.hasKey) return 'unsupported';
  if (isAppleTouchDevice(nav) && !isStandalone(win, nav)) return 'needs-home-screen';
  if ((win as Window & { Notification: typeof Notification }).Notification.permission === 'denied') return 'blocked';
  return 'ready';
}

/** The push service wants the server's public key as bytes, not base64url text. */
export function vapidKeyBytes(key: string): Uint8Array<ArrayBuffer> {
  const padded = key.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(key.length / 4) * 4, '=');
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function registration(): Promise<ServiceWorkerRegistration> {
  return navigator.serviceWorker.ready;
}

/** True when this device already has the reminder turned on. */
export async function reminderEnabled(): Promise<boolean> {
  if (reminderSupport() !== 'ready') return false;
  if (Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return false;
    // The device and the server must agree. A subscription the server has no
    // row for would never be sent to, so it does not count as on.
    const { data, error } = await supabase.from('push_subscriptions').select('id').eq('endpoint', sub.endpoint).limit(1);
    return !error && Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}

export type EnableResult = 'on' | 'blocked' | 'dismissed' | 'failed';

/**
 * Turn the reminder on for this device. Must be called from a tap: it raises
 * the system permission prompt.
 */
export async function enableReminder(userId: string): Promise<EnableResult> {
  if (reminderSupport() !== 'ready' || !VAPID_PUBLIC_KEY) return 'failed';
  let permission: NotificationPermission;
  try {
    permission = await Notification.requestPermission();
  } catch {
    return 'failed';
  }
  if (permission === 'denied') return 'blocked';
  if (permission !== 'granted') return 'dismissed';
  try {
    const reg = await registration();
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKeyBytes(VAPID_PUBLIC_KEY) }));
    const json = sub.toJSON();
    const p256dh = json.keys?.p256dh;
    const auth = json.keys?.auth;
    if (!json.endpoint || !p256dh || !auth || !isPushServiceEndpoint(json.endpoint)) return 'failed';
    // Replace this device's row instead of editing it. Learners have no
    // update right on the table.
    await supabase.from('push_subscriptions').delete().eq('endpoint', json.endpoint);
    const { error } = await supabase
      .from('push_subscriptions')
      .insert({ user_id: userId, endpoint: json.endpoint, p256dh, auth });
    if (error) {
      await sub.unsubscribe().catch(() => undefined);
      return 'failed';
    }
    return 'on';
  } catch {
    return 'failed';
  }
}

/** Turn the reminder off for this device and forget it on the server. */
export async function disableReminder(): Promise<boolean> {
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return true;
    const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    if (error) return false;
    await sub.unsubscribe();
    return true;
  } catch {
    return false;
  }
}
