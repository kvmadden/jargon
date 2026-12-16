// Full-screen inventory (2026-12-08). Renders every screen and state a learner
// hits in a study sitting and saves one screenshot of each, plus a small JSON
// file of layout facts (sideways overflow, tap targets under 44px).
//
// It is a camera, not a gate: it only runs when JARGON_INVENTORY_DIR is set.
//   JARGON_INVENTORY_DIR=/abs/folder npx playwright test polish-inventory --project=iphone-14 --workers=1
// Data is synthetic: real seed terms and an invented learner.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDED_PROGRAMS } from '../../src/lib/guided-programs';
import { expect, test, type Page } from './test';
import { AUTH_STORAGE_KEY } from './supabase-local';
// @ts-expect-error plain .mjs module without type declarations
import { parseTermInserts, uniqueById } from '../../scripts/lib/seed-terms.mjs';

const OUT = process.env.JARGON_INVENTORY_DIR;
test.skip(!OUT, 'set JARGON_INVENTORY_DIR to take the inventory');

// Optional: one viewport (JARGON_INVENTORY_VIEWPORT=1024x768) and one colour
// scheme (JARGON_INVENTORY_SCHEME=dark) for a before and after comparison.
const VIEWPORT = process.env.JARGON_INVENTORY_VIEWPORT?.match(/^(\d+)x(\d+)$/);
if (VIEWPORT) test.use({ viewport: { width: Number(VIEWPORT[1]), height: Number(VIEWPORT[2]) } });
const SCHEME = process.env.JARGON_INVENTORY_SCHEME === 'dark' ? 'dark' : 'light';
test.use({ colorScheme: SCHEME });

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const seed: any[] = [...uniqueById(parseTermInserts(readFileSync(path.join(ROOT, 'supabase/seed.sql'), 'utf8'))).values()];
const domainOf = (r: any) => (String(r.id).startsWith('aid-') || String(r.path).startsWith('ai-') ? 'ai' : 'coding');
const asRow = (r: any) => ({
  ...r,
  pronunciation: r.pronunciation ?? null,
  domain: domainOf(r),
  related_terms: r.related_terms ?? [],
  prerequisites: [],
  stretch_term: null,
  multiple_choice_distractors:
    Array.isArray(r.multiple_choice_distractors) && r.multiple_choice_distractors.length >= 3
      ? r.multiple_choice_distractors
      : ['a saved report copy', 'a workspace role', 'a filter on one visual'],
  fill_in_blank_sentence: r.fill_in_blank_sentence ?? '___',
  use_in_sentence_prompt: r.use_in_sentence_prompt ?? 'Use it in a sentence.',
  source: 'curated',
  created_at: '2026-01-01T00:00:00Z',
  expansion: null,
});
const rows = seed.map(asRow);
// Course terms that live in migrations, not the seed, get a plain stand-in row
// so the plan screens have real ids to count.
{
  const have = new Set(rows.map((r) => r.id));
  for (const program of Object.values(GUIDED_PROGRAMS)) {
    for (const module of program.modules) {
      for (const id of module.termIds) {
        if (have.has(id)) continue;
        have.add(id);
        rows.push({ ...rows[0]!, id, term: id.replace(/^[a-z0-9]+-/, '').replace(/-/g, ' '), path: program.pathId, domain: program.domain, difficulty: 1 });
      }
    }
  }
}
const term = (id: string) => rows.find((r) => r.id === id)!;
const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });

type Seen = { correct: number; score: number; due?: boolean; today?: boolean };
const progressRow = (termId: string, s: Seen) => ({
  id: `progress-${termId}`,
  user_id: 'user-owner',
  term_id: termId,
  correct_count: s.correct,
  incorrect_count: 0,
  last_seen_at: '2026-12-01T00:00:00Z',
  last_correct_at: '2026-12-01T00:00:00Z',
  mastery_score: s.score,
  next_review_at: s.due ? '2026-12-02T00:00:00Z' : '2030-01-01T00:00:00Z',
  srs_interval_days: 7,
  ease_factor: 2,
  lapse_count: 0,
  // Met for the first time in this sitting, so it counts toward today's share of the plan.
  created_at: s.today ? new Date().toISOString() : '2026-07-20T00:00:00Z',
  updated_at: s.today ? new Date().toISOString() : '2026-12-01T00:00:00Z',
});

