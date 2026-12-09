// The 2026-12-08 redesign, checked in a real browser: navigation, the today
// card, the plan, the sign-in fast path and the "resumed" banner.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from './test';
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
    ([user]) => {
      const session = { access_token: 'fake-token', refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: user, email: 'learner@example.test' } };
      window.localStorage.setItem('sb-jargon-local-auth-token', JSON.stringify(session));
      window.localStorage.setItem('jargon-seen-landing', '1');
    },
    [USER],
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
