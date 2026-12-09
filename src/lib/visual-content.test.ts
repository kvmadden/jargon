import { describe, expect, it } from 'vitest';
import {
  VISUALS,
  eligibleVisualTermIds,
  validateVisualSpec,
  visualEdges,
  visualForTermId,
  type VisualSpec,
} from './visual-content';
import { layoutVisual, wrapLabel, VISUAL_WIDTH } from './visual-layout';

describe('visual specs', () => {
  it('ships at least two working diagrams', () => {
    expect(VISUALS.length).toBeGreaterThanOrEqual(2);
  });

  it.each(VISUALS.map((s) => [s.id, s] as const))('%s passes validation', (_id, spec) => {
    expect(validateVisualSpec(spec)).toEqual([]);
  });

  it('has unique ids', () => {
    const ids = VISUALS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('finds a diagram by any of its terms', () => {
    expect(visualForTermId('git-push')?.id).toBe('git-change-to-main');
    expect(visualForTermId('era-agent-loop')?.id).toBe('agent-loop');
    expect(visualForTermId('era-transformer')?.id).toBe('ai-lineage');
    expect(visualForTermId('no-such-term')).toBeNull();
    expect(eligibleVisualTermIds.has('git-merge')).toBe(true);
    expect(eligibleVisualTermIds.has('no-such-term')).toBe(false);
  });

  // The lesson finds a diagram by term, first spec wins. A term listed in two
  // specs would hide the second one for that term, and a spec whose terms all
  // belong to earlier specs would never be shown at all.
  it('gives every term one diagram and every diagram a term of its own', () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const spec of VISUALS) {
      for (const termId of spec.termIds) {
        if (owner.has(termId)) clashes.push(`${termId} is in ${owner.get(termId)} and ${spec.id}`);
        else owner.set(termId, spec.id);
      }
    }
    expect(clashes).toEqual([]);
    const unreachable = VISUALS.filter((spec) => !spec.termIds.some((id) => visualForTermId(id)?.id === spec.id));
    expect(unreachable.map((s) => s.id)).toEqual([]);
  });

  // Learners read every title, caption, label and clue.
  it.each(VISUALS.map((s) => [s.id, s] as const))('%s has no semicolons, em dashes or en dashes in learner text', (_id, spec) => {
    const text = [spec.title, spec.caption, ...spec.nodes.flatMap((n) => [n.label, n.clue ?? ''])];
    expect(text.filter((t) => t.includes(';') || t.includes('\u2014') || t.includes('\u2013'))).toEqual([]);
  });

  it('derives flow and cycle edges from node order', () => {
    const flow = VISUALS.find((s) => s.kind === 'flow')!;
    expect(visualEdges(flow)).toHaveLength(flow.nodes.length - 1);
    const cycle = VISUALS.find((s) => s.kind === 'cycle')!;
    const edges = visualEdges(cycle);
    expect(edges).toHaveLength(cycle.nodes.length);
    expect(edges[edges.length - 1]).toEqual({ from: cycle.nodes[cycle.nodes.length - 1]!.id, to: cycle.nodes[0]!.id });
  });
});

