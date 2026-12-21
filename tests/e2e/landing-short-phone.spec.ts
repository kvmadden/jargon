import { test, expect } from './test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 430, height: 932 },
  { width: 390, height: 844 },
  { width: 430, height: 745 },
  { width: 390, height: 664 },
  { width: 375, height: 548 },
]) {
  test(`fresh visitor can open the sample or sign in at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const sample = page.getByRole('link', { name: 'try a lesson' });
    await expect(sample).toBeInViewport({ ratio: 1 });
    const signIn = page.getByRole('button', { name: 'member sign in' });
    await expect(signIn).toBeInViewport({ ratio: 1 });
    const box = await sample.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    await sample.click();
    await expect(page).toHaveURL(/\/demo$/);
    const action = page.getByRole('button', { name: 'call the elevator' });
    await expect(action).toBeInViewport({ ratio: 1 });
    await action.click();
    await page.getByRole('button', { name: 'press again' }).click();
    await expect(page.getByRole('status')).toContainText('2 presses');
    await expect(page.getByRole('status')).toContainText('1 call');
    await page.getByRole('button', { name: 'check my understanding' }).click();
    await expect(page.getByText(/idempotent/i)).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveCount(0);
    await page.getByRole('button', { name: /A delivery receipt/ }).click();
    await expect(page.getByRole('status')).toContainText('A credit tied to each original order ID');
    await expect(page.getByRole('status')).toContainText('Receipts count delivery attempts');
    await expect(page.getByText(/checker|boiler rounds|8 of 8/i)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    await page.goto('/');
    await signIn.click();
    await expect(page.getByRole('textbox', { name: 'your email' })).toBeFocused();
  });
}

test('a guest can use a different example, check a chart and sign in for the original diagnostic', async ({ page }) => {
  const remote: string[] = [];
  page.on('request', req => {
    if (/\/(auth|rest|functions)\/v1\//.test(req.url())) remote.push(req.method() + ' ' + new URL(req.url()).pathname);
  });
  await page.goto('/practice?q=CPHQ&challenge=1&note=discard');
  await page.getByRole('link', { name: 'try a CPHQ lesson' }).click();
  await expect(page).toHaveURL(/\/demo\?study=cphq-test$/);
  await expect(page.getByRole('img', { name: /weekly failure rate/ })).toHaveAccessibleName(/inside/);
  await expect(page.getByText(/four times as many/)).toBeVisible();
  await page.getByRole('button', { name: '200', exact: true }).click();
  await expect(page.getByRole('img', { name: /weekly failure rate/ })).toHaveAccessibleName(/outside/);
  await expect(page.getByText('34 of 200 failed · Above the band')).toBeVisible();
  await page.getByRole('button', { name: 'try a practice question' }).click();
  await expect(page.getByText(/14.5%/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Lab B only' }).click();
  await expect(page.getByRole('status')).toContainText('14.5%');
  await page.getByRole('button', { name: 'Next case' }).click();
  await expect(page.getByText('Lab B only')).toHaveCount(0);
  await page.getByText('More lessons').click();
  await page.getByRole('button', { name: /Tech term · idempotent/ }).click();
  await page.getByRole('button', { name: 'shopping' }).click();
  await page.getByRole('button', { name: 'simulate checkout' }).click();
  await page.getByRole('button', { name: 'retry payment' }).click();
  await expect(page.getByRole('status')).toContainText('1 charge');
  await page.getByRole('button', { name: 'New ID' }).click();
  await expect(page.getByRole('status')).toContainText('2 charges');
  await page.getByRole('button', { name: 'Same ID' }).click();
  await expect(page.getByRole('status')).toContainText('1 charge');
  await page.getByRole('button', { name: 'work orders' }).click();
  await expect(page.getByRole('status')).toContainText('0 tickets');
  await page.getByRole('link', { name: 'member sign in' }).click();
  await expect(page).toHaveURL(/\/\?study=cphq-test&signin=1$/);
  await expect(page.getByRole('textbox', { name: 'your email' })).toBeVisible();
  await expect(page.getByRole('link', { name: /try a CPHQ lesson/ })).toHaveAttribute('href', '/demo?study=cphq-test');
  expect(remote).toEqual([]);
});

test('a replay stays marked as a case study and always has a way to try the lesson', async ({ page }) => {
  await page.goto('/showcase?step=5');
  await expect(page.getByText(/case study · 5\/5/i)).toBeVisible();
  await page.getByRole('link', { name: 'try a lesson' }).click();
  await expect(page.getByRole('button', { name: 'call the elevator' })).toBeVisible();
  await expect(page.getByTestId('showcase')).toHaveCount(0);
});

test('short phone shows the result and starts each exercise at the top', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 548 });
  await page.goto('/demo');
  await page.getByRole('button', { name: 'call the elevator' }).click();
  await page.getByRole('button', { name: 'press again' }).click();
  await expect(page.getByRole('button', { name: 'check my understanding' })).toBeInViewport({ ratio: 1, timeout: 1500 });
  await page.getByRole('button', { name: 'check my understanding' }).click();
  await expect(page.getByRole('heading', { name: /systems · practice/ })).toBeInViewport();
  await page.getByRole('button', { name: /A delivery receipt/ }).click();
  await expect(page.getByRole('status')).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Next case' }).click();
  await expect(page.getByRole('heading', { name: /systems · practice/ })).toBeInViewport();
  await page.getByText('More lessons').click();
  await page.getByRole('button', { name: /CPHQ · control limits/ }).click();
  await expect(page.getByRole('heading', { name: 'control limits' })).toBeInViewport();
});

test('case study cards stay readable and the steps keep their tap area', async ({ page }) => {
  for (const viewport of [{ width: 375, height: 548 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/showcase');
    for (let i = 1; i <= 5; i++) {
      const step = page.getByRole('button', { name: new RegExp('^step ' + i + ':') });
      await step.click();
      const sizes = await page.getByTestId('showcase-stage').locator('section').evaluateAll(nodes =>
        nodes.map(el => el.scrollHeight - el.clientHeight));
      expect(sizes.length).toBeGreaterThan(0);
      expect(Math.max(...sizes)).toBeLessThanOrEqual(1);
      expect((await step.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      if (viewport.height === 844) {
        expect(await page.getByTestId('showcase-stage').evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
      }
    }
  }
});

test('each certificate opens a working guest lesson and keeps its return destination', async ({page}) => {
  test.setTimeout(90000);
  const remote: string[] = [];
  page.on('request', request => {
    if (/\/(auth|rest|functions)\/v1\//.test(request.url())) remote.push(new URL(request.url()).pathname);
  });
  for (const [cert, heading, control, effect] of [
    ['AIGP', 'precision & recall', 'Recall', '75%'],
    ['CPHQ', 'control limits', '400', '68 of 400 failed'],
    ['PMP', 'earned value', 'SPI · schedule', 'Behind schedule.'],
    ['CSPO', 'choosing what to build', 'receipt', 'missing page 2'],
  ]) {
    await page.goto('/practice?cert=' + cert + '&mode=learn&note=discard');
    const key = 'learn-' + cert.toLowerCase();
    const guest = page.getByRole('link', { name: new RegExp('try an? ' + cert + ' lesson') });
    await expect(guest).toHaveAttribute('href', '/demo?study=' + key);
    await guest.click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await page.getByRole('button', { name: control, exact: true }).click();
    await expect(page.getByText(effect, {exact: cert !== 'CPHQ'}).first()).toBeVisible();
    await page.getByRole('button', {name:'try a practice question'}).click();
    await expect(page.getByRole('heading', {name: new RegExp(cert + ' · practice')})).toBeVisible();
    await expect(page.getByRole('status')).toHaveCount(0);
    await page.locator('.decision-choices button').first().click();
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Next case' }).click();
    await expect(page.getByRole('status')).toHaveCount(0);
    await page.getByText('More lessons').click();
    await page.getByRole('button', {name:/Tech term · idempotent/}).click();
    await expect(page.getByRole('link', { name: 'member sign in' })).toHaveAttribute('href', '/?study=' + key + '&signin=1');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(remote).toEqual([]);
});

test('selected segments stay fixed and chart labels share the same margins', async ({page}) => {
  test.setTimeout(90000);
  for (const [width, height, text] of [[390, 844, 100], [320, 720, 200]]) {
    await page.setViewportSize({width, height});
    for (const [topic, option] of [['aigp', 'Recall'], ['pmp', 'SPI · schedule'], ['cspo', 'receipt'], ['cphq', '400']]) {
      await page.goto('/demo?study=learn-' + topic);
      const control = page.getByRole('button', {name: option, exact:true});
      await expect(control).toBeVisible();
      await page.addStyleTag({content: 'html {font-size:' + text + '% !important}'});
      await page.evaluate(() => document.fonts.ready);
      await control.scrollIntoViewIfNeeded();
      const positions = () => page.locator('.jv-switch button, fieldset button').evaluateAll(nodes => nodes.map(el => {
        const b = el.getBoundingClientRect();
        return [b.x, b.y - document.querySelector('main')!.getBoundingClientRect().y, b.width, b.height].map(Math.round);
      }));
      const before = await positions();
      expect(before.length).toBe(topic === 'cphq' ? 5 : 2);
      await control.click();
      await expect(control).toHaveAttribute('aria-pressed', 'true');
      expect(await positions()).toEqual(before);
      for (const [, , w, h] of before) {
        expect(h).toBeGreaterThanOrEqual(44);
        expect(Math.abs(w - before[0][2])).toBeLessThanOrEqual(1);
      }
      if (topic === 'cphq') {
        const a = await page.locator('figure').boundingBox();
        const b = await page.locator('fieldset').boundingBox();
        expect(Math.abs(a!.x - b!.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(a!.width - b!.width)).toBeLessThanOrEqual(1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test('the signed-out start never crops the right edge at 200% text', async ({page}) => {
  test.setTimeout(60000);
  await page.setViewportSize({width:320, height:720});
  for (const query of ['', 'learn-aigp', 'learn-cphq', 'learn-pmp', 'learn-cspo']) {
    await page.goto(query ? '/?study=' + query : '/');
    await expect(page.locator('.guest-landing h1')).toBeVisible();
    await page.addStyleTag({content:'html{font-size:200%!important}'});
    await page.evaluate(() => document.fonts.ready);
    const clips = await page.evaluate(() => Array.from(document.querySelectorAll(
      '#root, .guest-landing, .guest-landing main, .guest-landing article, .guest-landing header, .guest-landing h1, .guest-landing h2'
    )).filter(el => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1)
      .map(el => el.tagName));
    expect(clips).toEqual([]);
    const gap = await page.locator('.guest-landing main section').evaluate(el =>
      el.querySelector('a')!.getBoundingClientRect().top - el.querySelector('p')!.getBoundingClientRect().bottom);
    expect(gap).toBeGreaterThanOrEqual(16);
    await expect(page.getByRole('button', {name:'member sign in'})).toBeVisible();
  }
});

test('a chart cannot push the lesson paragraphs apart on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 830 });
  await page.goto('/demo?study=learn-cphq');
  await page.getByRole('button', {name: '400', exact: true}).click();
  await page.evaluate(() => document.fonts.ready);
  const blocks = await page.locator('.sample-heading, .sample-example > p, .sample-example > details')
    .evaluateAll(els => els.map(el => {
      const {top, bottom, left} = el.getBoundingClientRect();
      return {top, bottom, left};
    }));
  expect(blocks).toHaveLength(5);
  for (const [n, rect] of blocks.entries()) {
    if (!n) continue;
    expect(Math.abs(rect.left - blocks[0]!.left)).toBeLessThanOrEqual(1);
    const gap = rect.top - blocks[n-1]!.bottom;
    expect(gap).toBeGreaterThanOrEqual(14);
    expect(gap).toBeLessThanOrEqual(24);
  }
});

test('practice keeps the evidence and question still, then shows one explanation and one next step', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/demo?study=learn-aigp');
  await page.getByRole('button', { name: 'try a practice question' }).click();
  await page.evaluate(() => document.fonts.ready);
  const positions = () => page.locator('.sample-index, .sample-data, .sample-task h2').evaluateAll(els =>
    els.map(el => {
      const r = el.getBoundingClientRect();
      return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
    }));
  const before = await positions();
  expect(before.length).toBe(3);
  const answerRows = page.locator('.decision-choices button');
  expect(await answerRows.count()).toBe(3);
  const dataBottom = before[1]![1]! + before[1]![3]!;
  expect(before[2]![1]! - dataBottom).toBeGreaterThanOrEqual(18);
  await answerRows.first().click();
  await expect(page.getByRole('status')).toContainText('Best answer');
  await expect(page.getByRole('button', {name:'Next case'})).toBeInViewport({ratio:1});
  expect(await positions()).toEqual(before);
  await expect(answerRows).toHaveCount(0);
  await expect(page.locator('.sample-feedback button')).toHaveCount(1);
  await expect(page.getByText('24 ÷ 30 = 80%', {exact:true})).toHaveCount(1);
  await expect(page.locator('.sample-secondary .sample-link')).toHaveCount(1);
  const bars = await page.locator('.sample-secondary .sample-link, .sample-secondary summary').evaluateAll(els => els.map(el => {
    const r = el.getBoundingClientRect();
    return r.y + r.height / 2;
  }));
  expect(Math.abs(bars[0]! - bars[1]!)).toBeLessThanOrEqual(1);
});
