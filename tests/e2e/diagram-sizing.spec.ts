import { test, expect } from './test';
import { VISUALS } from '../../src/lib/visual-content';

test('all diagram labels and active targets fit at phone sizes, after rotation and with large text', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/diagrams.html');
  const examples = page.locator('section[data-visual]');
  await expect(examples).toHaveCount(VISUALS.length);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, size] of [[390, 100], [320, 100], [320, 200], [430, 150], [844, 100], [1280, 200]]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 720 });
    await page.evaluate(percent => { document.documentElement.style.fontSize = percent + '%'; }, size);
    // Measure physical CSS pixels as seen by the user, after the SVG viewBox
    // and the browser font preference have both been applied.
    await expect(async () => {
      const errors = await examples.evaluateAll(figures => {
        const problems: string[] = [];
        const minType = 0.875 * parseFloat(getComputedStyle(document.documentElement).fontSize);
        for (const figure of figures) {
          const name = figure.getAttribute('data-visual');
          const nodes = figure.querySelectorAll('[data-node]');
          if (nodes.length !== Number(figure.getAttribute('data-count'))) problems.push(name + ' missing nodes');
          if (figure.scrollWidth > figure.clientWidth + 1) problems.push(name + ' overflow');
          for (const node of nodes) {
            const id = name + '/' + node.getAttribute('data-node');
            const box = node.querySelector('rect')!.getBoundingClientRect();
            if (node.getAttribute('role') === 'button' && Math.min(box.width, box.height) < 44) {
              problems.push(id + ' target under 44px');
            }
            const lines = node.querySelectorAll('text');
            if (!lines.length) problems.push(id + ' no label');
            for (const line of lines) {
              const r = line.getBoundingClientRect();
              if (Math.min(r.x - box.x, box.right - r.right) < 8 ||
                  Math.min(r.y - box.y, box.bottom - r.bottom) < 4) problems.push(id + ' too close to border');
              const px = parseFloat(getComputedStyle(line).fontSize) * line.getScreenCTM()!.a;
              if (px < minType - 0.05) problems.push(id + ' text too small');
            }
          }
        }
        return problems;
      });
      expect(errors, width + 'px at ' + size + '%').toEqual([]);
    }).toPass({ timeout: 5000 });
  }
});

test('diagram questions, clues and choices stay within the card at large type', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/diagrams.html?cards');
  const cards = page.getByTestId('visual-card');
  await expect(cards).toHaveCount(VISUALS.length);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 272, 390]) {
    await page.setViewportSize({ width, height: 700 });
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect(async () => {
      const overflow = await cards.evaluateAll(items => items.flatMap(card => {
        const bad = [...card.querySelectorAll('h2, p, button')].filter(element =>
          element.scrollWidth > element.clientWidth + 1);
        return card.scrollWidth > card.clientWidth + 1 || bad.length
          ? [card.closest('section')?.dataset.visual] : [];
      }));
      expect(overflow, width + 'px at 200%').toEqual([]);
    }).toPass({ timeout: 4000 });
  }
});
