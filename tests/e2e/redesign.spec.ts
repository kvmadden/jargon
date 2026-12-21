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

  test('resume on the same card after reload or pausing from the lesson', async ({ page }) => {
    await world(page);
    const lessonTerms = ['git-stash', 'git-clone', 'git-fetch', 'git-diff', 'git-fork'].map((id) => rows.find((r) => r.id === id)!);
    const lessonState = (currentIndex: number) => ({
      state: {
        active: true, ownerId: USER, pausedAt: null, pathId: 'git-cli', mode: 'lesson', sessionId: 's1',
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
    }, [`jargon-lesson-session:${USER}`, JSON.stringify(lessonState(0)), `jargon:path-intro-seen:${USER}:git-cli`]);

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

    await page.getByRole('button', { name: 'pause or exit lesson' }).click();
    await page.getByRole('button', { name: 'pause and return to Today' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.reload();
    await page.getByRole('link', { name: /resume lesson · card 2 of 5/ }).click();
    await expect(page.getByTestId('resumed-banner')).toHaveText('resumed at card 2 of 5');
  });
});

test('a short mix returns from Today with its explanation and finishes at the selected length', async ({ page }, info) => {
  await world(page);
  const button = (name: string | RegExp) => page.getByRole('button', { name });
  const capture = async (step: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(step + '.png') });
  };
  await page.goto('/practice?q=CPHQ');
  await button('pause · set length').click();
  await button('3').click();
  await button(/^np$/).click();
  await button('1 / 3 · pause').click();
  await expect(page.getByRole('heading', { name: 'practice paused' })).toBeVisible();
  await capture('pause');
  await page.goto('/home');
  await expect(page.getByTestId('continue-action')).toBeVisible();
  const resume = page.getByRole('link', { name: /resume mixed practice · 1 of 3 answered/ });
  await expect(resume).toBeVisible();
  await capture('today');
  await resume.click();
  const feedback = page.getByRole('region', { name: 'mixed CPHQ practice' }).getByRole('status').first();
  await expect(feedback).toBeInViewport({ ratio: 1 });
  if (isPhone(page)) {
    const bar = page.locator('nav[data-tab-bar]');
    const top = await bar.evaluate(el => Math.min(el.getBoundingClientRect().top,
      ...Array.from(el.querySelectorAll('a'), a => a.getBoundingClientRect().top)));
    await expect.poll(() => feedback.evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(top);
  }
  await expect(page.getByText(/already answered/)).toBeVisible();
  await expect(button(/^np$/)).toBeDisabled();
  await capture('feedback');
  for (let n = 2; n <= 3; n++) {
    await button('next question →').click();
    await page.getByRole('region', { name: 'mixed CPHQ practice' }).locator('button[aria-pressed]').first().click();
    await expect(button(n + ' / 3 · pause')).toBeVisible();
  }
  await button('next question →').click();
  await expect(page.getByRole('heading', { name: 'set complete' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'set complete' })).toBeVisible();
  await button('finish here').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.getByRole('link', { name: /resume mixed practice/ })).toHaveCount(0);
});