describe('validateVisualSpec catches broken specs', () => {
  const base: VisualSpec = {
    id: 'x',
    kind: 'flow',
    title: 't',
    caption: 'c',
    termIds: ['a'],
    nodes: [
      { id: 'one', label: 'one' },
      { id: 'two', label: 'two' },
    ],
    interaction: 'order',
  };

  it('accepts the base spec', () => {
    expect(validateVisualSpec(base)).toEqual([]);
  });

  it('flags duplicate nodes, long labels and missing terms', () => {
    expect(validateVisualSpec({ ...base, nodes: [base.nodes[0]!, base.nodes[0]!] }).join(' ')).toMatch(/duplicate node/);
    expect(
      validateVisualSpec({ ...base, nodes: [base.nodes[0]!, { id: 'b', label: 'a label that is far too long to fit' }] }).join(' '),
    ).toMatch(/over 24 characters/);
    expect(validateVisualSpec({ ...base, termIds: [] }).join(' ')).toMatch(/no termIds/);
  });

  it('flags a hierarchy with two roots, two parents or a loop', () => {
    const h: VisualSpec = { ...base, kind: 'hierarchy', interaction: 'tap-node', termIds: ['t'], nodes: [
      { id: 'a', label: 'a', termId: 't', clue: 'clue' },
      { id: 'b', label: 'b' },
      { id: 'c', label: 'c' },
    ], edges: [{ from: 'a', to: 'b' }] };
    expect(validateVisualSpec(h).join(' ')).toMatch(/exactly one root/);
    expect(
      validateVisualSpec({ ...h, edges: [{ from: 'a', to: 'c' }, { from: 'b', to: 'c' }] }).join(' '),
    ).toMatch(/two parents/);
    expect(
      validateVisualSpec({ ...h, edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'a' }] }).join(' '),
    ).toMatch(/exactly one root|loops/);
  });

  it('flags an order interaction on a hierarchy and a tap-node term with no clue', () => {
    expect(validateVisualSpec({ ...base, kind: 'hierarchy', edges: [{ from: 'one', to: 'two' }] }).join(' ')).toMatch(/needs a flow or a cycle/);
    expect(validateVisualSpec({ ...base, interaction: 'tap-node' }).join(' ')).toMatch(/has no node/);
    expect(
      validateVisualSpec({ ...base, interaction: 'tap-node', nodes: [{ id: 'one', label: 'one', termId: 'a' }, base.nodes[1]!] }).join(' '),
    ).toMatch(/has no clue/);
  });

  it('flags an edge that names a missing node', () => {
    expect(
      validateVisualSpec({ ...base, kind: 'hierarchy', interaction: 'tap-node', termIds: [], edges: [{ from: 'one', to: 'nope' }] }).join(' '),
    ).toMatch(/missing node/);
  });
});

describe('layoutVisual', () => {
  it.each(VISUALS.map((s) => [s.id, s] as const))('%s lays out inside the frame with no overlapping nodes', (_id, spec) => {
    const layout = layoutVisual(spec);
    expect(layout.width).toBe(VISUAL_WIDTH);
    expect(layout.nodes).toHaveLength(spec.nodes.length);
    expect(layout.edges).toHaveLength(visualEdges(spec).length);
    for (const n of layout.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.y).toBeGreaterThanOrEqual(0);
      expect(n.x + n.w).toBeLessThanOrEqual(layout.width);
      expect(n.y + n.h).toBeLessThanOrEqual(layout.height);
      // A fair touch target once drawn close to 1:1.
      expect(n.h).toBeGreaterThanOrEqual(44);
      expect(n.w).toBeGreaterThanOrEqual(44);
      expect(n.lines.length).toBeLessThanOrEqual(2);
    }
    for (const a of layout.nodes) {
      for (const b of layout.nodes) {
        if (a === b) continue;
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        expect(apart).toBe(true);
      }
    }
    for (const e of layout.edges) expect(e.d).not.toMatch(/NaN|undefined/);
  });

  it('keeps a six-node cycle from overlapping', () => {
    const spec: VisualSpec = {
      id: 'six',
      kind: 'cycle',
      title: 't',
      caption: 'c',
      termIds: ['a'],
      nodes: ['one', 'two', 'three', 'four', 'five', 'six'].map((id) => ({ id, label: id })),
      interaction: 'order',
    };
    expect(validateVisualSpec(spec)).toEqual([]);
    const layout = layoutVisual(spec);
    for (const a of layout.nodes) {
      for (const b of layout.nodes) {
        if (a === b) continue;
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        expect(apart).toBe(true);
      }
    }
  });

  it('puts hierarchy parents above their children', () => {
    const spec = VISUALS.find((s) => s.kind === 'hierarchy')!;
    const layout = layoutVisual(spec);
    const byId = new Map(layout.nodes.map((n) => [n.id, n] as const));
    for (const e of visualEdges(spec)) {
      expect(byId.get(e.from)!.y).toBeLessThan(byId.get(e.to)!.y);
    }
  });

  it('wraps long labels onto two balanced lines', () => {
    expect(wrapLabel('commit', 160)).toEqual(['commit']);
    expect(wrapLabel('large language model', 120)).toEqual(['large', 'language model']);
    expect(wrapLabel('rules-based system', 120)).toEqual(['rules-based', 'system']);
  });
});
