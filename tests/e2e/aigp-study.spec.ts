import { test, expect } from './test';
import { AUTH_STORAGE_KEY } from './supabase-local';

const user = { id: 'fixture-learner', email: 'learner@example.test', role: 'authenticated', aud: 'authenticated' };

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

for (const width of [390, 1440]) {
  test(`AIGP study works at ${width}px`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/practice?q=AIGP');
    await expect(page.getByRole('heading', { name: 'AIGP practice' })).toBeVisible({ timeout: 90000 });
    await expect(page.getByRole('heading', { name: /who makes rules/ })).toBeVisible();
    await page.getByRole('button', { name: '5 min', exact: true }).click();
    await expect(page.getByRole('heading', { name: /OECD recommendations|five-minute contrast|training and testing types/ })).toBeVisible();
    await page.getByRole('button', { name: '15 min' }).click();
    await page.getByRole('button', { name: /recall without looking/ }).click();
    await page.getByLabel(/who offers the AIGP credential/i).fill('IAPP');
    await page.getByRole('button', { name: 'pause' }).click();
    await expect(page.getByRole('button', { name: 'resume' })).toBeVisible();
    await page.getByRole('button', { name: 'resume' }).click();
    await expect(page.getByLabel(/who offers the AIGP credential/i)).toHaveValue('IAPP');
    await page.getByRole('button', { name: 'cphq' }).click();
    await expect(page.getByRole('heading', { name: /quality leadership/ })).toBeVisible();
    await page.getByRole('button', { name: 'aigp' }).click();
    await page.getByRole('button', { name: 'hard practice' }).click();
    await expect(page.getByLabel('hard AIGP practice')).toBeVisible();
    await page.getByRole('button', { name: 'timed 100-question practice' }).click();
    await expect(page.getByRole('heading', { name: 'timed 100-question practice' })).toBeVisible();
    await expect(page.getByText(/not an official IAPP exam/)).toBeVisible();
    await page.getByRole('button', { name: 'start timed practice' }).click();
    await expect(page.getByText(/time left/)).toBeVisible();
    await page.getByRole('radio').first().check();
    await page.getByRole('button', { name: 'submit practice set' }).click();
    await expect(page.getByRole('heading', { name: 'practice score' })).toBeVisible();
    await page.getByRole('button', { name: 'back to study path' }).click();
    await page.getByRole('button', { name: 'short 5-question practice' }).click();
    await expect(page.getByRole('heading', { name: 'short 5-question practice' })).toBeVisible();
    await page.getByRole('button', { name: 'short set 1' }).click();
    await page.getByRole('button', { name: 'start short practice' }).click();
    await expect(page.getByRole('heading', { name: /question 1 of 5/ })).toBeVisible();
    await page.getByRole('radio').first().check();
    await page.getByRole('button', { name: 'submit practice set' }).click();
    await expect(page.getByRole('status')).toContainText('correct of 5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('timed AIGP practice opens from the direct route', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/practice?q=AIGP&set=timed');
  await expect(page.getByRole('heading', { name: 'AIGP practice' })).toBeVisible({ timeout: 90000 });
  await expect(page.getByRole('heading', { name: 'timed 100-question practice' })).toBeVisible();
  await page.getByRole('button', { name: 'start timed practice' }).click();
  await expect(page.getByRole('heading', { name: /question 1 of 100/ })).toBeVisible();
});

test('short AIGP practice opens from the direct route', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/practice?q=AIGP&set=short');
  await expect(page.getByRole('heading', { name: 'AIGP practice' })).toBeVisible({ timeout: 90000 });
  await expect(page.getByRole('heading', { name: 'short 5-question practice' })).toBeVisible();
  await expect(page.getByText(/not an official IAPP exam/)).toBeVisible();
  await page.getByRole('button', { name: 'short set 1' }).click();
  await page.getByRole('button', { name: 'start short practice' }).click();
  await expect(page.getByRole('heading', { name: /question 1 of 5/ })).toBeVisible();
  await expect(page.getByText(/time left/)).toBeVisible();
});