interface World {
  seen?: Record<string, Seen>;
  onboarded?: boolean;
  termsStatus?: number;
  termsDelayMs?: number;
  streakDays?: number;
  rendering?: Record<string, unknown> | null;
  profile?: Record<string, unknown>;
  userId?: string;
  /** Plan goals saved on the device before the app loads. */
  goals?: Record<string, unknown>[];
}

async function world(page: Page, w: World = {}) {
  const userId = w.userId ?? 'user-owner';
  const onboarded = w.onboarded ?? true;
  if (w.goals) {
    await page.addInitScript(([key, value]) => window.localStorage.setItem(key!, value!), [`jargon-plan:${userId}`, JSON.stringify({ version: 1, goals: w.goals })]);
  }
  await page.route('**/auth/v1/token**', (r) => r.fulfill(json({ access_token: 'fake-token', token_type: 'bearer', expires_in: 3600, user: { id: userId, email: 'learner@example.test' } })));
  await page.route('**/auth/v1/user**', (r) => r.fulfill(json({ id: userId, email: 'learner@example.test' })));
  await page.route('**/functions/v1/check-allowlist', (r) => r.fulfill(json({ allowed: true, allowed_via: 'seed' })));
  await page.route('**/rest/v1/user_profile**', (r) =>
    r.fulfill(
      json(
        onboarded
          ? { user_id: userId, active_domain: 'coding', lived_icons: ['code'], lived_icon_url: null, personalization_enabled: true, profile_version: 1, interests: [], ...(w.profile ?? {}) }
          : null,
      ),
    ),
  );
  await page.route('**/rest/v1/settings**', (r) =>
    r.fulfill(json({ user_id: userId, streak_freezes_available: 2, goal_follow_claude: true, goal_talk_to_family: false, diagnostic_completed: onboarded })),
  );
  const today = new Date();
  const streak = Array.from({ length: w.streakDays ?? 0 }, (_, i) => {
    const d = new Date(today.getTime() - i * 86400000);
    const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { id: `s${i}`, user_id: userId, local_date: local, lessons_completed: 1, xp_earned: 50 };
  });
  await page.route('**/rest/v1/streak_log**', (r) => r.fulfill(json(streak)));
  for (const table of ['spotted_scan_log', 'personalize_log', 'push_subscriptions']) {
    await page.route(`**/rest/v1/${table}**`, (r) => r.fulfill(json([])));
  }
  await page.route('**/rest/v1/user_term_renderings**', (r) => r.fulfill(json(w.rendering ?? null)));
  await page.route('**/rest/v1/user_progress**', (r) => {
    if (r.request().method() === 'GET') return r.fulfill(json(Object.entries(w.seen ?? {}).map(([id, s]) => progressRow(id, s))));
    const body = JSON.parse(r.request().postData() || '{}');
    const row = Array.isArray(body) ? body[0] : body;
    return r.fulfill(json({ ...progressRow(row.term_id, { correct: 1, score: 0.3 }), ...row }));
  });
  await page.route('**/rest/v1/terms**', async (r) => {
    if (w.termsDelayMs) await new Promise((res) => setTimeout(res, w.termsDelayMs));
    if (w.termsStatus) return r.fulfill(json({ message: 'boom' }, w.termsStatus));
    const url = r.request().url();
    const m = url.match(/[?&]id=eq\.([^&]+)/);
    if (m) return r.fulfill(json(rows.filter((t) => t.id === decodeURIComponent(m[1]!))));
    const p = url.match(/[?&]path=eq\.([^&]+)/);
    if (p) return r.fulfill(json(rows.filter((t) => t.path === decodeURIComponent(p[1]!))));
    return r.fulfill(json(rows));
  });
  await page.route('**/functions/v1/personalize-term', (r) =>
    r.fulfill(json({ long_definition: '', why_it_matters: '', example_in_sentence: '', fromCache: false, isFallback: true, needsReview: false })),
  );
  await page.route('**/functions/v1/grade-sentence', (r) =>
    r.fulfill(json({ score: 'pass', feedback: 'that is how people use it. clear and specific.', xp: 25, model: 'mock' })),
  );
  await page.addInitScript(
    ({ uid, done, authKey }) => {
      const session = {
        access_token: 'fake-token', token_type: 'bearer', expires_in: 3600, refresh_token: 'fake-refresh-token',
        user: { id: uid, aud: 'authenticated', role: 'authenticated', email: 'learner@example.test', email_confirmed_at: '2026-07-22T00:00:00Z', phone: '', confirmed_at: '2026-07-22T00:00:00Z', last_sign_in_at: '2026-07-22T00:00:00Z', app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, identities: [], created_at: '2026-07-22T00:00:00Z', updated_at: '2026-07-22T00:00:00Z' },
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      };
      localStorage.setItem(authKey, JSON.stringify(session));
      localStorage.setItem('jargon-seen-landing', '1');
      if (done) {
        localStorage.setItem(`jargon:onboarding-step-seen:goals:${uid}`, '1');
        localStorage.setItem(`jargon:onboarding-step-seen:profile:${uid}`, '1');
      }
    },
    { uid: userId, done: onboarded, authKey: AUTH_STORAGE_KEY },
  );
}

