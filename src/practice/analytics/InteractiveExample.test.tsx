import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import InteractiveExample from './InteractiveExample';
import { examples, exampleForTerm, exampleCommands, type Example } from './examples';
import { rankCommands } from '../../lib/command-palette';
import { cases } from '../catalog';

afterEach(cleanup);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const set = (name: string, value: number) =>
  fireEvent.change(screen.getByRole('slider', { name }), { target: { value: String(value) } });

const item = (kind: Example['kind']) => examples.find(entry => entry.kind === kind)!;

describe('interactive examples inside practice cases', () => {
  it('resolves term and search aliases to existing, distinct case IDs', () => {
    expect(new Set(examples.map(e => e.id)).size).toBe(21);
    for (const e of examples) {
      expect(cases.find(c => c.id === e.id)).toBeTruthy();
      for (const word of e.terms) expect(exampleForTerm(word)).toBe(e);
    }
    expect(exampleCommands('')).toEqual([]);
    expect(exampleCommands('calendar')).toEqual([]);
    expect(exampleCommands('CPHQ').map(c => c.target)).toEqual(['/practice?q=CPHQ']);
    expect(exampleCommands('AIGP').map(c => c.target)).toEqual(['/practice?q=AIGP']);
    expect(exampleForTerm('continuous integration')).toBeUndefined();
    for (const [word, id] of [
      ['LCL', 'exam-six-sigma'], ['upper control limit', 'exam-six-sigma'],
      ['np-chart', 'methods-dpmo'], ['P CHART', 'methods-dpmo'],
      ['McNemar', 'methods-testing'], ['case-control', 'variant-case-control'],
      ["Simpson's paradox", 'mc-equity'], ['positive predictive value', 'exam-biostats'],
    ]) {
      expect(rankCommands(word, exampleCommands(word))[0].target).toBe('/practice/' + id + '?example=1');
    }
  });

  it('allows a wrong attempt, a solution and a reset in every experiment', () => {
    const solve: Record<Example['kind'], () => void> = {
      tracer: () => { click('all requests'); click('both shifts'); click('verify the missing ID'); },
      charter: () => { click('east clinic'); click('lake clinic'); },
      reach: () => { click('all eligible'); set('extra visits booked', 6); },
      fairness: () => { click('caught in time'); click('account B'); },
      forest: () => { click('risk difference'); click('network'); },
      agreement: () => set('calls flagged by each reviewer', 10),
      voice: () => { click('receipt delivered'); set('delay after logging', 25); },
      mailing: () => { click('at insertion'); click('hold and recheck'); },
      timeliness: () => { click('due by cutoff'); click('keep open and recheck'); },
      orders: () => { click(/^order 5,/); click(/^order 5,/); },
      limits: () => click('200'),
      signals: () => set('last wait', 13),
      runs: () => set('week 10 wait', 19),
      waits: () => set('fifth wait', 30),
      '95% CI': () => { set('mean minutes saved', 2.5); set('matched pairs', 400); },
      tests: () => { click('yes or no'); click('same people'); },
      studies: () => click('readmissions first'),
      alerts: () => set('orders with errors', 19),
      risk: () => { set('usual care returns', 10); set('call offer returns', 5); },
      speed: () => click('split roles'),
      mix: () => set('site A’s share', 80),
    };
    for (const entry of examples) {
      const { container, unmount } = render(<InteractiveExample item={entry} />);
      click('check my setup');
      expect(screen.getByText('try again.')).toBeTruthy();
      solve[entry.kind]();
      expect(screen.queryByText('you got it.')).toBeNull();
      click('check my setup');
      expect(screen.getByText('you got it.')).toBeTruthy();
      click('reset');
      expect(screen.queryByText('you got it.')).toBeNull();
      expect(container.textContent).not.toMatch(/NaN|Infinity/);
      unmount();
    }
  });

  it('keeps advice behind a decision and clears it on reset', () => {
    const { unmount } = render(<InteractiveExample item={item('orders')} />);
    fireEvent.click(screen.getByText('try a different case'));
    expect(screen.queryByText(/best answer/)).toBeNull();
    click('np');
    expect(screen.getByText(/best answer · u/)).toBeTruthy();
    expect((screen.getByRole('button',{name:'u'}) as HTMLButtonElement).disabled).toBe(true);
    click('u');
    expect(screen.getByText(/best answer · u/)).toBeTruthy();
    expect(screen.queryByText('yes.')).toBeNull();
    click('reset');
    expect(screen.queryByText(/best answer/)).toBeNull();
    fireEvent.click(screen.getByText('try a different case'));
    click('u');
    expect(screen.getByText('yes.')).toBeTruthy();
    unmount();
    render(<InteractiveExample item={item('95% CI')} />);
    set('matched pairs', 150);
    set('mean minutes saved', 2.8);
    expect(screen.getByText(/1\.9998/)).toBeTruthy();
  });

  it('links to the official publisher and keeps the 95% timing boundary inclusive', () => {
    render(<InteractiveExample item={item('voice')} />);
    expect(screen.getByRole('link', { name: /three public examples/ }).getAttribute('href')).toContain('www.nahq.org/');
    expect(screen.getByRole('link', { name: /retired questions/ }).getAttribute('href')).toContain('nahqu.nahq.org/');
    click('receipt delivered');
    set('delay after logging', 30);
    expect(screen.getByText(/16 of 20 · 80%/)).toBeTruthy();
    set('delay after logging', 25);
    expect(screen.getByText(/19 of 20 · 95%/)).toBeTruthy();
  });

  it('distinguishes a tie from harm and benefit', () => {
    const { container } = render(<InteractiveExample item={item('risk')} />);
    set('usual care returns', 10);
    expect(container.textContent).not.toMatch(/NaN|Infinity/);
    set('call offer returns', 15);
    expect(container.textContent).toMatch(/NNH.*20/);
    set('call offer returns', 5);
    expect(container.textContent).toMatch(/NNT.*20/);
  });
});
