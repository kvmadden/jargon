import { test, expect } from './test';

// Fresh visitors should see the primary action without scrolling, even on
// short phones. Use real browser geometry: a visible DOM node can still sit
// below the first screen.
for (const viewport of [
  { width: 430, height: 745 },
  { width: 390, height: 664 },
  { width: 375, height: 548 },
]) {
  test(`landing action stays on screen at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => localStorage.removeItem('jargon-seen-landing'));
    await page.goto('/');

    const action = page.getByRole('button', { name: 'let’s go' });
    await expect(action).toBeVisible();
    await expect(action).toBeInViewport({ ratio: 1 });

    const button = await action.boundingBox();
    const intro = await page.locator('main > p').nth(1).boundingBox();
    const cards = await page.locator('main > ul').boundingBox();
    const inviteNote = await page.getByText('invite-only · sign in with your email').boundingBox();
    expect(button).not.toBeNull();
    expect(intro).not.toBeNull();
    expect(cards).not.toBeNull();
    expect(inviteNote).not.toBeNull();
    expect(button!.y + button!.height).toBeLessThanOrEqual(viewport.height);

    if (viewport.height < 700) {
      expect(button!.y).toBeGreaterThanOrEqual(intro!.y + intro!.height);
      expect(inviteNote!.y).toBeGreaterThanOrEqual(button!.y + button!.height);
      expect(cards!.y).toBeGreaterThanOrEqual(inviteNote!.y + inviteNote!.height);
      // On very short phones the value cards must remain reachable, not clipped.
      await page.getByText('sound credible at work').scrollIntoViewIfNeeded();
      await expect(page.getByText('sound credible at work')).toBeInViewport();
    } else {
      expect(button!.y).toBeGreaterThanOrEqual(cards!.y + cards!.height);
    }

    await action.click();
    await expect(page.getByPlaceholder('your email')).toBeVisible();
  });
}

test('landing keeps cards before the action at desktop height', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => localStorage.removeItem('jargon-seen-landing'));
  await page.goto('/');

  const cards = await page.locator('main > ul').boundingBox();
  const button = await page.getByRole('button', { name: 'let’s go' }).boundingBox();
  expect(cards).not.toBeNull();
  expect(button).not.toBeNull();
  expect(button!.y).toBeGreaterThanOrEqual(cards!.y + cards!.height);
});
