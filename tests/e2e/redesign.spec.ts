// The 2026-12-08 redesign, checked in a real browser: navigation, the today
// card, the plan, the sign-in fast path and the "resumed" banner.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from './test';
import { AUTH_STORAGE_KEY } from './supabase-local';
import { contentClearsTabBar } from './tab-bar-clearance';
// @ts-expect-error plain .mjs module without type declarations
import { parseTermInserts, uniqueById } from '../../scripts/lib/seed-terms.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const seed: any[] = [...uniqueById(parseTermInserts(readFileSync(path.join(ROOT, 'supabase/seed.sql'), 'utf8'))).values()];
const rows = seed
  .filter((r) => r.path === 'git-cli')
  .map((r) => ({
    ...r,
    pronunciation: r.pronunciation ?? null,
    domain: 'coding',
    related_terms: [],
    prerequisites: [],
    stretch_term: null,
    multiple_choice_distractors: ['a saved report copy', 'a workspace role', 'a filter on one visual'],
    fill_in_blank_sentence: r.fill_in_blank_sentence ?? '___',
    use_in_sentence_prompt: r.use_in_sentence_prompt ?? 'Use it in a sentence.',
    source: 'curated',
    created_at: '2026-01-01T00:00:00Z',
    expansion: null,
  }));
const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
const USER = 'user-owner';

async function world(page: Page, opts: { allowDelayMs?: number; allowed?: boolean } = {}) {
  let allowlistCalls = 0;
  await page.route('**/auth/v1/token**', (r) => r.fulfill(json({ access_token: 'fake-token', token_type: 'bearer', expires_in: 3600, user: { id: USER, email: 'learner@example.test' } })));
  await page.route('**/auth/v1/user**', (r) => r.fulfill(json({ id: USER, email: 'learner@example.test' })));
  await page.route('**/auth/v1/logout**', (r) => r.fulfill({ status: 204, body: '' }));
  await page.route('**/functions/v1/check-allowlist', async (r) => {
    allowlistCalls += 1;
    if (opts.allowDelayMs) await new Promise((res) => setTimeout(res, opts.allowDelayMs));
    await r.fulfill(json({ allowed: opts.allowed ?? true, allowed_via: 'seed' }));
  });
  await page.route('**/rest/v1/user_profile**', (r) =>
    r.fulfill(json({ user_id: USER, active_domain: 'coding', lived_icons: [], lived_icon_url: null, personalization_enabled: false, profile_version: 1 })),
  );
  await page.route('**/rest/v1/settings**', (r) =>
    r.fulfill(json({ user_id: USER, diagnostic_completed: true, streak_freezes_available: 2, last_seen_whats_new_at: null, last_seen_self_portrait_at: null })),
  );
  await page.route('**/rest/v1/streak_log**', (r) => r.fulfill(json([])));
  await page.route('**/rest/v1/user_term_renderings**', (r) => r.fulfill(json(null)));
  await page.route('**/rest/v1/user_progress**', (r) => r.fulfill(json(r.request().method() === 'GET' ? [] : {})));
  await page.route('**/rest/v1/terms**', (r) => r.fulfill(json(rows)));
  await page.route('**/functions/v1/**', (r) => (r.request().url().includes('check-allowlist') ? r.fallback() : r.fulfill(json({}))));
  await page.addInitScript(
    ([user, authKey]) => {
      const session = { access_token: 'fake-token', refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: user, email: 'learner@example.test' } };
      window.localStorage.setItem(authKey, JSON.stringify(session));
      window.localStorage.setItem('jargon-seen-landing', '1');
    },
    [USER, AUTH_STORAGE_KEY],
  );
  return { allowlistCalls: () => allowlistCalls };
}

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

