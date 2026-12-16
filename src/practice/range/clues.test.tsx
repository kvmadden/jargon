import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { CaseFigures } from '../analytics/CaseFigures';
import { ComparisonFigures } from '../analytics/ComparisonFigures';
import { caseByKey } from './registry';

describe('worked evidence', () => {
  it('shows one accessible illustration for the first decision in each case', () => {
    for (const topic of caseByKey.keys()) {
      const html = renderToStaticMarkup(<><CaseFigures topic={topic}/><ComparisonFigures topic={topic} second={false}/></>);
      expect(html.match(/<svg /g)?.length, topic).toBe(1);
      expect(html, topic).toContain('aria-label=');
      expect(html, topic).not.toMatch(/NaN|Infinity/);
    }
  });
});
