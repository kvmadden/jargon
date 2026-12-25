import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { CphqOutline, cphqDomains, cphqScoredItems } from './cphq-outline';
import { careIds } from './study-path';

describe('CPHQ scope and source', () => {
  it('distinguishes missing evidence from missed care and resets the fictional sample', () => {
    render(<MemoryRouter><CphqOutline /></MemoryRouter>);
    fireEvent.click(screen.getByText(/CPHQ exam scope/));
    const before = JSON.stringify(localStorage);
    const trace = screen.getByRole('button', { name: 'trace recent handoffs' });
    const policy = screen.getByRole('button', { name: 'send the signed policy' });
    fireEvent.click(trace);
    const sample = within(screen.getByRole('region', { name: 'referral sample' }));
    const rows = sample.getAllByRole('row');
    expect(rows).toHaveLength(4);
    expect(rows[1].textContent).toMatch(/08:00.*08:12/);
    expect(rows[2].textContent).toMatch(/13:20.*missing/);
    expect(rows[3].textContent).toMatch(/19:00.*19:08/);
    expect(sample.getByText('2 of 3 matched')).toBeTruthy();
    const missed = sample.getByRole('button', { name: 'report missed care' });
    const verify = sample.getByRole('button', { name: 'check the receiving log' });
    fireEvent.click(missed);
    expect(sample.getByText(/cannot tell whether care took place/)).toBeTruthy();
    expect(sample.queryByText('13:31')).toBeNull();
    fireEvent.click(verify);
    expect(sample.getByText('3 of 3 matched')).toBeTruthy();
    expect(rows[2].textContent).toMatch(/13:20.*13:31/);
    expect(sample.getByText(/doesn’t prove a visit/)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toMatch(/3 of 3 matched/);
    expect(screen.getByRole('status').textContent).not.toMatch(/missing receipt/);
    expect(sample.queryByText('missing')).toBeNull();
    fireEvent.click(sample.getByRole('button', { name: 'show the original report' }));
    expect(screen.getByRole('status').textContent).toMatch(/original report restored. 2 of 3 matched/i);
    expect(sample.getByText('2 of 3 matched')).toBeTruthy();
    expect(sample.queryByText('13:31')).toBeNull();
    fireEvent.click(verify);
    fireEvent.click(policy);
    expect(screen.queryByRole('region', { name: 'referral sample' })).toBeNull();
    fireEvent.click(trace);
    expect(screen.getByText('2 of 3 matched')).toBeTruthy();
    expect(JSON.stringify(localStorage)).toBe(before);
  });

  it('uses all seven official 2026 domains and all 125 scored outline items', () => {
    expect(cphqDomains.map(domain => domain.items)).toEqual([19, 27, 11, 26, 18, 16, 8]);
    expect(cphqScoredItems).toBe(125);
    expect(cphqDomains).toHaveLength(7);
    expect(cphqDomains.find(domain => domain.name === 'Regulatory and Accreditation')?.weeks).toEqual([]);
    for (const domain of cphqDomains) {
      for (const week of domain.weeks) expect(careIds[week - 1]).toBeTruthy();
      expect(domain.remaining.length).toBeGreaterThan(12);
    }
  });

  it('presents related cases without claiming certification readiness and links to NAHQ', () => {
    render(<MemoryRouter><CphqOutline /></MemoryRouter>);
    fireEvent.click(screen.getByText(/CPHQ exam scope/));
    expect(screen.getByText(/not a 140-question exam/)).toBeTruthy();
    expect(screen.getByText(/No dedicated case in this seven-week path/)).toBeTruthy();
    expect(screen.getByText(/125 scored items/)).toBeTruthy();
    expect(screen.getByText(/15 unscored pretest items/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /NAHQ · 2026 detailed exam outline/ }).getAttribute('href'))
      .toContain('2026-US-handbook_V.2026.7.pdf#page=26');
    expect(screen.getByRole('link', { name: /practice quality governance/ }).getAttribute('href'))
      .toBe('/practice/governance');
    expect(screen.getByRole('link', { name: /practice biostatistics/ }).getAttribute('href'))
      .toBe('/practice/exam-biostats');
    expect(screen.getAllByRole('link', { name: /week [1-7]/ })).toHaveLength(
      cphqDomains.reduce((n, domain) => n + domain.weeks.length, 0),
    );
  });
});

it('maps each outline link to the lesson catalog and offers an unscored readiness decision', () => {
  const { container } = render(<MemoryRouter><CphqOutline /></MemoryRouter>);
  fireEvent.click(screen.getByText(/CPHQ exam scope/));
  expect(screen.getByText(/eight domains/i)).toBeTruthy();
  const links = [...container.querySelectorAll('a[href^="/practice/mc-"]')];
  expect(links.map(link => link.getAttribute('href'))).toEqual(
    cphqDomains.flatMap(domain => domain.weeks.map(week => '/practice/' + careIds[week - 1])),
  );
  const bars = [...container.querySelectorAll('svg[aria-label*="scored items"]')];
  expect(bars.map(bar => Number(bar.querySelector('rect')?.getAttribute('width')))).toEqual(
    cphqDomains.map(domain => domain.items),
  );
  const before = JSON.stringify(localStorage);
  fireEvent.click(screen.getByRole('button', { name: /send the signed policy/i }));
  expect(screen.getByRole('status').textContent).toMatch(/actual handoffs/i);
  fireEvent.click(screen.getByRole('button', { name: /trace recent handoffs/i }));
  expect(screen.getByRole('status').textContent).toMatch(/missing receipt/i);
  expect(JSON.stringify(localStorage)).toBe(before);
});