interface LessonSeed {
  pathId: string | null;
  termIds: string[];
  currentIndex?: number;
  history?: string[];
  learnSeen?: string[];
  introSeen?: boolean;
  mode?: 'lesson' | 'review';
  outcomes?: string[];
}

/** Put a lesson straight into the persisted lesson store, on the card wanted. */
async function seedLesson(page: Page, l: LessonSeed) {
  const terms = l.termIds.map(term);
  const results = (l.history ?? []).map((quizType, i) => ({
    termId: l.outcomes ? l.termIds[i] ?? `earlier-${i}` : `earlier-${i}`,
    outcome: l.outcomes?.[i] ?? 'correct',
    xpEarned: (l.outcomes?.[i] ?? 'correct') === 'wrong' ? 0 : 10,
    timeMs: 4200,
    quizType,
  }));
  const state = {
    active: true,
    ownerId: 'user-owner',
    pausedAt: null,
    cardStartedAt: Date.now(),
    pathId: l.pathId,
    mode: l.mode ?? 'lesson',
    sessionId: 'inventory-session',
    terms,
    initialTermsCount: terms.length,
    currentIndex: l.currentIndex ?? 0,
    results,
    startedAt: Date.now() - 240000,
    learnCardSeenForTerm: Object.fromEntries((l.learnSeen ?? []).map((id) => [id, true])),
    masteredThisLesson: [],
    relearnCount: {},
    sentenceModeFor: null,
    countedSessionIds: [],
  };
  await page.addInitScript(
    ({ s, pathId, intro }) => {
      if (!sessionStorage.getItem('inventory-seeded')) {
        localStorage.setItem(`jargon-lesson-session:${s.ownerId}`, JSON.stringify({ state: s, version: 0 }));
        sessionStorage.setItem('inventory-seeded', '1');
      }
      if (intro && pathId) localStorage.setItem(`jargon:path-intro-seen:user-owner:${pathId}`, '1');
    },
    { s: state, pathId: l.pathId, intro: l.introSeen ?? true },
  );
}

const facts: Record<string, unknown> = {};