test.describe('redesign', () => {
  test('navigation: a tab bar on a phone, the same places in the top bar on a wide screen', async ({ page }) => {
    await world(page);
    await page.goto('/home');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const tabs = page.locator('[data-tab-bar]');
    const top = page.locator('[data-top-nav]');
    if (isPhone(page)) {
      await expect(tabs).toBeVisible();
      await expect(top).toBeHidden();
      for (const link of await tabs.getByRole('link').all()) {
        const box = (await link.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
      // The bar is pinned to the bottom edge and nothing scrolls sideways.
      const bar = (await tabs.boundingBox())!;
      expect(Math.round(bar.y + bar.height)).toBe(page.viewportSize()!.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await tabs.getByRole('link', { name: 'plan' }).click();
    } else {
      await expect(top).toBeVisible();
      await expect(tabs).toBeHidden();
      await top.getByRole('link', { name: 'plan' }).click();
    }
    await expect(page).toHaveURL(/\/plan$/);
    await expect(page.getByRole('heading', { level: 1, name: 'your plan' })).toBeVisible();
    const nav = isPhone(page) ? tabs : top;
    await expect(nav.getByRole('link', { name: 'plan' })).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: 'words' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'words' })).toBeVisible();
    await nav.getByRole('link', { name: 'you' }).click();
    await expect(page).toHaveURL(/\/profile$/);
  });

  test('today opens on the continue card and one tap starts the lesson, with no navigation inside it', async ({ page }) => {
    await world(page);
    await page.goto('/home');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\d+ due, about \d+ min$/);
    await page.getByRole('link', { name: /^continue:/ }).click();
    await expect(page).toHaveURL(/\/lesson$/);
    await expect(page.locator('[data-tab-bar]')).toHaveCount(0);
    await expect(page.locator('[data-top-nav]')).toHaveCount(0);
  });

  test('today: start is a filled button, full width on a phone and at least 44px tall', async ({ page }) => {
    await world(page);
    await page.goto('/home');
    const card = page.getByRole('link', { name: /^continue:/ });
    const start = page.getByTestId('continue-action');
    await expect(start).toHaveText(/start/);
    const fill = await start.evaluate((el) => getComputedStyle(el).backgroundColor);
    // The violet accent, solid. A plain text link has a clear background.
    expect(fill).toBe('rgb(124, 92, 255)');
    const box = (await start.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    if (isPhone(page)) {
      const inner = await card.evaluate((el) => {
        const cs = getComputedStyle(el);
        return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      });
      expect(Math.round(box.width)).toBe(Math.round(inner));
    }
  });

  test('search: plain words, and no keyboard hints on a phone', async ({ page }) => {
    await world(page);
    await page.goto('/home');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'search terms' }).click();
    const list = page.getByRole('listbox', { name: 'commands' });
    // Control: the search opened and lists a regular place.
    await expect(list.getByRole('option', { name: /plan/ }).first()).toBeVisible();
    // The test server is a development build, which still lists the developer
    // pages. The unit tests cover a shipped build. Here: no developer wording.
    await expect(list).not.toContainText(/diagnostic|ingest|standalone|reference page/i);
    const hints = page.getByTestId('search-key-hints');
    if (isPhone(page)) await expect(hints).toBeHidden();
    else await expect(hints).toBeVisible();
  });

  test('you: profile and settings use two columns on a wide screen and one on a phone', async ({ page }) => {
    // These two pages read a few more tables than today does. Registered
    // first, so the routes in world() still win where they overlap.
    await page.route('**/rest/v1/**', (r) => r.fulfill(json([])));
    await world(page);
    for (const route of ['/profile', '/settings']) {
      await page.goto(route);
      const layout = page.locator('[data-wide-layout]');
      await expect(layout).toBeVisible();
      const boxes = await layout.evaluate((el) =>
        [...el.querySelectorAll(':scope > section, :scope > div > section')]
          .map((section) => section.getBoundingClientRect())
          .filter((b) => b.width > 0 && b.height > 0)
          .map((b) => ({ left: Math.round(b.left), right: Math.round(b.right) })),
      );
      // Control: the page has real sections to lay out.
      expect(boxes.length).toBeGreaterThan(3);
      const lefts = [...new Set(boxes.map((b) => b.left))];
      if (isPhone(page)) {
        expect(lefts.length).toBe(1);
      } else {
        expect(lefts.length).toBe(2);
        const span = Math.max(...boxes.map((b) => b.right)) - Math.min(...lefts);
        expect(span).toBeGreaterThan(800);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });

  test('the end of every main page scrolls clear of the tab bar', async ({ page }) => {
    await page.route('**/rest/v1/**', (r) => r.fulfill(json([])));
    await world(page);
    for (const route of ['/home', '/plan', '/words', '/profile', '/settings', '/term/git-clone']) {
      await page.goto(route);
      await expect(page.locator('[data-app-bar]')).toBeVisible();
      await expect(page.getByText('loading…')).toHaveCount(0);
      const clear = await contentClearsTabBar(page);
      if (!isPhone(page)) {
        expect(clear, `${route}: no tab bar on a wide screen`).toBeNull();
        continue;
      }
      expect(clear, `${route}: a phone shows the tab bar`).not.toBeNull();
      expect(clear!.gap, `${route}: last content ends under the tab bar: ${clear!.last}`).toBeGreaterThanOrEqual(0);
    }
  });

  test('a page that fails to load shows a calm card with a retry, never the raw error', async ({ page }) => {
    await world(page);
    await page.route('**/rest/v1/terms**', (r) => r.fulfill(json({ message: 'boom: relation "terms" does not exist' }, 500)));
    await page.goto('/home');
    await expect(page.getByRole('heading', { name: /couldn't load/ })).toBeVisible();
    await expect(page.getByText(/boom|relation|does not exist/)).toHaveCount(0);
    // Retry works once the service answers again.
    await page.unroute('**/rest/v1/terms**');
    await page.route('**/rest/v1/terms**', (r) => r.fulfill(json(rows)));
    await page.getByRole('button', { name: 'try again' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\d+ due, about \d+ min$/);
  });

  test('the study button starts the same session', async ({ page }) => {
    test.skip(!isPhone(page), 'the study button lives in the phone tab bar');
    await world(page);
    await page.goto('/words');
    await page.getByRole('link', { name: 'study now' }).click();
    await expect(page).toHaveURL(/\/lesson$/);
  });

  test('a goal added on the plan shows on today', async ({ page }) => {
    await world(page);
    await page.goto('/plan');
    await page.getByRole('button', { name: '+ add a goal' }).click();
    await page.getByRole('radio', { name: /PL-300 Power BI/ }).check();
    await page.getByLabel(/your own name for it/).fill('the exam');
    await page.getByLabel(/need it by/).fill('2099-01-01');
    await page.getByRole('button', { name: 'add goal' }).click();
    await expect(page.getByRole('region', { name: 'goal: the exam' })).toBeVisible();
    await page.goto('/home');
    await expect(page.getByRole('region', { name: 'goal: the exam' })).toContainText('on pace');
  });

  test('sign-in: a device that already passed the invite check opens straight on today', async ({ page }) => {
    const w = await world(page, { allowDelayMs: 4000 });
    await page.addInitScript(([user]) => window.localStorage.setItem('jargon-invite-ok', user!), [USER]);
    await page.goto('/');
    // The check is held for four seconds. Today must show well before it answers.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/due, about|done for today/, { timeout: 3000 });
    await expect(page.getByText(/checking your invite/)).toHaveCount(0);
    await expect.poll(() => w.allowlistCalls()).toBeGreaterThan(0);
  });

  test('sign-in: a first launch on a device still waits for the invite check (control)', async ({ page }) => {
    await world(page, { allowDelayMs: 1500 });
    await page.goto('/');
    await expect(page.getByText(/checking your invite/)).toBeVisible();
    await expect(page).toHaveURL(/\/home$/, { timeout: 8000 });
    expect(await page.evaluate(() => window.localStorage.getItem('jargon-invite-ok'))).toBe(USER);
  });

  test('sign-in: an account taken off the list is signed out even after the fast path', async ({ page }) => {
    await world(page, { allowed: false });
    await page.addInitScript(([user]) => {
      if (!window.sessionStorage.getItem('seeded')) {
        window.localStorage.setItem('jargon-invite-ok', user!);
        window.sessionStorage.setItem('seeded', '1');
      }
    }, [USER]);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /invite-only/ })).toBeVisible({ timeout: 8000 });
    expect(await page.evaluate(() => window.localStorage.getItem('jargon-invite-ok'))).toBeNull();
  });

  test('the resumed banner shows only on the card a lesson was picked up on', async ({ page }) => {
    await world(page);
    const lessonTerms = ['git-stash', 'git-clone', 'git-fetch', 'git-diff', 'git-fork'].map((id) => rows.find((r) => r.id === id)!);
    const lessonState = (currentIndex: number) => ({
      state: {
        active: true, pathId: 'git-cli', mode: 'lesson', sessionId: 's1',
        terms: lessonTerms, initialTermsCount: 5, currentIndex, results: [],
        startedAt: Date.now(), cardStartedAt: Date.now(),
        learnCardSeenForTerm: { 'git-stash': true, 'git-clone': true },
        sentenceModeFor: null, masteredThisLesson: [], relearnCount: {}, countedSessionIds: [],
      },
      version: 0,
    });
    await page.addInitScript(([key, value, intro]) => {
      if (!window.sessionStorage.getItem('lesson-seeded')) {
        window.localStorage.setItem(key!, value!);
        window.localStorage.setItem(intro!, '1');
        window.sessionStorage.setItem('lesson-seeded', '1');
      }
    }, ['jargon-lesson-session', JSON.stringify(lessonState(0)), `jargon:path-intro-seen:${USER}:git-cli`]);

    // A lesson from its first card: no banner there, and none on the second card.
    await page.goto('/lesson');
    await expect(page.getByText(/1 \/ 5/)).toBeVisible();
    await expect(page.getByTestId('resumed-banner')).toHaveCount(0);
    // Answer it. The lesson moves to its second card in the same sitting,
    // which is not a resume.
    await page.getByRole('button', { name: lessonTerms[0]!.one_line_definition }).click();
    await expect(page.getByText(/2 \/ 5/)).toBeVisible();
    await page.waitForTimeout(300);
    await expect(page.getByTestId('resumed-banner')).toHaveCount(0);
    // Coming back to it part way is a real resume: the banner shows.
    await page.goto('/lesson');
    await expect(page.getByText(/2 \/ 5/)).toBeVisible();
    await expect(page.getByTestId('resumed-banner')).toBeVisible();
  });
});
