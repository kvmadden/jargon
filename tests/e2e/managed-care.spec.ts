import { readFile } from 'node:fs/promises';
import { test, expect } from './test';
import { AUTH_STORAGE_KEY } from './supabase-local';
import { storageKey } from '../../src/practice/progress';

const user = { id: 'fixture-learner', email: 'learner@example.test', role: 'authenticated', aud: 'authenticated' };
const key = storageKey(user.id);

test.beforeEach(async ({ page }) => {
  await page.route('**/auth/v1/user**', route => route.fulfill({ json: user }));
  await page.route('**/functions/v1/check-allowlist**', route =>
    route.fulfill({ json: { allowed: true, allowed_via: 'seed' } }));
  await page.route('**/rest/v1/**', route => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1);
    const json = name === 'settings' ? {
      user_id: user.id, diagnostic_completed: true, first_personalization_seen_at: '2026-01-01',
      last_seen_whats_new_at: '2026-01-01',
    } : name === 'user_profile' ? {
      user_id: user.id, job_title: 'Example learner', interests: [], heritage_contexts: [], encounter_contexts: [],
    } : [];
    return route.fulfill({ json });
  });
  await page.addInitScript(({ auth, learner }) => {
    if (location.hostname !== '127.0.0.1') return;
    localStorage.setItem(auth, JSON.stringify({
      user: learner, access_token: 'test-only', refresh_token: 'test-only', token_type: 'bearer',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    }));
    localStorage.setItem('jargon-seen-landing', '1');
    for (const step of ['goals', 'profile']) localStorage.setItem('jargon:onboarding-step-seen:' + step + ':' + learner.id, '1');
  }, { auth: AUTH_STORAGE_KEY, learner: user });
});

test('exam outline works by keyboard and links only to catalog weeks', async ({ page }, info) => {
  await page.goto('/practice?path=managed-care');
  const summary = page.locator('summary').filter({ hasText: 'CPHQ exam scope' });
  await summary.press('Enter');
  const outline = summary.locator('..');
  await expect(outline.getByRole('img')).toHaveCount(7);
  const trace = outline.getByRole('button', { name: 'trace recent handoffs' });
  await trace.press('Space');
  await expect(outline.getByRole('status')).toContainText('missing receipt');
  const sample = outline.getByRole('region', { name: 'referral sample' });
  const progress = () => page.evaluate(k => localStorage.getItem(k), key);
  const original = await progress();
  for (const width of [320, 390, 430, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const el of await outline.locator('a, button').all()) {
      const box = await el.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
    }
    await expect(sample).toContainText('2 of 3 matched');
    await sample.getByRole('button', { name: 'report missed care' }).press('Space');
    await expect(sample).toContainText('cannot tell whether care took place');
    if (width === 390) await sample.screenshot({ path: info.outputPath('trace-before.png'), scale: 'css' });
    await sample.getByRole('button', { name: 'check the receiving log' }).press('Enter');
    await expect(sample).toContainText('3 of 3 matched');
    await expect(sample.getByRole('row').filter({ hasText: '13:20' })).toContainText('13:31');
    await expect(sample).toContainText('doesn’t prove a visit');
    expect(await sample.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width === 390) await sample.screenshot({ path: info.outputPath('trace-after.png'), scale: 'css' });
    const reset = sample.getByRole('button', { name: 'show the original report' });
    await expect(reset).toBeFocused();
    expect((await reset.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await reset.press('Space');
    await expect(sample).toContainText('2 of 3 matched');
    expect(await progress()).toBe(original);
    if (width === 390) {
      await summary.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.screenshot({ path: info.outputPath('outline.png'), scale: 'css' });
      await trace.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.screenshot({ path: info.outputPath('survey.png'), scale: 'css' });
    }
  }
  await outline.getByRole('link', { name: 'week 3' }).first().click();
  await expect(page).toHaveURL(/\/practice\/mc-pdc$/);
});

test('case, reversal, interview and recall keep the same private result', async ({ page }, info) => {
  const start = new Date('2026-03-07T18:00:00Z');
  await page.clock.setFixedTime(start);
  await page.goto('/?study=mc-pdc');
  await expect(page).toHaveURL(/\/practice\/mc-pdc$/);
  await page.getByRole('button', { name: /your turn/ }).click();
  for (const answer of ['80', '60', '82']) {
    await page.getByRole('textbox', { name: /your answer/ }).fill(answer);
    await page.getByRole('button', { name: 'check my answer' }).click();
    await page.getByRole('button', { name: answer === '82' ? /finish case/ : /next question/ }).click();
  }
  const model = page.getByRole('region', { name: 'Refill timing model' });
  await expect(model).toContainText('80 of 100 covered');
  const result = () => page.evaluate(k => localStorage.getItem(k), key);
  const original = await result();
  for (const width of [320, 390, 430, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await model.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  }
  await model.screenshot({ path: info.outputPath('supply.png'), scale: 'css' });
  await page.setViewportSize({ width: 390, height: 844 });
  await model.getByRole('checkbox').check();
  await expect(model.getByRole('slider')).toBeDisabled();
  await expect(model).toContainText('60 of 100 covered');
  await expect(model).toContainText('2/5');
  await model.getByRole('checkbox').evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.screenshot({ path: info.outputPath('reversal.png'), scale: 'css' });
  const round = page.getByRole('region', { name: 'one-minute interview' });
  await round.getByRole('button', { name: 'show follow-up' }).click();
  await expect(round).toContainText('fictional case');
  const link = round.getByRole('link', { name: /practice this topic in ascent/ });
  await expect(link).toHaveAttribute('href', 'https://ascent.kvmadden.com/#managed-care/mc-pdc');
  await expect(link).toHaveAttribute('rel', /noreferrer/);
  await page.getByText('use this practice in ascent').click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'save managed care progress' }).click();
  const path = info.outputPath('case.json');
  await (await pending).saveAs(path);
  expect(JSON.parse(await readFile(path, 'utf8'))).toEqual({
    format: 'jargon-practice-1', records: [
      { id: 'mc-pdc', count: 3, cursor: 0, missed: [], done: true, updated: start.getTime() },
    ],
  });
  await page.clock.setFixedTime(new Date('2026-03-09T17:00:00Z'));
  await page.goto('/practice?path=managed-care');
  await page.getByRole('button', { name: /quick recall/ }).click();
  await page.getByRole('radio', { name: '52 days' }).check();
  await page.getByRole('button', { name: 'check recall' }).click();
  await expect(page.getByText('Correct. 52 days')).toBeVisible();
  expect(await result()).toBe(original);
});