async function shot(page: Page, name: string) {
  const size = page.viewportSize()!;
  const dir = path.join(OUT!, `${size.width}x${size.height}`);
  mkdirSync(dir, { recursive: true });
  // Let fonts, fades and count-ups settle so two runs give the same picture.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(dir, `${name}.png`) });
  const info = await page.evaluate(() => {
    const vis = (el: Element) => {
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    const small = [...document.querySelectorAll('button, a[href], [role="button"], input, select, textarea')]
      .filter(vis)
      .map((el) => ({ b: el.getBoundingClientRect(), label: (el.getAttribute('aria-label') ?? el.textContent ?? el.tagName).trim().slice(0, 40) }))
      .filter(({ b }) => b.width < 43.5 || b.height < 43.5)
      .map(({ b, label }) => `${label} ${Math.round(b.width)}x${Math.round(b.height)}`);
    // html, body and #root are each one screen tall, so the page scrolls
    // inside them. The tallest of the three is the real page height.
    const pageHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      document.getElementById('root')?.scrollHeight ?? 0,
    );
    return {
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      pageHeight,
      small,
    };
  });
  if (info.pageHeight > size.height + 8) {
    // Let the page grow to its full height for one long picture, then put it back.
    const style = await page.addStyleTag({ content: 'html, body, #root { height: auto !important; overflow: visible !important; }' });
    await page.screenshot({ path: path.join(dir, `${name}--full.png`), fullPage: true });
    await style.evaluate((el) => el.remove());
  }
  facts[`${size.width}x${size.height}/${name}`] = info;
}

