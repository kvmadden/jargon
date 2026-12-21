import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ConceptStep } from './ConceptStep';
import { scenarioForTermId } from '../../lib/scenario-content';
import { getTranscript } from '../../lib/transcript-content';
import { visualForTermId } from '../../lib/visual-content';

afterEach(cleanup);
describe('concepts in context', () => {
  const common = { id: 'sys-rls', offset: 0, retry: false, single: true, onNext: vi.fn() };
  it('keeps the explanation hidden until a decision and revisits a lucky guess', () => {
    const onDone = vi.fn();
    const s = scenarioForTermId(common.id)!;
    render(<ConceptStep {...common} count={0} onDone={onDone}/>);
    expect(screen.queryByText(s.why!)).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByText(s.options[s.correctIndex]));
    expect(onDone).toHaveBeenCalledWith(true);
    expect(screen.getByRole('status').textContent).toContain(s.why);
  });
  it('uses a node to test the same idea and explains a miss', () => {
    const onDone = vi.fn();
    const v = visualForTermId(common.id)!;
    render(<ConceptStep {...common} count={1} onDone={onDone}/>);
    const other = v.nodes.find(n => n.termId && n.termId !== common.id)!;
    fireEvent.click(screen.getByRole('button', { name: other.label }));
    expect(onDone).toHaveBeenCalledWith(true);
    expect(screen.getByRole('status').textContent).toContain(v.caption);
  });
  it('tests recognition in a different setting without revealing the term in the stem', () => {
    const onDone = vi.fn();
    const t = getTranscript(common.id)!;
    render(<ConceptStep {...common} count={2} onDone={onDone}/>);
    fireEvent.click(screen.getByText(t.options[t.correctIndex]));
    expect(onDone).toHaveBeenCalledWith(false);
    expect(screen.getByRole('status').textContent).toContain('RLS');
  });
  it.each([['era-agent-loop', 10], ['flow-pull-request', 13]] as const)(
    'mixes the available labels after removing any given step for %s', (id, count) => {
      const spec = visualForTermId(id)!;
      const labels = spec.nodes.slice(spec.kind === 'cycle' ? 1 : 0).map(n => n.label);
      render(<ConceptStep {...common} id={id} count={count} onDone={vi.fn()} />);
      const order = screen.getAllByRole('button').map(b => b.textContent!).filter(t => labels.includes(t));
      expect(order).not.toEqual(labels);
      expect([...order].sort()).toEqual([...labels].sort());
    },
  );
  it('scores the complete workflow only after the learner commits', () => {
    const id = 'git-push';
    const v = visualForTermId(id)!;
    const onDone = vi.fn();
    render(<ConceptStep {...common} id={id} count={1} onDone={onDone}/>);
    for (const n of v.nodes) fireEvent.click(screen.getByRole('button', {name:n.label}));
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'check order'}));
    expect(onDone).toHaveBeenCalledWith(false);
  });
});
