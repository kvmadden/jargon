import { expect, test } from './test';

test('case diagrams keep labels apart and offer the same facts as readable text', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/case-figures.html');
  const diagrams = page.locator('[data-case] svg[role=img]');
  await expect(diagrams).toHaveCount(167);
  await page.evaluate(() => document.fonts.ready);
  const issues: string[] = [];
  for (const [width, percent] of [[390, 100], [320, 100], [1240, 100], [320, 200]]) {
    await page.setViewportSize({ width, height: 720 });
    await page.evaluate(zoom => { document.documentElement.style.fontSize = zoom + '%'; }, percent);
    const errors = await diagrams.evaluateAll(figures => {
      const problems: string[] = [];
      for (const svg of figures) {
        const frame = svg.getBoundingClientRect();
        const card = svg.closest<HTMLElement>('[data-case]')!;
        const id = card.dataset.case;
        if (frame.width < 1 || frame.left < 0 || frame.right > innerWidth || card.scrollWidth > card.clientWidth + 1) {
          problems.push(id + ' outside the card');
        }
        const labels = Array.from(svg.querySelectorAll('text'), t => ({
          text: t.textContent, rect: t.getBoundingClientRect(),
          size: parseFloat(getComputedStyle(t).fontSize) * Math.abs(t.getScreenCTM()!.a),
        }));
        for (const [i, { text, rect, size }] of labels.entries()) {
          if (size < 12) problems.push(id + ' tiny label ' + text);
          if (rect.left < frame.left - .5 || rect.right > frame.right + .5 ||
              rect.top < frame.top - .5 || rect.bottom > frame.bottom + .5) {
            problems.push(id + ' clipped ' + text);
          }
          for (const next of labels.slice(i + 1)) {
            const horizontal = Math.min(rect.right, next.rect.right) - Math.max(rect.left, next.rect.left);
            const vertical = Math.min(rect.bottom, next.rect.bottom) - Math.max(rect.top, next.rect.top);
            // Allow adjacent line boxes to share a small amount of font leading.
            if (vertical > 3.5 && horizontal > -2) problems.push(id + ' crowding ' + text + ' / ' + next.text);
          }
        }
      }
      return problems;
    });
    issues.push(...errors.map(e => width + ' @ ' + percent + '% ' + e));
  }
  expect(issues).toEqual([]);

  const risk = page.locator('[data-case="risk/0"]');
  const textX = (s: string) => risk.getByText(s, { exact: true }).evaluate(e => e.getBoundingClientRect().x);
  expect(await textX('control')).toBeLessThan(await textX('pilot'));
  expect(await textX('12%')).toBeLessThan(await textX('6%'));
  expect(await textX('4%')).toBeLessThan(await textX('2%'));

  const captions = page.locator('figure details');
  await expect(captions).toHaveCount(await diagrams.count());
  await expect(page.locator('figure details[open]')).toHaveCount(0);
  const unreadable = await captions.evaluateAll(entries => entries.filter(d => {
    const summary = d.querySelector('summary')!.getBoundingClientRect();
    const alt = d.closest('figure')!.querySelector('svg')!.getAttribute('aria-label');
    return summary.height < 44 || !alt || d.querySelector('p')?.textContent !== alt;
  }).map(d => d.closest<HTMLElement>('[data-case]')!.dataset.case));
  expect(unreadable).toEqual([]);
  await risk.locator('summary').click();
  await expect(risk.locator('details p')).toBeVisible();
  await expect(risk.locator('details p')).toHaveCSS('font-size', '32px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await risk.locator('summary').press('Enter');
  await expect(risk.locator('details p')).toBeHidden();
});