test('a written answer survives closing only by choice and stays out of practice progress', async ({ page }, info) => {
  await world(page);
  const button = (name: string | RegExp) => page.getByRole('button', { name });
  await page.goto('/practice/coverage');
  await button(/^your turn/).click();
  const input = page.getByRole('textbox');
  await input.fill('77.125');
  await button('pause case').click();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('77.125');
  await button('save draft on this device').click();
  await expect(page.getByText('draft saved in this browser')).toBeVisible();
  await page.screenshot({ path: info.outputPath('draft.png') });
  await page.goto('/practice');
  await page.reload();
  await page.getByRole('link', { name: /^resume case/ }).click();
  await expect(input).toHaveValue('77.125');
  expect(await page.evaluate(() => localStorage.getItem('jargon:practice:v1:user-owner'))).not.toContain('77.125');
  await button('pause case').click();
  await page.getByRole('link', { name: 'discard this answer and leave' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('77.125');
});

test('a signed-out CPHQ learner keeps the diagnostic destination but no pasted text', async ({ page }) => {
  await page.goto('/practice?q=CPHQ&challenge=1&note=discard');
  await page.getByRole('button', { name: 'member sign in' }).click();
  await expect(page.getByRole('button', { name: 'send code', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/?\?study=cphq-test$/);
  // Simulate returning with the invited session, without sending a real email.
  await world(page);
  await page.reload();
  await expect(page).toHaveURL(/\/practice\?q=CPHQ&challenge=1$/);
  await expect(page.getByRole('button', { name: '7 questions' })).toBeVisible();
});

test('a seven-question checkpoint and skipped question return from Today', async ({ page }) => {
  await world(page);
  const button = (name: string | RegExp) => page.getByRole('button', { name });
  await page.goto('/practice?q=CPHQ&challenge=1');
  await button('7 questions').click();
  await button('start A →').click();
  await button('skip for now →').click();
  await button(/^guess$/).click();
  await button('← pause & return').click();
  await page.goto('/home');
  await page.getByRole('link', { name: /resume CPHQ form A · question 2 of 56/ }).click();
  await expect(button(/^guess$/)).toHaveAttribute('aria-pressed', 'true');
  await button('review 0 answered').click();
  await button('question 7 blank').click();
  await expect(button('check progress')).toBeVisible();
  await expect(page.getByText(/best answer/i)).toHaveCount(0);
});

test('a wrong answer in an older tab cannot erase a number saved in a second tab', async ({ page, context }) => {
  const other = await context.newPage();
  await other.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await other.route('**/rest/v1/product_feedback**', route => route.fulfill(json([])));
  await world(page);
  await world(other);
  await page.goto('/practice/coverage');
  await page.getByRole('button', { name: /^your turn/ }).click();
  await other.goto('/practice/coverage');
  await page.getByRole('textbox').fill('28');
  await other.getByRole('textbox').fill('34');
  await other.getByRole('button', { name: 'pause case' }).click();
  await other.getByRole('button', { name: 'save draft on this device' }).click();
  await expect(other.getByText('draft saved in this browser')).toBeVisible();
  await page.getByRole('button', { name: 'check my answer' }).click();
  await other.reload();
  await expect(other.getByRole('textbox')).toHaveValue('34');
  await page.getByRole('button', { name: 'reload saved case' }).click();
  await expect(page.getByRole('textbox')).toHaveValue('34');
});

test('enlarged text keeps navigation, case actions and recall feedback within reach', async ({ page }) => {
  test.setTimeout(95000);
  await world(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript((id) => {
    const complete = { cursor: 0, missed: [], done: true, updated: Date.now() - 7 * 86400000 };
    localStorage.setItem('jargon:practice:v1:' + id, JSON.stringify({ 'mc-access': complete }));
  }, USER);
  await page.goto('/practice?path=managed-care');
  const review = page.getByRole('region', { name: 'spaced recall' });
  await expect(review).toBeVisible();
  const nav = page.locator('nav[data-tab-bar]');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, size] of [
    [320, 100],
    [390, 125],
    [430, 150],
    [320, 200],
  ]) {
    await page.setViewportSize({ width: width!, height: 720 });
    await page.evaluate((scale) => (document.documentElement.style.fontSize = scale + '%'), size);
    const issues = await nav.evaluate((el) => {
      const links = [...el.querySelectorAll('a')];
      const problems: string[] = [];
      const labels = links.map((link) => {
        const a = link.getBoundingClientRect();
        const span = link.querySelector('span')!;
        const b = span.getBoundingClientRect();
        if (
          a.width < 44 ||
          a.height < 44 ||
          a.top < 0 ||
          a.bottom > innerHeight + 0.5 ||
          b.left < a.left - 0.5 ||
          b.right > a.right + 0.5 ||
          b.bottom > a.bottom + 0.5 ||
          b.width < 1 ||
          parseFloat(getComputedStyle(span).fontSize) < 14
        )
          problems.push(link.innerText + ' outside its target');
        return b;
      });
      for (const [i, a] of labels.entries())
        for (const b of labels.slice(i + 1)) {
          if (Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom) < 6)
            problems.push('labels touch');
        }
      for (const a of document.querySelectorAll('main li a')) {
        const box = a.getBoundingClientRect();
        if (box.width && (a.scrollWidth > a.clientWidth + 1 || box.right > innerWidth + 0.5))
          problems.push(a.textContent?.slice(0, 30) + ' clips');
      }
      if (links.length !== 5) problems.push('missing tab');
      return problems;
    });
    expect.soft(issues, width + 'px at ' + size + '%').toEqual([]);
  }
  await review.getByRole('button', { name: /quick recall/ }).click();
  await review.getByRole('radio').first().check();
  await review.getByRole('button', { name: /check recall/i }).click();
  const feedback = review.getByRole('status');
  await expect(feedback).toBeVisible();
  await expect
    .poll(() =>
      feedback.evaluate((e) => {
        const r = e.getBoundingClientRect();
        return r.top >= 0 && r.top < innerHeight / 2;
      }),
    )
    .toBe(true);
  await page.keyboard.press('Tab');
  await expect(review.locator('summary')).toBeFocused();
  const end = await contentClearsTabBar(page);
  expect(end!.gap, end!.last).toBeGreaterThanOrEqual(0);
  // Negative control. A visible item after the spacer really is inaccessible.
  await page.locator('#root').evaluate((root) => {
    const item = document.createElement('button');
    item.textContent = 'test last action';
    root.append(item);
  });
  const hidden = await contentClearsTabBar(page);
  expect(hidden!.gap).toBeLessThan(0);
  expect(hidden!.last).toContain('test last action');
});

test('the full pilot decision clears the phone controls before answering', async ({ page }) => {
  await world(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(id => {
    const base = Date.now() - 30 * 86400000;
    const complete = { cursor: 0, missed: [], done: true, updated: base };
    const round = { base, day: Math.floor(base / 86400000) + 1, left: [2], retry: false };
    localStorage.setItem('jargon:practice:v1:' + id, JSON.stringify({ 'mc-value': complete }));
    localStorage.setItem('jargon:recall:v1:' + JSON.stringify([id, 'mc-value']), JSON.stringify(round));
  }, USER);
  await page.goto('/practice?path=managed-care');
  const review = page.getByRole('region', { name: 'spaced recall' });
  await expect(review).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await review.getByRole('button', { name: /quick recall/ }).click();
  await expect(review.getByRole('heading', {name: /expand this pilot/})).toBeVisible();
  const clearance = await review.evaluate(card => {
    const bar = document.querySelector<HTMLElement>('nav[data-tab-bar]')!;
    const top = Math.min(bar.getBoundingClientRect().top,
      ...Array.from(bar.querySelectorAll('a'), el => el.getBoundingClientRect().top));
    return top - card.getBoundingClientRect().bottom;
  });
  expect(clearance).toBeGreaterThanOrEqual(12);
  await review.getByRole('radio').first().check();
  await review.getByRole('button', { name: 'check recall' }).click();
  await expect(review.getByRole('status')).toContainText(/quiz score unchanged/i);
  await review.getByRole('button', { name: 'finish review' }).click();
  await expect(page.getByText(/^next recall/)).toBeFocused();
});

test('CPHQ keeps confidence labels, question numbers and scores readable with enlarged text', async ({ page }) => {
  await world(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/practice?q=CPHQ&challenge=1');
  const desk = page.locator('.assessment');
  const click = (name: string | RegExp) => desk.getByRole('button', { name, exact: typeof name === 'string' }).click();
  const lines = (node: Element) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return new Set(Array.from(range.getClientRects(), r => Math.round(r.top))).size;
  };
  await desk.getByRole('button', { name: 'start A →' }).waitFor();
  await page.evaluate(() => document.documentElement.style.fontSize = '200%');
  await page.evaluate(() => document.fonts.ready);
  await click('start A →');
  await expect(desk.getByRole('button', { name: 'moderate' })).toBeVisible();
  const top = () => desk.getByRole('button', { name: '← pause & return' })
    .evaluate(n => n.getBoundingClientRect().top);
  await expect.poll(top).toBeGreaterThanOrEqual(0);
  for (const name of ['guess', 'moderate', 'high']) {
    const button = desk.getByRole('button', { name, exact: true });
    expect(await button.evaluate(lines), name).toBe(1);
  }
  await click('moderate');
  await click('review 0 answered');
  const last = desk.getByRole('button', { name: 'question 56 blank' });
  await expect(last).toBeVisible();
  expect(await last.evaluate(lines)).toBe(1);
  await click('question 56 blank');
  await expect.poll(top).toBeGreaterThanOrEqual(0);
  await click('← pause & return');
  // Finish the local practice form without adding a 56-click loop to every viewport.
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find(k => k.startsWith('jargon:practice:assessment:v1:'))!;
    const state = JSON.parse(localStorage.getItem(key)!);
    state.done = true;
    state.answers = state.answers.map(() => ({ pick: 0, confidence: 1 }));
    localStorage.setItem(key, JSON.stringify(state));
  });
  await page.reload();
  await desk.getByRole('button', { name: /review results/ }).waitFor();
  await page.evaluate(() => document.documentElement.style.fontSize = '200%');
  await page.evaluate(() => document.fonts.ready);
  await click(/review results/);
  const domain = desk.getByRole('button', { name: /quality leadership and integration/ });
  const wordHeight = await domain.evaluate(n => {
    const text = n.querySelector('span span')!.firstChild!;
    const start = text.textContent!.indexOf('leadership');
    const range = document.createRange();
    range.setStart(text, start);
    range.setEnd(text, start + 'leadership'.length);
    return range.getClientRects().length;
  });
  expect(wordHeight).toBe(1);
  await click(/^start review/);
  const filter = desk.getByRole('combobox', { name: 'review answers' });
  await filter.selectOption('-2');
  const jump = desk.getByRole('combobox', { name: 'jump to reviewed question' });
  await jump.selectOption('55');
  await expect(desk.getByText('question 56', { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(desk.getByText('56 of 56 in review')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('the first CPHQ action clears the raised study control at default size', async ({page}) => {
  await world(page);
  await page.setViewportSize({width:390,height:844});
  await page.goto('/practice?q=CPHQ&challenge=1');
  await page.getByRole('button',{name:'start A →'}).click();
  const skip = page.getByRole('button',{name:'skip for now →'});
  await expect(skip).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const gap = await skip.evaluate(item=>{
    const bar = document.querySelector<HTMLElement>('nav[data-tab-bar]')!;
    return Math.min(bar.getBoundingClientRect().y,
      ...Array.from(bar.querySelectorAll('a'), n=>n.getBoundingClientRect().y))
      - item.getBoundingClientRect().bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(12);
});

test('mixed practice shows explanations from the start with enlarged text', async ({ page }) => {
  await world(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/practice?q=CPHQ');
  const mix = page.getByRole('region', { name: 'mixed CPHQ practice' });
  const choices = mix.locator('button[aria-pressed]');
  await expect(choices).toHaveCount(4);
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.evaluate(() => document.fonts.ready);
  await choices.first().click();
  const explanation = mix.getByRole('status').first();
  await expect(explanation).toBeVisible();
  await expect.poll(() => explanation.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(8);
  await expect.poll(() => explanation.evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(360);
  await expect(explanation).toBeFocused();
  await mix.getByRole('button', { name: 'one more like this' }).click();
  await expect(choices.first()).toBeEnabled();
  await expect(explanation).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
