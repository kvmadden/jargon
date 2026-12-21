import { describe, it, expect, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react';
import Study from './Study';
import { decodeIdentifier } from '../decoder';
import { studyAfterSignIn, studySignIn } from '../study-path';
import { publisherNames } from './publishers';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
const show = (path = '/practice?cert=all', user = 'reader') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Study offline user={user} />
    </MemoryRouter>,
  );
const hit = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const learn = '/practice?cert=AIGP&mode=learn';

describe('first exposure', () => {
  it('offers a small lesson before any scored attempt', () => {
    const { container } = show();
    expect(screen.queryByText(/try it before the lessons/i)).toBeNull();
    const entries = Array.from(container.querySelectorAll('a')).map((n) => n.getAttribute('href'));
    expect(entries[0]).toEqual(learn);
    expect(entries).toContain('/practice?cert=CSPO&mode=learn');
    expect(entries).toContain('/practice?cert=PMP&mode=learn');
    expect(entries).toContain('/practice?cert=CPHQ&mode=learn');
    expect(entries).toContain('/practice?q=AIGP&set=diagnostic');
  });
  it('expands both publishers before asking which publication to use', () => {
    const { container } = show(learn);
    const panel = screen.getByRole('region', { name: /read an international standard/i });
    for (const org of Object.values(publisherNames)) expect(panel.textContent).toContain(org);
    expect(panel.textContent).toContain('Greek');
    expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0);
    hit(/Explore the four standards/i);
    expect(screen.getByRole('heading', { name: /who’s in charge/ })).toBeTruthy();
    hit(/next · risk management/i);
    cleanup();
    show(learn);
    expect(screen.getByRole('heading', { name: /what could go wrong/ })).toBeTruthy();
    cleanup();
    show(learn, 'other');
    expect(screen.getByRole('region', { name: /read an international standard/i })).toBeTruthy();
  });
  it('keeps the teaching route through sign-in but drops arbitrary keys', () => {
    const restored = (query: string) =>
      studyAfterSignIn({ search: studySignIn('/practice', query).slice(1) });
    expect(restored('?cert=AIGP&mode=learn&next=elsewhere')).toBe(learn);
    expect(restored('?cert=AIGP&mode=random')).toBe('/practice?cert=AIGP');
  });
  it('distinguishes the publishers, their joint publications and the Scrum commitments', () => {
    for (const [term, id] of [
      ['IEC', 'iec'],
      ['ISO', 'iso'],
      ['ISO/IEC', 'iso-iec'],
      ['ISO/IEC 42001:2023', 'iso-42001'],
      ['Product Goal', 'product-goal'],
      ['Sprint Goal', 'sprint-goal'],
      ['Increment', 'increment'],
      ['PBI', 'pbi'],
    ] as const)
      expect(decodeIdentifier(term)?.id, term).toBe(id);
  });
  it('lets a learner use the drawing or skip it and tests without the key', () => {
    const { container } = show(learn);
    hit(/explore the four/i);
    for (const n of ['42001', '23894', '42005', '22989']) {
      const b = screen.getByRole('button', { name: new RegExp(n + '.*Explain the picture') });
      fireEvent.click(b);
      expect(within(b).getByText(/document number/i)).toBeTruthy();
      fireEvent.click(b);
      if (n !== '22989') hit(/^next ·/i);
    }
    hit(/try four new cases/i);
    expect(container.querySelector('.std-symbol,.std-book,.std-shelf,.key-parts')).toBeNull();
    expect(screen.queryByText(/who’s affected/i)).toBeNull();
    expect(screen.getByRole('button', { name: /show a hint/i })).toBeTruthy();
  });
});