test('study paths open from practice and a primer resumes after refresh', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/practice');
  await page.getByRole('link', { name: /certification study · AIGP/ }).click({ timeout: 90000 });
  await expect(page.getByRole('heading', { name: 'certification study' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start AIGP' })).toBeVisible();
  await page.getByText('Practice a decision', {exact:true}).click();
  await page.getByRole('link', { name: /CSPO · the 4:57 rush/ }).click();
  await expect(page.getByRole('heading', { name: /4:57 rush/ })).toBeVisible();
  await page.getByRole('button', { name: /entire order/ }).click();
  await expect(page.getByText('product goal', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /next decision/ }).click();
  await page.reload();
  await expect(page.getByText('Tuesday · the receipt')).toBeVisible();
  await page.getByRole('link', { name: /all study paths/ }).click();
  await page.getByText('Practice a decision', {exact:true}).click();
  await expect(page.getByRole('link', { name: /CSPO .*1 of 6 decisions made/ })).toBeVisible();
  await page.getByRole('link', { name: /CPHQ · green dashboard/ }).click();
  await page.getByText(/topic index · 13/).click();
  await page.getByRole('searchbox', { name: 'find a topic' }).fill('safety');
  await expect(page.locator('details[open] > details').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('timed diagnostic keeps notes and strikeouts, locks the first half and omits notes from the summary', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/practice?q=AIGP&set=diagnostic');
  await page.getByRole('button', { name: /start full diagnostic/ }).click({ timeout: 90000 });
  await expect(page.getByText('question 1 of 100')).toBeVisible();
  await page.getByRole('button', { name: 'cross out B' }).click();
  await page.getByRole('button', { name: 'note', exact: true }).click();
  await page.getByLabel('private note for this question').fill('private fixture');
  await page.getByRole('radio').first().locator('..').click();
  await page.getByRole('button', { name: 'flag', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'restore B' })).toBeVisible();
  await page.getByRole('button', { name: 'note ✓' }).click();
  await expect(page.getByLabel('private note for this question')).toHaveValue('private fixture');
  await page.getByRole('button', { name: 'review / finish' }).click();
  await expect(page.getByRole('button', { name: 'review question 1 answered flagged' })).toBeVisible();
  await page.getByRole('button', { name: /lock first half/ }).click();
  await page.getByRole('button', { name: 'start second half' }).click();
  await expect(page.getByText('question 51 of 100')).toBeVisible();
  await expect(page.getByRole('button', { name: 'back', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'review / finish' }).click();
  await expect(page.getByRole('button', { name: /^review question 1 / })).toHaveCount(0);
  await page.getByRole('button', { name: /submit and see results/ }).click();
  await page.getByRole('button', { name: /copy score summary/ }).click();
  const text = await page.getByLabel('score summary', { exact: true }).inputValue();
  expect(text).not.toContain('private fixture');
  expect(text).toContain('99 blank');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('cold check supports touch, keyboard and range highlighting and reveals blanks only after a second try', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/practice?q=AIGP&set=check');
  await page.getByRole('button', { name: /start 20-minute check/ }).click({ timeout: 90000 });
  await page.getByRole('button', { name: 'highlight', exact: true }).click();
  const words = page.locator('#practice-stem [data-ink]');
  await words.nth(1).tap();
  await expect(words.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await words.first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(words.nth(1)).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#practice-stem').evaluate(stem => {
    const spans = stem.querySelectorAll('[data-ink]');
    const range = document.createRange();
    range.setStart(spans[1].firstChild!, 0);
    range.setEnd(spans[3].firstChild!, spans[3].textContent!.length);
    const selected = window.getSelection()!;
    selected.removeAllRanges();
    selected.addRange(range);
    stem.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  });
  await expect(page.locator('#practice-stem [aria-pressed=true]')).toHaveCount(3);
  await page.getByRole('button', { name: 'done', exact: true }).click();
  await page.getByRole('button', { name: 'review / finish' }).click();
  await page.getByRole('button', { name: /submit and see results/ }).click();
  await expect(page.getByText('0 / 12 correct')).toBeVisible();
  await page.getByText(/1 · time of prediction/).click();
  await expect(page.getByText(/The reminder count contains future information/)).toHaveCount(0);
  await page.getByRole('button', { name: /Rebuild every record/ }).click();
  await expect(page.getByText('correct on review')).toBeVisible();
  await expect(page.getByText('0 / 12 correct')).toBeVisible();
});

test('certification study starts by reading a label and restores the selected guide', async ({page})=>{
  test.setTimeout(120000);
  await page.goto('/practice?cert=all');
  const library=page.getByRole('heading',{name:'certification study',exact:true});
  await expect(library).toBeVisible({timeout:90000});
  await page.getByRole('link',{name:'Start AIGP'}).click();
  await expect(page.getByRole('heading',{name:'how to read the label'})).toBeVisible();
  await expect(page.getByRole('button',{name:/ISO International Organization/})).toBeVisible();
  await expect(page.getByRole('button',{name:/IEC International Electrotechnical/})).toBeVisible();
  await page.getByRole('button',{name:/Explore the four standards/}).click();
  await expect(page.locator('[data-tab-bar]')).toHaveCount(0);
  await expect(page.locator('[data-app-bar]')).toBeVisible();
  await page.getByRole('button',{name:/42001.*Explain the picture/}).click();
  await expect(page.getByText(/The checklist shows an audit/).first()).toBeVisible();
  await page.getByRole('button',{name:/Next · Risk management/}).click();
  await page.reload();
  await expect(page.getByRole('heading',{name:/what could go wrong/})).toBeVisible();
  await expect(page.getByText(/Extra comparison/)).toBeVisible();
  await page.getByRole('button',{name:/Next · Impact assessment/}).click();
  await page.getByRole('button',{name:/Next · Concepts and terms/}).click();
  await page.getByRole('button',{name:/Try four new cases/}).click();
  const previousSize = page.viewportSize()!;
  for (const width of [768, 1280]) {
    await page.setViewportSize({ width, height: 960 });
    await page.evaluate(() => document.fonts.ready);
    const [intro, question] = await page.locator('.std-scene-head h3, .std-answers h4').evaluateAll(els => els.map(el => {
      const {y, left, bottom, right, height} = el.getBoundingClientRect();
      return {mid:y + height / 2, left, bottom, right, y};
    }));
    if (question!.left > intro!.right) {
      expect(Math.abs(intro!.mid - question!.mid)).toBeLessThanOrEqual(1);
    } else {
      const problem = await page.locator('.std-problem').boundingBox();
      expect(question!.y - problem!.y - problem!.height).toBeGreaterThanOrEqual(16);
    }
  }
  await page.setViewportSize(previousSize);
  await expect(page.getByRole('button',{name:/Show a hint/})).toBeVisible();
  await expect(page.locator('.std-symbol,.std-book,.std-more,.lr-vocabulary')).toHaveCount(0);
  await page.getByRole('button',{name:/ISO\/IEC 42005/}).click();
  await page.getByRole('button',{name:'Choose the reason'}).click();
  await page.getByRole('button',{name:/The city is assessing/}).click();
  await page.getByRole('button',{name:'Check my reasoning'}).click();
  await expect(page.getByText('Right number and reason',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:/Leave practice and review/}).click();
  await page.getByRole('button',{name:'Keep reading'}).click();
  await page.getByRole('button',{name:'Contents',exact:true}).click();
  const drawer=page.getByRole('dialog');
  await drawer.getByRole('button',{name:'Dictionary'}).click();
  await drawer.getByRole('searchbox').fill('IEC');
  await drawer.getByRole('button',{name:'IEC',exact:true}).click();
  await expect(drawer.getByRole('region',{name:'decode IEC'})).toContainText('International Electrotechnical Commission');
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(page.getByRole('heading',{name:/read the digits/})).toBeVisible();
});

test('the label, drawing, example and next action have separate reading space', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/practice?cert=AIGP&mode=learn');
  await page.getByRole('button', { name: /Explore the four standards/ }).click({ timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height, scale] of [
    [320, 720, 1],
    [390, 844, 1],
    [768, 1024, 1],
    [1280, 900, 1],
    [390, 844, 1.5],
    [320, 720, 2],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = size * 100 + '%';
    }, scale);
    for (const id of ['42001', '23894', '42005', '22989']) {
      const cover = page
        .locator('.std-shelf .std-book')
        .filter({ has: page.locator('.std-catalog strong', { hasText: id }) });
      if ((await cover.getAttribute('aria-pressed')) !== 'true') await cover.click();
      await expect(cover).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.std-shelf .std-front:visible')).toHaveCount(1, { timeout: 1000 });
      await expect(page.locator('.std-shelf .std-spine:visible')).toHaveCount(3, { timeout: 1000 });
      const measures = await page.locator('.std-books').evaluate((frame) => {
        const rect = (selector: string) => frame.querySelector(selector)!.getBoundingClientRect();
        const front = '.std-book[aria-pressed=true] .std-front ';
        const art = rect(front + '.std-artline');
        const symbol = rect(front + '.std-symbol');
        const name = rect(front + '.std-whole > span:first-child');
        const date = rect(front + '.std-printnote');
        const number = rect(front + '.std-catalog strong');
        const clearance = (a: DOMRect, b: DOMRect) =>
          Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);
        const shelf = rect('.std-table');
        const content = rect('.std-copy');
        return {
          overflowInCover: Math.max(
            ...Array.from(
              frame.querySelectorAll<HTMLElement>(
                '.std-book, .std-front, .std-spine, .std-art, .std-whole, .std-catalog',
              ),
            )
              .filter((e) => e.clientWidth > 0)
              .map((e) => e.scrollWidth - e.clientWidth),
          ),
          captionToDate: clearance(art, date),
          nextBottom: rect('.std-cta').bottom,
          nextHeight: rect('.std-cta').height,
          captionToTitle: clearance(art, name),
          drawingToNumber: clearance(symbol, number),
          captionToNumber: clearance(art, number),
          titleToDate: date.top - name.bottom,
          shelfToReading: clearance(shelf, content),
          exampleToAnswer: rect('.std-rule').top - rect('.std-request').bottom,
          answerToAction: rect('.std-actions').top - rect('.std-rule').bottom,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const label = width + ' px, ' + 100 * scale + '% text, ISO/IEC ' + id;
      for (const name of ['captionToDate', 'captionToTitle', 'drawingToNumber', 'captionToNumber'] as const) {
        expect.soft(measures[name], name + ' at ' + label).toBeGreaterThanOrEqual(15.9);
      }
      if (scale === 1 && width <= 390) {
        expect.soft(measures.nextBottom, label).toBeLessThanOrEqual(height);
      }
      expect.soft(measures.nextHeight, label).toBeGreaterThanOrEqual(44);
      expect.soft(measures.titleToDate, label).toBeGreaterThanOrEqual(7.9);
      expect.soft(measures.shelfToReading, label).toBeGreaterThanOrEqual(23.9);
      expect.soft(measures.exampleToAnswer, label).toBeGreaterThanOrEqual(15.9);
      expect.soft(measures.answerToAction, label).toBeGreaterThanOrEqual(23.9);
      expect.soft(measures.overflowInCover, label).toBeLessThanOrEqual(1);
      expect.soft(measures.overflow, label).toBeLessThanOrEqual(1);
    }
  }
});

test('item numbers stay on one line and examples keep their spacing', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 720 });
  const openLesson = async (track: string, title: string) => {
    await page.goto('/practice?cert=' + track + '&mode=learn');
    await page.getByRole('button', { name: 'Contents', exact: true }).click({ timeout: 90000 });
    const menu = page.getByRole('dialog');
    await menu.getByRole('searchbox').fill(title);
    await menu.getByRole('button', { name: title }).first().click();
    await expect(menu).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
  };
  const gap = async (before: string, after: string) => {
    const a = await page.locator(before).first().boundingBox();
    const b = await page.locator(after).first().boundingBox();
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    return b!.y - a!.y - a!.height;
  };
  await openLesson('AIGP', 'how to read the label');
  for (const [width, size] of [[320, 200], [390, 150], [390, 100]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate((n) => {
      document.documentElement.style.fontSize = n + '%';
    }, size);
    const label = page.locator('.key-code');
    await expect(label).toHaveText('ISO/IEC 42001:2023');
    const parts = await label.locator('b').evaluateAll((elements) =>
      elements.map((el) => el.getBoundingClientRect().toJSON()),
    );
    expect.soft(parts[0].top).toEqual(parts[1].top);
    expect.soft(parts[2].top).toEqual(parts[3].top);
    expect.soft(parts[2].top > parts[1].top || parts[2].left - parts[1].right >= 6).toBeTruthy();
  }
  await page.setViewportSize({ width: 320, height: 720 });
  await openLesson('CPHQ', 'before or after the incident');
  for (const size of [100, 150, 200]) {
    await page.evaluate((n) => {
      document.documentElement.style.fontSize = n + '%';
    }, size);
    const numbers = await page.locator('.lr-fact-name > span').evaluateAll((elements) =>
      elements.map((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getClientRects().length;
      }),
    );
    expect.soft(numbers, 'one line per item number at ' + size + '%').toEqual([1, 1, 1]);
    const offsets = await page.locator('.lr-fact-name').evaluateAll(controls => controls.flatMap(control => {
      const title = control.querySelector('b')!;
      const middle = title.getBoundingClientRect().top + parseFloat(getComputedStyle(title).lineHeight) / 2;
      return Array.from(control.querySelectorAll('span,svg'), element => {
        const r = element.getBoundingClientRect();
        return Math.abs((r.top + r.bottom) / 2 - middle);
      });
    }));
    expect.soft(Math.max(...offsets), 'indexes and arrows align with the first line at ' + size + '%').toBeLessThan(1);
    const label = await page.locator('.lr-fact-name b').first().boundingBox();
    const answer = await page.locator('.lr-fact p').first().boundingBox();
    expect.soft(Math.abs(label!.x - answer!.x), 'align the explanation with the title').toBeLessThan(1);
    expect.soft(await gap('.jv-stack > .jv-equation', '.jv-stack > .jv-equation + p')).toBeGreaterThanOrEqual(16);
  }
  await openLesson('AIGP', 'read the digits without inventing a code');
  expect.soft(await gap('.jv-edition [role="status"]', '.jv-edition .jv-subtle')).toBeGreaterThanOrEqual(16);
  await openLesson('AIGP', 'pick the denominator first');
  expect.soft(await gap('.jv-walk .jv-side', '.jv-walk .jv-tally')).toBeGreaterThanOrEqual(16);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await page.locator('.jv-walk .jv-action').click();
  await expect(page.locator('.jv-walk h3')).toHaveText('Precision');
  const widths = await page.locator('.jv-walk h3, .jv-walk .jv-tally-row').evaluateAll((nodes) =>
    nodes.map((node) => node.scrollWidth - node.clientWidth),
  );
  expect(widths).toHaveLength(4);
  expect(Math.max(...widths)).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson('PMP', 'start with the work you earned');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  const formula = page.locator('.jv-formula');
  for (const key of ['Home', 'ArrowRight', 'End']) {
    await page.locator('.jv-earned input').nth(1).press(key);
    const result = await formula.locator('strong').boundingBox();
    const sign = await formula.getByText('=', { exact: true }).last().boundingBox();
    expect.soft(result!.x - sign!.x - sign!.width, 'space after the equals sign').toBeGreaterThanOrEqual(8);
    expect.soft(Math.abs(result!.y + result!.height / 2 - sign!.y - sign!.height / 2)).toBeLessThan(1);
    expect.soft(await formula.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('a self-test hides the answer and restores the selected bar and reading position', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/practice?cert=PMP&mode=learn');
  const chart = page.getByRole('figure', { name: 'Share of exam content' });
  const choices = chart.getByRole('button');
  await expect(choices).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const positions = () => choices.evaluateAll(buttons => buttons.map(button => {
    const rect = button.getBoundingClientRect();
    return [rect.x, rect.y + scrollY, rect.width, rect.height].map(Math.round);
  }));
  const start = page.getByRole('button', { name: 'Test yourself' });
  for (const size of [100, 200]) {
    await page.evaluate(value => { document.documentElement.style.fontSize = value + '%'; }, size);
    const initial = await positions();
    for (const i of [2, 0, 1]) {
      await choices.nth(i).click();
      expect(await positions(), 'all bars stay still at ' + size + '%').toEqual(initial);
    }
    await start.scrollIntoViewIfNeeded();
    const y = (await start.boundingBox())!.y;
    await start.click();
    const check = page.getByRole('region', { name: 'Self-test' });
    await expect(chart).toBeHidden();
    await expect(check.getByRole('heading')).toBeFocused();
    await expect(check).not.toContainText('41%');
    await expect(check).not.toContainText('Process');
    await check.getByRole('button', { name: 'Show answer' }).click();
    await expect(check.getByRole('group', { name: 'Answer' })).toBeFocused();
    await expect(check).toContainText('Process · 41%');
    await check.getByRole('button', { name: 'Next question' }).click();
    await expect(check).not.toContainText('41%');
    await page.keyboard.press('Escape');
    await expect(start).toBeFocused();
    await page.locator('.lr-page').evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
    await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true');
    expect(Math.abs((await start.boundingBox())!.y - y)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});

test('the claims example fits short phones and the highlighted rows change in place', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/practice?cert=AIGP&mode=learn');
  const menu = page.getByRole('button', { name: 'Contents', exact: true });
  await menu.click({ timeout: 90000 });
  await page.getByRole('searchbox').fill('pick the denominator first');
  await page.getByRole('button', { name: /pick the denominator first/ }).click();
  await page.locator('.jv-tally').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const forward = page.locator('.jv-walk .jv-action');
  const back = page.getByRole('navigation', { name: 'Example' }).getByRole('button', { name: 'Back' });
  const rows = page.locator('.jv-tally-row');
  const compare = () => page.locator('.jv-tally-row, .jv-equation, .jv-action').evaluateAll((nodes) =>
    nodes.map(node => {
      const box = node.getBoundingClientRect();
      return [box.left, box.top, box.width, box.height].map(Math.round);
    }),
  );
  for (const [width, height] of [[320, 568], [320, 720], [375, 667], [390, 844], [844, 390], [1280, 814]] as const) {
    await page.setViewportSize({ width, height });
    let precision: number[][] = [];
    let evidenceTop = 0;
    for (let step = 0; step < 5; step++) {
      const label = width + '×' + height + ' step ' + (step + 1);
      await expect(page.locator('.jv-walk')).toHaveAttribute('data-step', String(step));
      const pageSize = await page.evaluate(() => {
        const doc = document.scrollingElement!;
        return [doc.scrollWidth - innerWidth, doc.scrollHeight - innerHeight, scrollY];
      });
      expect.soft(pageSize, label + ' should need no scrolling').toEqual([0, 0, 0]);
      const action = (await forward.boundingBox())!;
      expect.soft(action.height, label).toBeGreaterThanOrEqual(44);
      expect.soft(action.y + action.height, label).toBeLessThanOrEqual(height - 12);
      if (step === 1) {
        precision = await compare();
        expect(precision).toHaveLength(5);
        await expect(page.locator('.jv-math b')).toHaveText('60%');
        await rows.first().click();
        await expect(page.locator('.jv-explain')).toContainText('Each ring');
        await expect(forward).toBeHidden();
        await page.getByRole('button', { name: 'Close guide' }).click();
        expect(await compare()).toEqual(precision);
      }
      if (step === 2) {
        expect.soft(await compare(), label + ' same anchors as precision').toEqual(precision);
        await expect(page.locator('.jv-math b')).toHaveText('75%');
        await expect(rows.first()).toHaveAttribute('data-included', 'false');
        await expect(rows.last()).toHaveAttribute('data-included', 'true');
      }
      if (step === 3) {
        evidenceTop = (await page.locator('.jv-mail').boundingBox())!.y;
        const totals = page.getByRole('group', { name: 'Divide 30 by which total?' }).getByRole('button');
        await expect(totals).toHaveText(['36', '40', '46']);
        await expect(page.locator('.jv-mail')).not.toContainText('40');
        const top = (await forward.boundingBox())!.y;
        for (const pick of [0, 2, 1]) {
          const option = totals.nth(pick);
          await option.click();
          await expect(option).toHaveAttribute('aria-pressed', 'true');
          expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          expect((await forward.boundingBox())!.y).toBe(top);
          await expect(page.locator('.jv-walk')).not.toContainText('75%');
        }
        await expect(forward).toHaveText('Check answer');
      }
      if (step === 4) {
        await expect(page.locator('.jv-insight p')).toContainText('40 blocked emails');
        expect((await page.locator('.jv-mail').boundingBox())!.y).toBe(evidenceTop);
      }
      if (step < 4) await forward.click();
    }
    for (let i = 0; i < 4; i++) await back.click();
  }

  await page.setViewportSize({ width: 320, height: 720 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await forward.click();
  const geometry = await compare();
  const scroll = await page.evaluate(() => {
    const root = document.scrollingElement!;
    const nested = Array.from(document.querySelectorAll('body, #root, main, .lr-learn, .lr-learn *')).filter(
      e => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1,
    );
    return [root.scrollHeight - innerHeight, root.scrollWidth - innerWidth, nested.length, scrollY];
  });
  expect(scroll[0]).toBeGreaterThan(0);
  expect(scroll[0]).toBeLessThan(360);
  expect(scroll.slice(1)).toEqual([0, 0, 0]);
  await rows.first().click();
  await expect(page.locator('.jv-explain')).toBeInViewport({ ratio: 0.98 });
  await page.getByRole('button', { name: 'Close guide' }).click();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(forward).toBeInViewport({ ratio: 1 });
  await forward.click();
  await expect(page.locator('.jv-heading h3')).toHaveText('Recall');
  await expect(page.locator('.jv-heading h3')).toBeFocused();
  expect(await compare()).toEqual(geometry);
  await page.evaluate(() => window.scrollTo(0, 42));
  await menu.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const opened = await page.evaluate(() => window.scrollY);
  expect(opened).toBe(42);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(opened);
  await menu.click();
  await page.getByText('Terms on this page', { exact: true }).click();
  await page.getByRole('button', { name: 'PPV', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Positive predictive value');
  await page.getByRole('button', { name: 'Back to contents' }).click();
  await expect(page.getByRole('button', { name: 'PPV', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Skip example' }).click();
  await expect(page.locator('.jv-walk')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('the equation fits its column when rotating or enlarging text', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/practice?cert=AIGP&mode=learn');
  await page.getByRole('button', { name: 'Contents', exact: true }).click({ timeout: 90000 });
  await page.getByRole('searchbox').fill('pick the denominator first');
  await page.getByRole('button', { name: /pick the denominator first/ }).click();
  await page.locator('.jv-tally').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const next = page.locator('.jv-walk .jv-action');
  for (let step = 1; step <= 4; step++) {
    await next.click();
    if (step === 3) continue;
    await expect(page.locator('.jv-math b')).toBeVisible();
    for (const [width, height, scale] of [
      [844, 390, 100], [568, 320, 100], [768, 1024, 100],
      [940, 834, 200], [1024, 768, 200], [1180, 820, 200], [1440, 900, 200],
    ] as const) {
      await page.setViewportSize({ width, height });
      const checks = await page.evaluate(scale => {
        document.documentElement.style.fontSize = scale + '%';
        const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const block = box('.jv-foot');
        const pct = box('.jv-math b');
        const heading = box('.jv-side h3');
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          fitsColumn: pct.left >= block.left && pct.right <= block.right + 1,
          headingFits: heading.right <= box('.jv-speak').left - 8,
          actionBottom: box('.jv-action').bottom + scrollY,
        };
      }, scale);
      const label = width + '×' + height + ' at ' + scale + '% on step ' + (step + 1);
      expect.soft(checks.overflow, label).toBe(0);
      expect.soft(checks.fitsColumn, label).toBe(true);
      expect.soft(checks.headingFits, label).toBe(true);
      if (width === 844) {
        expect.soft(checks.actionBottom, label).toBeLessThanOrEqual(height - 12);
        if (step === 1) {
          const chart = page.locator('.jv-tally-rows');
          const original = await chart.boundingBox();
          await page.getByRole('button', { name: 'Guide to this chart' }).click();
          await expect(next).toBeHidden();
          const guide = page.locator('.jv-explain');
          for (let note = 0; note < 5; note++) {
            await expect(guide).toBeInViewport({ ratio: 1 });
            expect(await chart.boundingBox(), label + ' stable rows with guide open').toEqual(original);
            await guide.getByRole('button', { name: note === 4 ? 'Got it' : 'Next' }).click();
          }
          await expect(next).toBeInViewport({ ratio: 1 });
          expect(await chart.boundingBox()).toEqual(original);
        }
      }
    }
  }
});

test('exam tools, review numbers and saved work stay readable when type or orientation changes', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto('/practice?q=AIGP&set=diagnostic');
  await page.getByRole('button', { name: /start full diagnostic/ }).click({ timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' });
  const main = page.locator('.jd-test');
  await expect(page.locator('[data-tab-bar]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /all study paths/ })).toHaveCount(1);
  const checks = async () =>
    main.evaluate((el) => {
      const target = (x: Element) => x.getBoundingClientRect();
      const frame = target(el);
      const text = el.querySelector('#practice-stem');
      const tools = Array.from(el.querySelectorAll('.j-mini'));
      const outside = Array.from(
        el.querySelectorAll('fieldset, .jd-choice, button, label, #practice-stem, .jd-map'),
      )
        .filter((x) => {
          const b = target(x);
          return (
            b.width &&
            (b.left < frame.left - 1 || b.right > frame.right + 1 || x.scrollWidth > x.clientWidth + 1)
          );
        })
        .map((x) => x.getAttribute('aria-label') || x.tagName);
      const small = tools.filter((x) => Math.min(target(x).width, target(x).height) < 44).length;
      return {
        wide: document.documentElement.scrollWidth > innerWidth,
        outside,
        small,
        grid: tools.map((x) => [target(x).x, target(x).y - frame.y, target(x).width, target(x).height]),
        stem: text ? target(text).y - frame.y : 0,
      };
    });
  for (const [width, height, percent] of [
    [320, 650, 100],
    [375, 710, 150],
    [844, 390, 100],
    [320, 720, 200],
    [390, 844, 100],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate((z) => {
      document.documentElement.style.fontSize = z + '%';
    }, percent);
    const base = await checks();
    const nested = await main.evaluate((el) => {
      const owners = [];
      for (let e: HTMLElement | null = el; e && e !== document.scrollingElement; e = e.parentElement) {
        if (['auto', 'scroll'].includes(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1)
          owners.push(e.id || e.tagName);
      }
      return owners;
    });
    expect.soft(nested).toEqual([]);
    expect.soft(base, width + ' at ' + percent).toMatchObject({ wide: false, outside: [], small: 0 });
    await button('flag').click();
    await button('highlight').click();
    await button('done').click();
    await button('note').click();
    await page.getByLabel('private note for this question').fill('local practice');
    await button('note ✓').click();
    await button('hide time').click();
    const saved = await checks();
    expect.soft(saved, width + ' at ' + percent).toEqual(base);
    await button('show time').click();
    await button('note ✓').click();
    await page.getByLabel('private note for this question').fill('');
    await button('note').click();
    await button('flagged').click();
  }
  await button('review / finish').click();
  await button(/lock first half/).click();
  await button('start second half').click();
  await button('review / finish').click();
  await button(/review question 100/).click();
  await button('flag').click();
  await button('review').click();
  await page.setViewportSize({ width: 320, height: 720 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await expect(button(/review question 100 blank flagged/)).toBeVisible();
  expect(await checks()).toMatchObject({ wide: false, outside: [], small: 0 });
  await button('submit and see results').click();
  await button('review skipped questions').click();
  const title = page.getByRole('heading', { name: 'answer review' });
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport({ ratio: 1 });
});

test('ISO review keeps the choices fixed when feedback appears in either direction', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/practice?q=AIGP&set=check');
  await page.getByRole('button', { name: /start 20-minute check/ }).click();
  await page.getByRole('button', { name: 'review / finish' }).click();
  await page.getByRole('button', { name: 'submit and see results' }).click();
  const lab = page.getByRole('region', { name: 'focused practice' });
  await lab.getByText('ISO/IEC practice').click();
  await lab.getByText('What do ISO and IEC mean?').click();
  await expect(lab.getByText(/International Electrotechnical Commission/)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, zoom] of [
    [320, 100],
    [390, 200],
  ]) {
    await page.setViewportSize({ width, height: 720 });
    await page.evaluate((n) => {
      document.documentElement.style.fontSize = n + '%';
    }, zoom);
    if (zoom === 100) {
      const lineCounts = await lab.getByRole('group', { name: 'Drill direction' })
        .getByRole('button').evaluateAll(buttons => buttons.map(button => {
          const r = document.createRange();
          r.selectNodeContents(button);
          return r.getClientRects().length;
        }));
      expect(lineCounts).toEqual([1, 1]);
    }
    for (const direction of ['number', 'purpose']) {
      await lab.getByRole('button', { name: 'Pick a ' + direction }).click();
      const choices = lab.locator('.jd-file button:not(.jd-why button)');
      const boxes = () =>
        choices.evaluateAll((buttons) =>
          buttons.map((b) => {
            const r = b.getBoundingClientRect();
            return [r.x, Math.round(r.y + scrollY), r.width, r.height];
          }),
        );
      await expect(choices).toHaveCount(5);
      const before = await boxes();
      await choices.first().click();
      await expect(lab.getByRole('status')).toBeFocused();
      expect(await boxes()).toEqual(before);
      await expect(page.getByText('0 / 12 correct')).toBeVisible();
    }
  }
});
