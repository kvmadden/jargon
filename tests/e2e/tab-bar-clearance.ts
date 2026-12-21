// Shared by the layout specs: the phone tab bar is the one fixed element
// allowed over a page, and only while the end of the page scrolls clear of it.

import type { Page } from '@playwright/test';

/**
 * With the page scrolled to its end, how far the last piece of content sits
 * above the tab bar, in px. The bar's edge is the higher of the bar itself and
 * the study button that rises out of it. Negative means content is covered
 * and cannot be reached. Null when no tab bar is showing (wide screens).
 */
export async function contentClearsTabBar(page: Page) {
  return page.evaluate(async () => {
    const nav = document.querySelector<HTMLElement>('nav[data-tab-bar]');
    if (!nav || getComputedStyle(nav).display === 'none') return null;
    // Scroll everything that scrolls to its end. Jump, do not glide: a
    // smooth scroll would still be on its way when the boxes are read.
    const toEnd = () => {
      for (const el of [document.documentElement, document.body, ...document.querySelectorAll<HTMLElement>('#root, #root *')]) {
        if (el.scrollHeight > el.clientHeight + 1) el.scrollTo({ top: el.scrollHeight, behavior: 'instant' });
      }
    };
    toEnd();
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    toEnd();
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const barTop = Math.min(nav.getBoundingClientRect().top, ...[...nav.querySelectorAll('a')].map((a) => a.getBoundingClientRect().top));
    let lastBottom = -Infinity;
    let last = '';
    for (const el of document.querySelectorAll<HTMLElement>('#root *')) {
      if (nav.contains(el)) continue;
      // Closed <details> can retain layout boxes for their hidden descendants.
      // Only their summary is painted and available to a learner.
      if (el.checkVisibility?.() === false) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.position === 'fixed') continue;
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim().length > 0);
      if (!own && !el.matches('button, a, input, select, textarea, svg, img')) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (box.bottom > lastBottom) {
        lastBottom = box.bottom;
        last = `${el.outerHTML.slice(0, 80)} "${(el.innerText ?? "").trim().slice(0, 40)}"`;
      }
    }
    return { gap: Math.round(barTop - lastBottom), last };
  });
}
