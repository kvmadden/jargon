// The crossword and the diagram card, in a real browser (2026-12-08):
//   - the practice crossword fits the screen width, every control is at least
//     44px, no text field is on the page (so the phone keyboard never opens and
//     the layout cannot jump), and solving it records one review per word
//   - a lesson on terms already met reaches the crossword by its third card
//   - a lesson on a term with a diagram shows the diagram card, and the term
//     page shows the same diagram
// Data is synthetic: real seed terms and an invented learner.
// Set JARGON_SHOT_DIR to save a screenshot of each format at the size under test.

import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from './test';
import { AUTH_STORAGE_KEY } from './supabase-local';
// @ts-expect-error plain .mjs module without type declarations
import { parseTermInserts, uniqueById } from '../../scripts/lib/seed-terms.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const seed: any[] = [...uniqueById(parseTermInserts(readFileSync(path.join(ROOT, 'supabase/seed.sql'), 'utf8'))).values()];
const asRow = (r: any) => ({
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
});
const rows = seed.map(asRow);
const byId = (ids: string[]) => ids.map((id) => rows.find((r) => r.id === id)!);
const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });

// No diagram, scenario or transcript for these, so a seen lesson runs
// multiple choice, fill in the blank, then the crossword.
const PLAIN = ['git-clone', 'git-fetch', 'git-stash', 'git-diff', 'git-fork', 'git-rebase', 'git-remote', 'git-origin'];

const progressRow = (termId: string) => ({
  id: `progress-${termId}`,
  user_id: 'user-owner',
  term_id: termId,
  correct_count: 1,
  incorrect_count: 0,
  last_seen_at: '2026-07-20T00:00:00Z',
  last_correct_at: '2026-07-20T00:00:00Z',
  mastery_score: 0.3,
  next_review_at: '2030-01-01T00:00:00Z',
  srs_interval_days: 7,
  ease_factor: 2,
  lapse_count: 0,
  created_at: '2026-07-20T00:00:00Z',
  updated_at: '2026-07-20T00:00:00Z',
});

async function mock(page: Page, pathTerms: any[], seenIds: string[]) {
  const writes: string[] = [];
  await page.route('**/auth/v1/token**', (r) => r.fulfill(json({ access_token: 'fake-token', token_type: 'bearer', expires_in: 3600, user: { id: 'user-owner', email: 'owner@example.com' } })));
  await page.route('**/auth/v1/user**', (r) => r.fulfill(json({ id: 'user-owner', email: 'owner@example.com' })));
  await page.route('**/functions/v1/check-allowlist', (r) => r.fulfill(json({ allowed: true, allowed_via: 'seed' })));
  await page.route('**/rest/v1/user_profile**', (r) => r.fulfill(json({ user_id: 'user-owner', active_domain: 'coding', lived_icons: ['code'], lived_icon_url: null })));
  await page.route('**/rest/v1/settings**', (r) => r.fulfill(json({ user_id: 'user-owner', streak_freezes_available: 2, goal_follow_claude: true, goal_talk_to_family: false, diagnostic_completed: true })));
  for (const table of ['streak_log', 'spotted_scan_log', 'personalize_log', 'user_term_renderings', 'push_subscriptions']) {
    await page.route(`**/rest/v1/${table}**`, (r) => r.fulfill(json([])));
  }
  await page.route('**/rest/v1/user_progress**', (r) => {
    if (r.request().method() === 'GET') return r.fulfill(json(seenIds.map(progressRow)));
    const body = JSON.parse(r.request().postData() || '{}');
    const row = Array.isArray(body) ? body[0] : body;
    writes.push(row.term_id);
    return r.fulfill(json({ ...progressRow(row.term_id), ...row }));
  });
  await page.route('**/rest/v1/terms**', (r) => {
    const m = r.request().url().match(/id=eq\.([^&]+)/);
    if (m) return r.fulfill(json(rows.filter((t) => t.id === decodeURIComponent(m[1]!))));
    return r.fulfill(json(pathTerms));
  });
  await page.route('**/functions/v1/personalize-term', (r) =>
    r.fulfill(json({ long_definition: '', why_it_matters: '', example_in_sentence: '', fromCache: false, isFallback: true, needsReview: false })),
  );
  await page.addInitScript((authKey) => {
    const session = {
      access_token: 'fake-token', token_type: 'bearer', expires_in: 3600, refresh_token: 'fake-refresh-token',
      user: { id: 'user-owner', aud: 'authenticated', role: 'authenticated', email: 'owner@example.com', email_confirmed_at: '2026-07-22T00:00:00Z', phone: '', confirmed_at: '2026-07-22T00:00:00Z', last_sign_in_at: '2026-07-22T00:00:00Z', app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, identities: [], created_at: '2026-07-22T00:00:00Z', updated_at: '2026-07-22T00:00:00Z' },
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    };
    localStorage.setItem(authKey, JSON.stringify(session));
    localStorage.setItem('jargon-seen-landing', '1');
    localStorage.setItem('jargon:onboarding-step-seen:goals:user-owner', '1');
    localStorage.setItem('jargon:onboarding-step-seen:profile:user-owner', '1');
    localStorage.setItem('jargon:path-intro-seen:user-owner:git-cli', '1');
  }, AUTH_STORAGE_KEY);
  return writes;
}

