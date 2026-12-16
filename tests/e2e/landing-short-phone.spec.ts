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
    await page.getByRole('button', { name: /Atomic execution/ }).click();
    await expect(page.getByRole('status')).toContainText('Idempotent handling');
    await expect(page.getByRole('status')).toContainText('applied twice');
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
  await page.getByRole('button', { name: 'check my setup' }).click();
  await expect(page.getByRole('status')).toContainText('try again');
  await page.getByRole('button', { name: '200', exact: true }).click();
  await page.getByRole('button', { name: 'check my setup' }).click();
  await expect(page.getByRole('status')).toContainText('you got it');
  await page.getByRole('button', { name: 'try a practice question' }).click();
  await page.getByRole('button', { name: /it falls by half/ }).click();
  await expect(page.getByRole('status')).toContainText('standard errors');
  await page.getByRole('button', { name: 'one more like this' }).click();
  await expect(page.getByText(/it falls by half/)).toHaveCount(0);
  await page.getByRole('button', { name: 'try a tech term' }).click();
  await page.getByRole('button', { name: 'shopping' }).click();
  await page.getByRole('button', { name: 'simulate checkout' }).click();
  await page.getByRole('button', { name: 'retry payment' }).click();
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
  await expect(page.getByRole('heading', { name: 'Your turn' })).toBeInViewport();
  await page.getByRole('button', { name: /Atomic execution/ }).click();
  await expect(page.getByRole('status')).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: /another way/ }).click();
  await expect(page.getByRole('heading', { name: 'Your turn' })).toBeInViewport();
  await page.getByRole('button', { name: 'try a CPHQ lesson' }).click();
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