test.afterAll(() => {
  if (!OUT) return;
  mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, `facts-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(facts, null, 2));
});

const GIT_SEEN: Record<string, Seen> = {
  'git-clone': { correct: 1, score: 0.3 },
  'git-fetch': { correct: 1, score: 0.3 },
  'git-stash': { correct: 2, score: 0.5 },
  'git-diff': { correct: 3, score: 0.8, due: true },
  'git-fork': { correct: 3, score: 0.8, due: true },
  'git-rebase': { correct: 3, score: 0.9 },
  'git-remote': { correct: 1, score: 0.3 },
  'git-origin': { correct: 1, score: 0.3 },
};

const courseIds = (id: keyof typeof GUIDED_PROGRAMS) => GUIDED_PROGRAMS[id].modules.flatMap((m) => [...m.termIds]);
const PLAN_SEEN: Record<string, Seen> = {
  ...GIT_SEEN,
  ...Object.fromEntries(courseIds('pl300-power-bi').slice(0, 7).map((id) => [id, { correct: 3, score: 0.9 }])),
  ...Object.fromEntries(courseIds('payer-pbm').slice(0, 3).map((id) => [id, { correct: 3, score: 0.9 }])),
};
const PLAN_GOALS = [
  { id: 'g-pl300', programId: 'pl300-power-bi', name: null, targetDate: '2027-01-15', startedOn: '2026-11-24', startMastered: 0, source: 'you' },
  { id: 'g-pbm', programId: 'payer-pbm', name: 'the big review', targetDate: '2026-12-16', startedOn: '2026-11-20', startMastered: 0, source: 'you' },
];

test.describe('inventory: getting in', () => {
  test('splash', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button').first()).toBeVisible();
    await shot(page, '01-splash');
  });

  test('sign-in: the form, the sent state and the pasted link', async ({ page }) => {
    await page.route('**/auth/v1/otp**', (r) => r.fulfill(json({})));
    await page.addInitScript(() => window.localStorage.setItem('jargon-seen-landing', '1'));
    await page.goto('/');
    await expect(page.getByPlaceholder('your email')).toBeVisible();
    await shot(page, '05-sign-in');
    await page.getByPlaceholder('your email').fill('learner@example.test');
    await page.getByRole('button', { name: 'send magic link' }).click();
    await expect(page.getByText('check your email')).toBeVisible();
    await shot(page, '06-sign-in-sent');
    const paste = page.getByRole('button', { name: /using the home screen app/ });
    if (await paste.count()) {
      await paste.click();
      await shot(page, '07-sign-in-paste');
    }
  });

  test('sign-in: checking the invite on a first launch', async ({ page }) => {
    await world(page, {});
    await page.route('**/functions/v1/check-allowlist', async (r) => {
      await new Promise((res) => setTimeout(res, 5000));
      await r.fulfill(json({ allowed: true }));
    });
    await page.goto('/');
    await expect(page.getByText(/checking your invite/)).toBeVisible();
    await shot(page, '08-sign-in-checking');
  });

  test('onboarding goals, check and profile', async ({ page }) => {
    await world(page, { onboarded: false });
    await page.goto('/onboarding/goals');
    await page.waitForTimeout(1200);
    await shot(page, '02-onboarding-goals');
    await page.goto('/onboarding/diagnostic');
    await page.waitForTimeout(900);
    await shot(page, '03-onboarding-diagnostic');
    await page.goto('/onboarding/profile');
    await page.waitForTimeout(900);
    await shot(page, '04-onboarding-profile');
  });
});

test.describe('inventory: around the app', () => {
  test('home with progress', async ({ page }) => {
    await world(page, { seen: GIT_SEEN, streakDays: 4 });
    await page.goto('/home');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await shot(page, '10-home');
  });

  test('home, first day', async ({ page }) => {
    await world(page, {});
    await page.goto('/home');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await shot(page, '11-home-empty');
  });

  test('today with a plan', async ({ page }) => {
    await world(page, { seen: PLAN_SEEN, streakDays: 4, goals: PLAN_GOALS });
    await page.goto('/home');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await shot(page, '50-today-plan');
  });

  test('plan with goals, and adding one', async ({ page }) => {
    await world(page, { seen: PLAN_SEEN, streakDays: 4, goals: PLAN_GOALS });
    await page.goto('/plan');
    await expect(page.getByRole('heading', { level: 1, name: 'your plan' })).toBeVisible();
    await shot(page, '51-plan');
    await page.getByRole('button', { name: '+ add a goal' }).click();
    await shot(page, '52-plan-add');
  });

  test('plan, empty', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await page.goto('/plan');
    await expect(page.getByText('no goals yet.')).toBeVisible();
    await shot(page, '53-plan-empty');
  });

  test('words', async ({ page }) => {
    await world(page, { seen: GIT_SEEN, streakDays: 4 });
    await page.goto('/words');
    await expect(page.getByRole('heading', { level: 1, name: 'words' })).toBeVisible();
    await shot(page, '54-words');
  });

  test('home while loading', async ({ page }) => {
    await world(page, { termsDelayMs: 6000 });
    await page.goto('/home');
    await page.waitForTimeout(1500);
    await shot(page, '12-home-loading');
  });

  test('home when the terms do not load', async ({ page }) => {
    await world(page, { termsStatus: 500 });
    await page.goto('/home');
    await page.waitForTimeout(2500);
    await shot(page, '13-home-error');
  });

  test('program page', async ({ page }) => {
    const course = GUIDED_PROGRAMS['agentic-era-operator'];
    const programTerms = course.modules.flatMap((m) =>
      m.termIds.map((id, i) => ({
        ...asRow({
          id,
          term: id.replace(/^[a-z0-9]+-/, '').replaceAll('-', ' '),
          path: course.pathId,
          difficulty: (i % 3) + 1,
          one_line_definition: `A plain-language definition of ${id}.`,
          long_definition: `A fuller explanation of ${id}.`,
          example_in_sentence: `${id} appears in a governed AI workflow.`,
          why_it_matters: 'It helps the learner tell capability from control.',
          fill_in_blank_sentence: 'The team used ___ in its AI workflow.',
        }),
        domain: course.domain,
      })),
    );
    const seenIds = course.modules[0]!.termIds;
    await world(page, {
      profile: { active_domain: course.domain, home_domain: course.domain, guided_program_id: course.id, display_name: 'Sam' },
      seen: Object.fromEntries(seenIds.map((id) => [id, { correct: 3, score: 0.8 }])),
    });
    await page.unroute('**/rest/v1/terms**');
    await page.route('**/rest/v1/terms**', (r) => r.fulfill(json(programTerms)));
    await page.goto(`/program/${course.id}`);
    await expect(page.getByRole('heading').first()).toBeVisible();
    await shot(page, '14-program');
  });

  test('path page', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await page.goto('/path/git-cli');
    await expect(page.getByRole('button', { name: /lesson/i }).first()).toBeVisible();
    await shot(page, '15-path');
  });

  test('review, with terms due and with none', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await page.goto('/review');
    await page.waitForTimeout(1200);
    await shot(page, '16-review-due');
  });

  test('review with nothing due', async ({ page }) => {
    await world(page, {});
    await page.goto('/review');
    await page.waitForTimeout(1200);
    await shot(page, '17-review-empty');
  });

  test('term page', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await page.goto('/term/git-stash');
    await expect(page.getByRole('heading', { name: /stash/i }).first()).toBeVisible();
    await shot(page, '18-term');
  });

  test('term that does not exist', async ({ page }) => {
    await world(page, {});
    await page.goto('/term/nope-nope');
    await page.waitForTimeout(1200);
    await shot(page, '19-term-missing');
  });

  test('search', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await page.goto('/home');
    await expect(page.getByText(/git/i).first()).toBeVisible();
    await page.getByRole('button', { name: /search/i }).first().click();
    await page.waitForTimeout(500);
    await shot(page, '20-search-open');
    await page.keyboard.type('reb');
    await page.waitForTimeout(500);
    await shot(page, '21-search-results');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('zzqx');
    await page.waitForTimeout(500);
    await shot(page, '22-search-none');
  });

  test('feedback, a check-in answer that fails to save', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    const now = '2026-12-08T12:00:00.000Z';
    const question = {
      id: 'question-1', kind: 'question', category: 'question', message: 'What felt clearest in your first lesson?',
      prompt_label: 'first lesson', author_user_id: 'owner-1', asked_user_id: 'user-owner', answer: null, answered_at: null,
      owner_reply: null, owner_replied_at: null, resulted_in: null, resulted_in_at: null, acknowledged_at: null,
      screenshot_data: null, screen: null, context: {}, status: 'open', created_at: now, updated_at: now,
    };
    await page.route('**/rest/v1/rpc/is_jargon_owner', (r) => r.fulfill(json(false)));
    await page.route('**/rest/v1/product_feedback**', (r) => r.fulfill(json([question])));
    await page.route('**/rest/v1/rpc/answer_product_feedback', (r) =>
      r.fulfill(json({ message: 'function answer_product_feedback(uuid, text) rpc 42501 permission denied', code: '42501' }, 403)),
    );
    await page.goto('/feedback');
    await page.getByRole('tab', { name: /check-in/ }).click();
    await page.getByPlaceholder('just ramble. no polish needed.').fill('The examples felt concrete.');
    await page.getByRole('button', { name: 'save answer' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await shot(page, '60-feedback-failed-save');
  });

  test('settings and profile', async ({ page }) => {
    await world(page, { seen: GIT_SEEN, streakDays: 4 });
    await page.goto('/settings');
    await page.waitForTimeout(1500);
    await shot(page, '23-settings');
    await page.goto('/profile');
    await page.waitForTimeout(1500);
    await shot(page, '24-profile');
  });

  test('page that does not exist', async ({ page }) => {
    await world(page, {});
    await page.goto('/no-such-page');
    await page.waitForTimeout(800);
    await shot(page, '25-not-found');
  });

  test('practice crossword', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await page.goto('/crossword/git-cli');
    await expect(page.getByTestId('crossword-clue')).toBeVisible();
    await shot(page, '26-crossword-practice');
  });
});

test.describe('inventory: a lesson', () => {
  test('path intro', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-commit', 'git-push', 'git-clone', 'git-fetch', 'git-stash'], introSeen: false });
    await page.goto('/lesson');
    await expect(page.getByRole('button', { name: "let's go →" })).toBeVisible();
    await shot(page, '30-lesson-path-intro');
  });

  test('learn card', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-stash', 'git-push', 'git-clone', 'git-fetch', 'git-diff'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1500);
    await shot(page, '31-lesson-learn');
  });

  test('multiple choice: idle, right, wrong', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-stash', 'git-clone', 'git-fetch', 'git-diff', 'git-fork'], learnSeen: ['git-stash', 'git-clone'] });
    await page.goto('/lesson');
    const right = term('git-stash').one_line_definition;
    await expect(page.getByRole('button', { name: right })).toBeVisible();
    await shot(page, '32-lesson-mc');
    await page.getByRole('button', { name: right }).click();
    await page.waitForTimeout(350);
    await shot(page, '33-lesson-mc-right');
  });

  test('multiple choice: wrong', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-stash', 'git-clone', 'git-fetch', 'git-diff', 'git-fork'], learnSeen: ['git-stash'] });
    await page.goto('/lesson');
    const right = term('git-stash').one_line_definition;
    await expect(page.getByRole('button', { name: right })).toBeVisible();
    const wrong = term('git-stash').multiple_choice_distractors[0];
    await page.getByRole('button', { name: wrong }).click();
    await page.waitForTimeout(350);
    await shot(page, '34-lesson-mc-wrong');
  });

  test('fill in the blank: idle and right', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-stash', 'git-clone', 'git-fetch', 'git-diff', 'git-fork'], learnSeen: ['git-stash'], history: ['mc'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1500);
    await shot(page, '35-lesson-fill');
    await page.getByRole('button', { name: term('git-stash').term, exact: true }).first().click();
    await page.waitForTimeout(350);
    await shot(page, '36-lesson-fill-right');
  });

  test('match', async ({ page }) => {
    await world(page, { seen: { 'git-clone': { correct: 1, score: 0.3 } } });
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-clone', 'git-stash', 'git-fetch', 'git-diff', 'git-fork'], history: ['mc', 'fill'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1500);
    await shot(page, '37-lesson-match');
  });

  test('sentence: idle and graded', async ({ page }) => {
    await world(page, { seen: { 'git-rebase': { correct: 3, score: 0.9 } } });
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-rebase', 'git-stash', 'git-fetch', 'git-diff', 'git-fork'], history: ['scenario'] });
    await page.goto('/lesson');
    await expect(page.locator('textarea')).toBeVisible();
    await shot(page, '38-lesson-sentence');
    await page.locator('textarea').fill('I ran a rebase so my branch replays on top of the latest main before review.');
    await page.waitForTimeout(300);
    await shot(page, '39-lesson-sentence-typed');
    await page.getByRole('button', { name: /check|submit|grade/i }).first().click();
    await page.waitForTimeout(1500);
    await shot(page, '40-lesson-sentence-graded');
  });

  test('scenario', async ({ page }) => {
    await world(page, { seen: { 'aid-rag': { correct: 1, score: 0.3 } }, profile: { active_domain: 'ai' } });
    await seedLesson(page, { pathId: term('aid-rag').path, termIds: ['aid-rag', 'aid-llm', 'aid-token', 'aid-prompt', 'aid-agent'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1800);
    await shot(page, '41-lesson-scenario');
  });

  test('transcript', async ({ page }) => {
    await world(page, { seen: { 'aid-llm': { correct: 1, score: 0.3 } }, profile: { active_domain: 'ai' } });
    await seedLesson(page, { pathId: term('aid-llm').path, termIds: ['aid-llm', 'aid-rag', 'aid-token', 'aid-prompt', 'aid-agent'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1800);
    await shot(page, '42-lesson-transcript');
  });

  test('translate from your world', async ({ page }) => {
    await world(page, {
      seen: { 'git-rebase': { correct: 3, score: 0.9 } },
      rendering: {
        user_id: 'user-owner',
        term_id: 'git-rebase',
        long_definition: 'A rebase replays your own edits on top of the newest shared version, the way you would redo your margin notes on a fresh printout.',
        why_it_matters: 'It keeps the history in one straight line.',
        example_in_sentence: 'Before the handoff you rebase, so your changes sit on top of what the last shift already filed.',
        rendered_at: '2026-12-01T00:00:00Z',
        profile_version_at_render: 1,
        model_used: 'claude-opus-4-7',
        prompt_version: 11,
        reported_at: null,
        created_at: '2026-12-01T00:00:00Z',
      },
    });
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-rebase', 'git-stash', 'git-fetch', 'git-diff', 'git-fork'], history: ['scenario', 'sentence', 'match'] });
    await page.goto('/lesson');
    await page.waitForTimeout(2000);
    await shot(page, '43-lesson-xworld');
  });

  test('crossword in a lesson, with the banner as shipped', async ({ page }) => {
    await world(page, { seen: GIT_SEEN });
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-clone', 'git-fetch', 'git-stash', 'git-diff', 'git-fork'], currentIndex: 2, history: ['mc', 'fill'] });
    await page.goto('/lesson');
    await page.waitForTimeout(2000);
    await shot(page, '44-lesson-crossword');
    const reveal = page.getByRole('button', { name: /reveal this word/i });
    if (await reveal.isVisible().catch(() => false)) {
      await reveal.click();
      await page.waitForTimeout(500);
      await shot(page, '45-lesson-crossword-revealed');
    }
  });

  test('diagram: idle', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-commit', 'git-stash', 'git-fetch', 'git-diff', 'git-fork'], learnSeen: ['git-commit'], history: ['mc', 'fill'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1800);
    await shot(page, '46-lesson-diagram');
  });

  test('pause and discard options', async ({ page }) => {
    await world(page, {});
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-stash', 'git-clone', 'git-fetch', 'git-diff', 'git-fork'], learnSeen: ['git-stash'] });
    await page.goto('/lesson');
    await page.getByRole('button', { name: 'pause or exit lesson' }).click();
    await expect(page.getByRole('dialog', { name: 'pause lesson?' })).toBeVisible();
    await page.waitForTimeout(500);
    await shot(page, '47-lesson-leave-sheet');
  });

  test('resumed in the middle', async ({ page }) => {
    await world(page, { seen: { 'git-clone': { correct: 1, score: 0.3 }, 'git-fetch': { correct: 1, score: 0.3 } } });
    await seedLesson(page, { pathId: 'git-cli', termIds: ['git-clone', 'git-fetch', 'git-stash', 'git-diff', 'git-fork'], currentIndex: 2, history: ['mc', 'fill'], learnSeen: ['git-stash'] });
    await page.goto('/lesson');
    await page.waitForTimeout(1800);
    await shot(page, '48-lesson-resumed');
  });

  test('results', async ({ page }) => {
    // A goal on the device and two of its terms met in this sitting, so
    // the summary has a plan line to show.
    const today = Object.fromEntries(courseIds('payer-pbm').slice(3, 5).map((id) => [id, { correct: 1, score: 0.3, today: true }]));
    await world(page, { seen: { ...PLAN_SEEN, ...today }, streakDays: 3, goals: PLAN_GOALS });
    const ids = ['git-clone', 'git-fetch', 'git-stash', 'git-diff', 'git-fork'];
    await seedLesson(page, {
      pathId: 'git-cli',
      termIds: ids,
      currentIndex: 5,
      history: ['mc', 'fill', 'crossword', 'match', 'sentence'],
      outcomes: ['correct', 'correct', 'wrong', 'correct', 'partial'],
    });
    await page.goto('/lesson/summary');
    await page.waitForTimeout(2500);
    await shot(page, '49-results');
  });
});