async function shot(page: Page, name: string) {
  const dir = process.env.JARGON_SHOT_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  const size = page.viewportSize()!;
  await page.screenshot({ path: path.join(dir, `${name}-${size.width}x${size.height}.png`) });
}

/** Page-level layout facts every new screen must hold. */
async function layout(page: Page, scope: string) {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel)!;
    const small = [...root.querySelectorAll('button, [data-node][role="button"]')]
      .filter((el) => (el as HTMLElement).offsetParent !== null || el instanceof SVGElement)
      .map((el) => ({ box: el.getBoundingClientRect(), label: el.getAttribute('aria-label') ?? el.textContent ?? '' }))
      .filter(({ box }) => box.width > 0 && (box.width < 43.99 || box.height < 43.99))
      .map(({ box, label }) => `${label.trim().slice(0, 40)} ${Math.round(box.width)}x${Math.round(box.height)}`);
    return {
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      small,
      textFields: document.querySelectorAll('input:not([type="hidden"]), textarea, [contenteditable="true"]').length,
    };
  }, scope);
}

async function startLesson(page: Page) {
  await page.goto('/path/git-cli');
  await page.getByRole('button', { name: /easy lesson/i }).first().click();
  await expect(page).toHaveURL(/\/lesson/);
  const letsGo = page.getByRole('button', { name: "let's go →" });
  if (await letsGo.waitFor({ timeout: 1500 }).then(() => true).catch(() => false)) await letsGo.click();
}

/** Type the active word on a hardware keyboard, reading the answer from the clue's term. */
async function solveCrossword(page: Page, pool: any[]) {
  const { crosswordAnswer } = await import('../../src/lib/crossword');
  const answers = pool.map((t) => ({ t, a: crosswordAnswer(t.term) })).filter((x) => x.a);
  for (let guard = 0; guard < 12; guard++) {
    if (await page.getByText('// solved').isVisible()) return;
    const clue = (await page.getByTestId('crossword-clue').innerText()).trim();
    const match = answers.find(({ t }) => {
      const plain = String(t.one_line_definition).replace(/\s+/g, ' ').trim();
      return clue.includes(plain.slice(0, 24)) || plain.includes(clue.slice(0, 24));
    });
    if (!match) {
      await page.getByRole('button', { name: 'next clue' }).click();
      continue;
    }
    // Start from the word's first cell so a half-filled crossing does not shift the letters.
    const first = page.locator('[data-cell][aria-pressed="true"]');
    await first.waitFor();
    const open = await page.evaluate(() =>
      [...document.querySelectorAll('[data-active-word="true"]')].map((el) => el.getAttribute('aria-label')!.includes('empty')),
    );
    const letters = match.a!.answer.split('').filter((_: string, i: number) => open[i]);
    for (const ch of letters) await page.keyboard.press(ch);
  }
}

