import { describe, expect, it } from 'vitest';
import { isAppleTouchDevice, reminderSupport, vapidKeyBytes } from './push-reminders';

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

function fake(opts: { ua: string; push: boolean; standalone?: boolean; permission?: string; hasKey?: boolean; touch?: number; platform?: string }) {
  const navigator = {
    userAgent: opts.ua,
    maxTouchPoints: opts.touch ?? 0,
    platform: opts.platform ?? '',
    standalone: opts.standalone,
    ...(opts.push ? { serviceWorker: {} } : {}),
  } as unknown as Navigator;
  const window = {
    matchMedia: () => ({ matches: false }),
    ...(opts.push ? { PushManager: function () {}, Notification: { permission: opts.permission ?? 'default' } } : {}),
  } as unknown as Window;
  return { navigator, window, hasKey: opts.hasKey ?? true };
}

describe('reminderSupport', () => {
  it('is ready in the Home Screen app on an iPhone', () => {
    expect(reminderSupport(fake({ ua: iphone, push: true, standalone: true }))).toBe('ready');
  });

  it('asks for the Home Screen in an iPhone browser tab', () => {
    expect(reminderSupport(fake({ ua: iphone, push: false }))).toBe('needs-home-screen');
    expect(reminderSupport(fake({ ua: iphone, push: true, standalone: false }))).toBe('needs-home-screen');
  });

  it('is ready in a desktop browser with push', () => {
    expect(reminderSupport(fake({ ua: mac, push: true }))).toBe('ready');
  });

  it('reports a refusal at the system prompt as blocked', () => {
    expect(reminderSupport(fake({ ua: mac, push: true, permission: 'denied' }))).toBe('blocked');
  });

  it('is unsupported with no push, no key or no browser', () => {
    expect(reminderSupport(fake({ ua: mac, push: false }))).toBe('unsupported');
    expect(reminderSupport(fake({ ua: mac, push: true, hasKey: false }))).toBe('unsupported');
    expect(reminderSupport(null)).toBe('unsupported');
  });

  it('treats an iPad that calls itself a Mac as an Apple touch device', () => {
    expect(isAppleTouchDevice({ userAgent: mac, maxTouchPoints: 5, platform: 'MacIntel' })).toBe(true);
    expect(isAppleTouchDevice({ userAgent: mac, maxTouchPoints: 0, platform: 'MacIntel' })).toBe(false);
  });
});

describe('vapidKeyBytes', () => {
  it('decodes base64url, with or without padding', () => {
    expect(Array.from(vapidKeyBytes('AQID'))).toEqual([1, 2, 3]);
    expect(Array.from(vapidKeyBytes('-_8'))).toEqual([251, 255]);
    expect(vapidKeyBytes('BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U')).toHaveLength(65);
  });
});
