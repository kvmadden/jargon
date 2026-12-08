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
    const sample = page.getByRole('link', { name: 'see a sample lesson' });
    await expect(sample).toBeInViewport({ ratio: 1 });
    const signIn = page.getByRole('button', { name: 'member sign in' });
    await expect(signIn).toBeInViewport({ ratio: 1 });
    const box = await sample.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    await sample.click();
    await expect(page.getByRole('heading', { name: 'Watch Jargon teach one word to one person.' })).toBeVisible();
    await page.getByRole('button', { name: /next: first draft/i }).click();
    await expect(page.getByTestId('showcase')).toHaveAttribute('data-step', 'draft');
    await page.goto('/');
    await signIn.click();
    await expect(page.getByRole('textbox', { name: 'your email' })).toBeFocused();
  });
}