test.describe('crossword', () => {
  test('practice crossword fits the phone, needs no keyboard and records a review per word', async ({ page }) => {
    const terms = byId(PLAIN);
    const writes = await mock(page, terms, PLAIN);
    await page.goto('/path/git-cli');
    await page.getByRole('button', { name: /mini crossword/ }).click();
    await expect(page).toHaveURL(/\/crossword\/git-cli/);
    await page.getByTestId('crossword-card').waitFor();

    const facts = await layout(page, '[data-testid="crossword-card"]');
    expect(facts.overflowX, 'no sideways scroll').toBe(false);
    expect(facts.small, 'controls under 44px').toEqual([]);
    expect(facts.textFields, 'no text field, so no phone keyboard').toBe(0);

    // The clue panel and letter bank stay on screen without scrolling.
    const size = page.viewportSize()!;
    const bank = (await page.getByRole('group', { name: 'letters' }).boundingBox())!;
    expect(bank.y + bank.height).toBeLessThanOrEqual(size.height + 1);
    const clueBefore = (await page.getByTestId('crossword-clue').boundingBox())!;
    await shot(page, 'crossword');

    // Stepping through clues of different lengths does not move the panel.
    await page.getByRole('button', { name: 'next clue' }).click();
    const clueAfter = (await page.getByTestId('crossword-clue').boundingBox())!;
    expect(Math.abs(clueAfter.y - clueBefore.y), 'clue panel holds its place').toBeLessThanOrEqual(1);

    // A tap on a letter fills the cursor cell.
    const letter = page.getByRole('group', { name: 'letters' }).getByRole('button').first();
    const ch = (await letter.innerText()).trim();
    await letter.click();
    await expect(page.locator(`[data-cell][aria-label$=", ${ch}"]`).first()).toBeVisible();
    await page.getByRole('button', { name: 'delete letter' }).click();

    await solveCrossword(page, terms);
    await expect(page.getByText('// solved')).toBeVisible();
    await shot(page, 'crossword-solved');
    await page.getByRole('button', { name: /continue/ }).click();
    await expect(page.getByText('// crossword done')).toBeVisible();
    await expect(page.getByText(/counted as reviewed/)).toBeVisible();
    expect(writes.length).toBeGreaterThanOrEqual(5);
    expect(new Set(writes).size).toBe(writes.length);
    for (const id of writes) expect(PLAIN).toContain(id);
  });

  test('a lesson on terms already met reaches the crossword by its third card', async ({ page }) => {
    const terms = byId(PLAIN);
    await mock(page, terms, PLAIN);
    await startLesson(page);

    for (let card = 0; card < 2; card++) {
      const fill = page.getByRole('heading', { name: 'fill in the blank' });
      const mc = page.getByText('pick the best definition.');
      await expect(fill.or(mc)).toBeVisible();
      const name = (await page.locator('h2').first().innerText()).trim();
      if (await mc.isVisible()) {
        const term = terms.find((t) => t.term === name)!;
        await page.getByRole('button', { name: term.one_line_definition, exact: true }).click();
      } else {
        // Wrong or right does not matter here. The card only has to be answered.
        await page.locator('button:not([aria-label])').filter({ hasText: /^[a-z][a-z -]+$/i }).first().click();
        const next = page.getByRole('button', { name: /continue|next|got it/ });
        if (await next.first().waitFor({ timeout: 1500 }).then(() => true).catch(() => false)) await next.first().click();
      }
      await page.waitForTimeout(900);
    }
    await page.getByTestId('crossword-card').waitFor({ timeout: 8000 });
    const facts = await layout(page, '[data-testid="crossword-card"]');
    expect(facts.overflowX).toBe(false);
    expect(facts.small).toEqual([]);
    await shot(page, 'lesson-crossword');
  });
});

