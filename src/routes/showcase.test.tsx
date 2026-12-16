import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Showcase from './showcase';
import { CRITERIA, DRAFT_TWO, TERM, VERDICT_ONE, VERDICT_TWO, failures, learnerSentences } from '../lib/showcase-content';

// the public replay must never touch an account or the database. if anything in
// its import graph reached for supabase, this mock would record it.
const supabaseTouched = vi.fn();
vi.mock('../lib/supabase', () => new Proxy({}, { get: (_t, key) => { supabaseTouched(String(key)); return undefined; } }));

function renderAt(step?: number) {
  return render(
    <MemoryRouter initialEntries={[step ? `/showcase?step=${step}` : '/showcase']}>
      <Routes>
        <Route path="/showcase" element={<Showcase />} />
      </Routes>
    </MemoryRouter>,
  );
}

const root = path.resolve(__dirname, '../..');

// Kevin's ruling (11/3, restated 12/1): learner body text uses normal sentence
// case and punctuation. Only the wordmark, small labels and the term stay
// lowercase. No semicolons or em dashes in lesson text.
function bodyProblems(text: string): string[] {
  const t = text.replace(/^[“"(→\s]+/, '').trim();
  const problems: string[] = [];
  if (!/^[A-Z0-9]/.test(t)) problems.push('starts lowercase');
  if (!/[.?!”"]$/.test(t)) problems.push('no end punctuation');
  if (/[;—]/.test(t)) problems.push('semicolon or em dash');
  return problems;
}

describe('/showcase', () => {
  it('walks all five steps with next, without reading any account data', () => {
    renderAt();
    expect(screen.getByRole('heading', { name: /how jargon checks an analogy/i })).toBeInTheDocument();
    for (const label of ['first draft', 'the checker', 'rewrite', 'ships']) {
      fireEvent.click(screen.getByRole('button', { name: `Next: ${label}` }));
    }
    expect(screen.getByRole('heading', { name: /this is the card teo gets/i })).toBeInTheDocument();
    for (const bullet of DRAFT_TWO.means) expect(screen.getByText(bullet)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /watch it again/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /try a lesson/i })).toHaveAttribute('href', '/demo');
    expect(supabaseTouched).not.toHaveBeenCalled();
  });

  it('shows the checker sending draft 1 back with its failed checks', () => {
    renderAt(3);
    const panel = screen.getByRole('region', { name: 'checker · draft 1' });
    expect(within(panel).getByTestId('verdict')).toHaveTextContent(`sent back · ${failures(VERDICT_ONE).length} of 8 fail`);
    expect(panel.querySelectorAll('[data-result="fail"]')).toHaveLength(failures(VERDICT_ONE).length);
    expect(panel.querySelectorAll('[data-result]')).toHaveLength(8);
  });

  it('ships draft 2 only when every check passes', () => {
    expect(VERDICT_TWO.overall).toBe('pass');
    expect(failures(VERDICT_TWO)).toHaveLength(0);
    expect(VERDICT_ONE.overall).toBe('fail');
  });

  it('falls back to the first step for a bad step param', () => {
    renderAt(9);
    expect(screen.getByRole('heading', { name: /how jargon checks an analogy/i })).toBeInTheDocument();
  });

  it('writes every learner sentence in sentence case with punctuation', () => {
    const bad = learnerSentences().map((s) => [s, bodyProblems(s)] as const).filter(([, p]) => p.length);
    expect(bad).toEqual([]);
  });

  it('renders every body element in sentence case on every step', () => {
    for (const step of [1, 2, 3, 4, 5]) {
      const { container, unmount } = renderAt(step);
      const bodies = [...container.querySelectorAll('[data-body]')].map((el) => el.textContent ?? '');
      expect(bodies.length, `step ${step} has body text`).toBeGreaterThan(0);
      const bad = bodies.map((s) => [s, bodyProblems(s)] as const).filter(([, p]) => p.length);
      expect(bad, `step ${step}`).toEqual([]);
      unmount();
    }
  });

  // The verifier prompt lives with the backend. The public copy of this repo ships without the
  // backend, so the replay is checked against the real prompt only where the prompt is present.
  const verifierPrompt = path.join(root, 'supabase/functions/personalize-term/prompts.ts');
  it.skipIf(!fs.existsSync(verifierPrompt))('uses the verifier’s real eight criteria and the curated canonical text', () => {
    const verifier = fs.readFileSync(verifierPrompt, 'utf8');
    const shape = verifier.match(/\{"uses_analogy":true\|false,(.*?)"overall"/)?.[1] ?? '';
    const keys = [...shape.matchAll(/"([a-z_]+)":\{"result"/g)].map((m) => m[1]);
    expect(keys).toEqual(CRITERIA.map((c) => c.id));
    const seed = fs.readFileSync(path.join(root, 'supabase/seed.sql'), 'utf8');
    const row = seed.split('\n').find((line) => line.startsWith("('sys-idempotent'")) ?? '';
    expect(row).toContain(TERM.oneLine);
  });
});