describe('visual lessons', () => {
  it('puts each active document before its three shortcuts and separates the quote from the takeaway', () => {
    const { container } = show(learn);
    hit(/explore the four/i);
    for (const number of ['42001', '22989', '23894', '42005']) {
      const book = container.querySelector<HTMLButtonElement>(
        '.std-book[aria-label^="ISO/IEC ' + number + '"]',
      )!;
      if (book.getAttribute('aria-pressed') !== 'true') fireEvent.click(book);
      expect(container.querySelector('.std-shelf')?.firstElementChild).toBe(book);
      expect(container.querySelectorAll('.std-shelf [aria-pressed=false]')).toHaveLength(3);
      expect(container.querySelector('blockquote.std-request mark')?.textContent).toBeTruthy();
      expect(container.querySelector('.std-text .std-rule b')?.textContent).toBe(number);
    }
  });

  it('matches the initial reported wait to the case and lets the learner compare the patient’s wait', () => {
    show('/practice?cert=CPHQ&mode=learn');
    const slider = screen.getByRole('slider') as HTMLInputElement;
    expect(slider.value).toBe('20');
    expect(screen.getByText('10 min')).toBeTruthy();
    hit(/Start at 9:00/i);
    expect(screen.getAllByText('30 min').length).toBe(2);
  });
  it('labels the three PMP proportions with their actual domains inside the chart', () => {
    show('/practice?cert=PMP&mode=learn');
    const chart = screen.getByRole('figure');
    for (const name of ['People', 'Process', 'Business Environment'])
      expect(chart.textContent).toContain(name);
    fireEvent.click(within(chart).getByRole('button', { name: /Process/ }));
    expect(screen.getByText(/Integrated plans/)).toBeTruthy();
  });
  it('explains the pictures and remembers the request-only presentation', () => {
    show(learn);
    hit(/Explore the four standards/i);
    expect(screen.getByText(/tap the cover/i)).toBeTruthy();
    hit(/read without pictures/i);
    cleanup();
    const after = show(learn);
    expect(after.container.querySelector('.std-symbol')).toBeNull();
    hit(/show the covers/i);
    expect(after.container.querySelector('.std-symbol')).toBeTruthy();
  });
  it('opens a term in context, closes it and restores a chapter selected from search', () => {
    show(learn);
    hit(/contents/i);
    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'the denominator' } });
    hit(/pick the denominator first/i);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: 'PPV' })).toBeNull();
    hit(/^Contents$/);
    fireEvent.click(screen.getByText('Terms on this page'));
    hit(/^PPV$/);
    expect(screen.getByRole('dialog').textContent).toContain('Positive predictive value');
    hit(/close panel/i);
    hit(/next · precision/i);
    cleanup();
    show(learn);
    expect(screen.getByRole('heading', { name: 'Precision' })).toBeTruthy();
  });

  it('keeps the same claims in place while changing which two rows count', () => {
    const { container } = show(learn);
    hit(/^Contents$/);
    hit(/pick the denominator first/i);
    hit(/next · precision/i);
    const rows = () => Array.from(container.querySelectorAll('.jv-tally-row'));
    const caught = rows()[1];
    expect(rows().map((row) => row.querySelectorAll('circle,rect').length)).toEqual([10, 15, 5]);
    expect(rows().map((row) => row.getAttribute('data-included'))).toEqual(['true', 'true', 'false']);
    expect(container.querySelector('.jv-math')?.textContent).toMatch(/15 ÷ 25 =\s*60%/);
    hit(/15 errors caught, counted/i);
    expect(screen.getByRole('status').textContent).toContain('Both rates start with these 15');
    hit(/close guide/i);
    hit(/next · recall/i);
    expect(rows()[1]).toBe(caught);
    expect(rows().map((row) => row.getAttribute('data-included'))).toEqual(['false', 'true', 'true']);
    expect(container.querySelector('.jv-math')?.textContent).toMatch(/15 ÷ 20 =\s*75%/);
    hit(/5 errors missed, counted/i);
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Example' })).getByRole('button', { name: 'Back' }),
    );
    hit(/next · recall/i);
    expect(screen.queryByRole('status')).toBeNull();
    hit(/^try it$/i);
    expect(container.querySelector('.jv-walk')?.textContent).not.toMatch(/precision|recall|75%|60%/i);
    expect(rows()).toHaveLength(0);
    hit(/^show answer$/i);
    expect(container.querySelector('.jv-math')?.textContent).toMatch(/30 ÷ 40 =\s*75%/);
    hit(/^finish example$/i);
    expect(container.querySelector('.jv-walk')).toBeNull();
  });

  it.each([
    [36, /36 counts all spam.*recall/i],
    [40, /right.*40 blocked/i],
    [46, /46 includes.*6.*missed/i],
  ] as const)('checks a fresh denominator of %i without disclosing the total', (pick, feedback) => {
    const { container } = show(learn);
    hit(/^Contents$/);
    hit(/pick the denominator first/i);
    hit(/next · precision/i);
    hit(/next · recall/i);
    hit(/^try it$/i);
    const mail = container.querySelector('.jv-mail')!;
    expect(mail).not.toHaveTextContent('40');
    expect(mail).toHaveTextContent('10');
    const group = screen.getByRole('group', { name: /divide 30/i });
    const options = within(group).getAllByRole('button');
    expect(options.map((option) => option.textContent)).toEqual(['36', '40', '46']);
    expect(screen.queryByRole('button', { name: /check answer/i })).toBeNull();
    hit(/^36$/);
    fireEvent.click(within(group).getByRole('button', { name: String(pick) }));
    expect(within(group).getByRole('button', { pressed: true })).toHaveTextContent(String(pick));
    expect(container.querySelector('.jv-walk')).not.toHaveTextContent(/precision|recall|75%|60%/i);
    hit(/^check answer$/i);
    expect(container.querySelector('.jv-math')).toHaveTextContent(/30 ÷ 40 =\s*75%/);
    expect(container.querySelector('.jv-insight p')).toHaveTextContent(feedback);
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Example' })).getByRole('button', { name: 'Back' }),
    );
    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
    hit(/^show answer$/i);
    expect(container.querySelector('.jv-insight p')).not.toHaveTextContent(/right|you chose/i);
  });
});