test.describe('diagram card', () => {
  test('a lesson on a term with a diagram asks for the steps in order', async ({ page }) => {
    const terms = byId(['git-branch']);
    const writes = await mock(page, terms, ['git-branch']);
    await startLesson(page);
    // A seen word now starts with a scenario and a conversation. Verify
    // both decisions so the test reaches the real diagram in the rotation.
    await page.getByRole('group', { name: 'options' }).getByRole('button', { name: 'Blue K, green L' }).click();
    await page.getByRole('button', { name: /^continue/i }).click();
    await page.getByRole('group', { name: 'choices' }).getByRole('button', { name: 'branch', exact: true }).click();
    const card = page.getByTestId('visual-card');
    await card.waitFor({ timeout: 8000 });

    const spoken = card.getByRole('img');
    await expect(spoken).toHaveAccessibleName(/Step 1 blank/);
    await expect(spoken).not.toHaveAccessibleName(/commit|pull request/);
    const writesBefore = writes.length;
    const facts = await layout(page, '[data-testid="visual-card"]');
    expect(facts.overflowX).toBe(false);
    expect(facts.small).toEqual([]);
    // Every label sits inside its box.
    const spill = await page.evaluate(() =>
      [...document.querySelectorAll('[data-testid="visual-card"] svg [data-node]')]
        .map((g) => {
          const box = g.querySelector('rect')!.getBoundingClientRect();
          const text = g.querySelector('text');
          if (!text || !text.textContent) return null;
          const t = text.getBoundingClientRect();
          return t.left < box.left - 0.5 || t.right > box.right + 0.5 ? g.getAttribute('data-node') : null;
        })
        .filter(Boolean),
    );
    expect(spill, 'labels spilling out of their boxes').toEqual([]);
    await shot(page, 'visual-order');

    const chips = page.getByRole('group', { name: 'steps to place' });
    for (const label of ['branch', 'commit', 'push', 'pull request', 'merge']) {
      await chips.getByRole('button', { name: label, exact: true }).click();
    }
    await expect(spoken).toHaveAccessibleName(/branch.*commit.*push.*pull request.*merge/);
    await shot(page, 'visual-order-done');
    await page.getByRole('button', { name: /continue/ }).click();
    await expect.poll(() => writes.slice(writesBefore)).toContain('git-branch');
  });

  test('the term page shows the same diagram with the term marked', async ({ page }) => {
    await mock(page, byId(['git-merge']), []);
    await page.goto('/term/git-merge');
    const section = page.getByRole('heading', { name: 'How it connects' });
    await section.evaluate(el => el.scrollIntoView({ block: 'start' }));
    await expect(section).toBeVisible();
    await expect(page.getByText(/close a pull request without merging/i).first()).toBeVisible();
    const scroll = await section.evaluate(el => {
      const bar = document.querySelector('header.sticky')!;
      const root = document.getElementById('root')!;
      return { root: root.scrollTop, page: window.scrollY,
        clear: el.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
        opaque: getComputedStyle(bar).backgroundColor === getComputedStyle(bar.parentElement!).backgroundColor,
      };
    });
    expect(scroll.page).toBeGreaterThan(0);
    expect(scroll.root).toBe(0);
    expect(scroll.opaque).toBe(true);
    expect(scroll.clear).toBeGreaterThanOrEqual(8);
    await expect(page.locator('svg [data-node="merge"][data-state="current"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);
    await shot(page, 'term-diagram');
    for (const percent of [100, 200]) {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.evaluate(n => { document.documentElement.style.fontSize = n + '%'; }, percent);
      const node = page.locator('[data-node="merge"]');
      await node.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const safe = await node.evaluate(el => {
        const r = el.getBoundingClientRect();
        const top = document.querySelector('header.sticky')!.getBoundingClientRect().bottom;
        const bottom = document.querySelector('[aria-label="study now"]')!.getBoundingClientRect().top;
        return { clear: r.top > top && r.bottom < bottom, wide: document.documentElement.scrollWidth > innerWidth };
      });
      expect(safe).toEqual({ clear: true, wide: false });
    }
  });
});

test.describe('daily reminder setting', () => {
  test('settings shows one reminder row and says what to do where push cannot work', async ({ page }) => {
    await mock(page, [], []);
    // The settings screen reads the whole profile, so give it a whole one.
    await page.route('**/rest/v1/user_profile**', (r) =>
      r.fulfill(json({ user_id: 'user-owner', active_domain: 'coding', education_level: 'bachelors', job: 'teacher', roles: [], interests: [], background_text: '', goals_extended: null, goals_freeform: null, encounter_contexts: [], heritage: null, personalization_enabled: true, profile_version: 1, lived_icons: [], lived_icon_url: null })),
    );
    await page.goto('/settings');
    const heading = page.getByRole('heading', { name: 'reminder', exact: true });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
    // This test browser is never the Home Screen app and the test build has no
    // push key, so the row explains itself instead of offering a dead switch.
    const row = page.getByTestId('reminder-unavailable');
    await expect(row).toBeVisible();
    await expect(page.getByTestId('reminder-toggle')).toHaveCount(0);
    const isPhone = /iPhone/.test(await page.evaluate(() => navigator.userAgent));
    await expect(row).toContainText(isPhone ? 'add to home screen' : 'this browser cannot receive the reminder');
    await expect(page.getByText('coming with the iOS app')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);
    await shot(page, 'reminder-setting');
  });
});
