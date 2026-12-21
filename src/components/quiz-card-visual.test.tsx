import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { QuizCardVisual } from './quiz-card-visual';
import { VISUALS } from '../lib/visual-content';
import type { TermRow } from '../lib/database.types';

const term = (id: string, name: string) =>
  ({
    id,
    term: name,
    path: 'git-cli',
    one_line_definition: `definition of ${name}`,
    long_definition: `long definition of ${name}`,
    example_in_sentence: `${name} in a sentence.`,
    why_it_matters: 'matters',
  }) as TermRow;

const flow = VISUALS.find((v) => v.interaction === 'order' && v.kind === 'flow')!;
const cycle = VISUALS.find((v) => v.kind === 'cycle')!;
const tree = VISUALS.find((v) => v.interaction === 'tap-node')!;

describe('QuizCardVisual, put the steps in order', () => {
  it('scores correct when every step is tapped in order', () => {
    const onAnswer = vi.fn();
    render(<QuizCardVisual term={term(flow.termIds[0]!, 'branch')} spec={flow} onAnswer={onAnswer} />);
    const chips = within(screen.getByRole('group', { name: 'steps to place' }));
    // The chips never start in the right order.
    const shown = chips.getAllByRole('button').map((b) => b.textContent);
    expect(shown).not.toEqual(flow.nodes.map((n) => n.label));
    for (const n of flow.nodes) fireEvent.click(chips.getByRole('button', { name: n.label }));
    fireEvent.click(screen.getByRole('button', { name: /continue/ }));
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith('correct');
  });

  it('scores wrong after a misstep and shows the teaching panel', () => {
    const onAnswer = vi.fn();
    render(<QuizCardVisual term={term(flow.termIds[0]!, 'branch')} spec={flow} onAnswer={onAnswer} />);
    const chips = within(screen.getByRole('group', { name: 'steps to place' }));
    fireEvent.click(chips.getByRole('button', { name: flow.nodes[flow.nodes.length - 1]!.label }));
    expect(screen.getByText(`step 1 of ${flow.nodes.length}`)).toBeInTheDocument();
    for (const n of flow.nodes) fireEvent.click(chips.getByRole('button', { name: n.label }));
    expect(screen.getAllByText('definition of branch', { exact: false }).length).toBeGreaterThan(0);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[buttons.length - 1]!);
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith('wrong');
  });

  it('keeps the spoken sequence hidden until each step is placed', () => {
    render(<QuizCardVisual term={term(flow.termIds[0]!, 'branch')} spec={flow} onAnswer={() => {}} />);
    const chart = screen.getByRole('img');
    const chips = within(screen.getByRole('group', { name: 'steps to place' }));
    for (const [i, node] of flow.nodes.entries()) {
      const label = chart.getAttribute('aria-label')!;
      expect(label).toContain('Step ' + (i + 1) + ' blank');
      expect(label).not.toContain(node.label);
      fireEvent.click(chips.getByRole('button', { name: node.label }));
      expect(chart.getAttribute('aria-label')).toContain(node.label);
    }
    expect(chart.getAttribute('aria-label')).not.toContain('blank');
  });

  it('gives the first step of a cycle', () => {
    render(<QuizCardVisual term={term(cycle.termIds[0]!, 'agent loop')} spec={cycle} onAnswer={() => {}} />);
    const chips = within(screen.getByRole('group', { name: 'steps to place' }));
    expect(chips.getAllByRole('button')).toHaveLength(cycle.nodes.length - 1);
    expect(screen.getByText(`step 2 of ${cycle.nodes.length}`)).toBeInTheDocument();
  });

  it('keeps every step chip at least 44px tall', () => {
    render(<QuizCardVisual term={term(flow.termIds[0]!, 'branch')} spec={flow} onAnswer={() => {}} />);
    for (const b of within(screen.getByRole('group', { name: 'steps to place' })).getAllByRole('button')) {
      expect(b.className).toContain('min-h-[44px]');
    }
  });
});

describe('QuizCardVisual, tap the matching box', () => {
  const primary = tree.nodes.find((n) => n.termId && n.clue)!;

  function play(firstTap: string) {
    const onAnswer = vi.fn();
    const { container } = render(<QuizCardVisual term={term(primary.termId!, primary.label)} spec={tree} onAnswer={onAnswer} />);
    // The current term is asked first.
    expect(screen.getByText(primary.clue!)).toBeInTheDocument();
    fireEvent.click(container.querySelector(`[data-node="${firstTap}"]`)!);
    for (let i = 0; i < 4; i++) {
      const next = screen.queryByRole('button', { name: /^(next|see the whole picture)$/ });
      if (!next) break;
      fireEvent.click(next);
      const clue = tree.nodes.find((n) => n.clue && screen.queryByText(n.clue));
      if (clue) fireEvent.click(container.querySelector(`[data-node="${clue.id}"]`)!);
    }
    const buttons = screen.getAllByRole('button').filter((b) => !b.hasAttribute('data-node'));
    fireEvent.click(buttons[buttons.length - 1]!);
    return onAnswer;
  }

  it('scores correct when the current term is found first try', () => {
    expect(play(primary.id)).toHaveBeenCalledExactlyOnceWith('correct');
  });

  it('scores wrong when the current term is missed, whatever comes after', () => {
    const other = tree.nodes.find((n) => n.id !== primary.id)!;
    expect(play(other.id)).toHaveBeenCalledExactlyOnceWith('wrong');
  });
});
