// Visual cards: small diagrams that show how terms connect.
//
// A diagram is DATA, not a picture. Each spec lists nodes, how they connect and
// which layout to use, and the app draws it as SVG (src/lib/visual-layout.ts
// does the geometry, src/components/visual-diagram.tsx draws it).
//
// ADDING ONE: append a spec to VISUALS. That is the whole job.
//   - `kind` picks the layout: 'flow' (steps top to bottom), 'cycle' (steps
//     around a circle, the last leads back to the first) or 'hierarchy' (a tree,
//     parents above children).
//   - `termIds` lists every term the diagram teaches. A lesson on any of them
//     can show the card, and the term page shows the diagram too.
//   - For 'flow' and 'cycle', list `nodes` in order and leave `edges` out.
//     For 'hierarchy', give `edges` as parent to child.
//   - `interaction` is 'order' (put the steps in order, flow and cycle only) or
//     'tap-node' (tap the node that matches a definition). For 'tap-node',
//     every id in `termIds` must be the `termId` of a node that has a `clue`.
//   - Keep labels short (24 characters or fewer) so they fit a phone.
// `validateVisualSpec` checks all of this and the test suite runs it on every
// spec, so a mistake fails the gate instead of drawing a broken diagram.
//
// Authoring rule, same as scenarios: the diagram must be right in real
// practice. If a domain expert would redraw it, do not ship it.

export type VisualKind = 'flow' | 'cycle' | 'hierarchy';
export type VisualInteraction = 'order' | 'tap-node';

export interface VisualNode {
  id: string;
  /** Short label drawn in the node. */
  label: string;
  /** The term this node stands for, when it is one. */
  termId?: string;
  /** One plain sentence saying what this node is. Used by 'tap-node'. */
  clue?: string;
}

export interface VisualEdge {
  from: string;
  to: string;
}

export interface VisualSpec {
  id: string;
  kind: VisualKind;
  title: string;
  /** One or two plain sentences shown under the diagram. */
  caption: string;
  termIds: readonly string[];
  nodes: readonly VisualNode[];
  edges?: readonly VisualEdge[];
  interaction: VisualInteraction;
}

export const VISUAL_LABEL_MAX = 24;
export const VISUAL_CYCLE_MAX_NODES = 6;
export const VISUAL_FLOW_MAX_NODES = 7;

export const VISUALS: readonly VisualSpec[] = [
  // The everyday path of one change in a shared repository. The order is the
  // standard pull-request workflow: work on a branch, save commits, push the
  // branch, open a pull request for review, merge it.
  {
    id: 'git-change-to-main',
    kind: 'flow',
    title: 'how a change reaches main',
    caption:
      'one change, start to finish. a branch to work on, a commit to save it, a push to share it, a pull request to review it, a merge to land it.',
    termIds: [
      'git-branch',
      'git-commit',
      'git-push',
      'git-pr',
      'git-merge',
      'flow-branch',
      'flow-commit',
      'flow-pull-request',
      'flow-merge',
    ],
    nodes: [
      { id: 'branch', label: 'branch', termId: 'git-branch' },
      { id: 'commit', label: 'commit', termId: 'git-commit' },
      { id: 'push', label: 'push', termId: 'git-push' },
      { id: 'pr', label: 'pull request', termId: 'git-pr' },
      { id: 'merge', label: 'merge', termId: 'git-merge' },
    ],
    interaction: 'order',
  },

  // The agent loop as the term's own definition gives it: plan, act, observe,
  // decide, and around again until something ends the loop.
  {
    id: 'agent-loop',
    kind: 'cycle',
    title: 'the agent loop',
    caption:
      'the loop keeps turning until the goal is met, a stopping condition fires, or the agent asks a person for help.',
    termIds: ['era-agent-loop', 'era-agent'],
    nodes: [
      { id: 'plan', label: 'plan' },
      { id: 'act', label: 'act' },
      { id: 'observe', label: 'observe' },
      { id: 'decide', label: 'decide' },
    ],
    interaction: 'order',
  },

  // How the ideas behind today's language models nest. Expert systems are
  // rules-based systems. Deep learning is a kind of machine learning, the
  // transformer is a deep learning architecture, and large language models
  // are built on transformers.
  {
    id: 'ai-lineage',
    kind: 'hierarchy',
    title: 'where language models come from',
    caption: 'read down. each one narrows or builds on the one above it.',
    termIds: [
      'era-rules-based-system',
      'era-expert-system',
      'era-machine-learning',
      'era-deep-learning',
      'era-transformer',
      'era-large-language-model',
    ],
    nodes: [
      { id: 'ai', label: 'artificial intelligence' },
      {
        id: 'rules',
        label: 'rules-based system',
        termId: 'era-rules-based-system',
        clue: 'Software that follows explicit if-then instructions written in advance.',
      },
      {
        id: 'expert',
        label: 'expert system',
        termId: 'era-expert-system',
        clue: 'An early AI program that encoded specialist knowledge as a large collection of rules.',
      },
      {
        id: 'ml',
        label: 'machine learning',
        termId: 'era-machine-learning',
        clue: 'A way to build software by learning patterns from examples instead of writing every rule.',
      },
      {
        id: 'dl',
        label: 'deep learning',
        termId: 'era-deep-learning',
        clue: 'Machine learning built from many-layered neural networks.',
      },
      {
        id: 'transformer',
        label: 'transformer',
        termId: 'era-transformer',
        clue: 'The attention-based neural-network architecture behind modern language models.',
      },
      {
        id: 'llm',
        label: 'large language model',
        termId: 'era-large-language-model',
        clue: 'A large trained model that reads and generates language one token at a time.',
      },
    ],
    edges: [
      { from: 'ai', to: 'rules' },
      { from: 'ai', to: 'ml' },
      { from: 'rules', to: 'expert' },
      { from: 'ml', to: 'dl' },
      { from: 'dl', to: 'transformer' },
      { from: 'transformer', to: 'llm' },
    ],
    interaction: 'tap-node',
  },
];

/** The edges of a spec. Flow and cycle derive them from node order. */
export function visualEdges(spec: VisualSpec): VisualEdge[] {
  if (spec.edges && spec.edges.length > 0) return [...spec.edges];
  const edges: VisualEdge[] = [];
  for (let i = 0; i < spec.nodes.length - 1; i++) {
    edges.push({ from: spec.nodes[i]!.id, to: spec.nodes[i + 1]!.id });
  }
  if (spec.kind === 'cycle' && spec.nodes.length > 1) {
    edges.push({ from: spec.nodes[spec.nodes.length - 1]!.id, to: spec.nodes[0]!.id });
  }
  return edges;
}

/** Problems with a spec, in plain words. An empty list means it is good to draw. */
export function validateVisualSpec(spec: VisualSpec): string[] {
  const problems: string[] = [];
  if (!spec.id) problems.push('missing id');
  if (!spec.title) problems.push('missing title');
  if (!spec.caption) problems.push('missing caption');
  if (!Array.isArray(spec.termIds) || spec.termIds.length === 0) problems.push('no termIds');
  const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
  if (nodes.length < 2) problems.push('needs at least 2 nodes');
  const ids = new Set<string>();
  for (const n of nodes) {
    if (!n.id) problems.push('a node has no id');
    if (ids.has(n.id)) problems.push(`duplicate node id ${n.id}`);
    ids.add(n.id);
    if (!n.label) problems.push(`node ${n.id} has no label`);
    else if (n.label.length > VISUAL_LABEL_MAX) problems.push(`label "${n.label}" is over ${VISUAL_LABEL_MAX} characters`);
  }
  const edges = visualEdges(spec);
  for (const e of edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) problems.push(`edge ${e.from} to ${e.to} names a missing node`);
    if (e.from === e.to) problems.push(`edge ${e.from} points at itself`);
  }
  if (spec.kind === 'cycle' && nodes.length > VISUAL_CYCLE_MAX_NODES) {
    problems.push(`a cycle holds at most ${VISUAL_CYCLE_MAX_NODES} nodes`);
  }
  if (spec.kind === 'flow' && nodes.length > VISUAL_FLOW_MAX_NODES) {
    problems.push(`a flow holds at most ${VISUAL_FLOW_MAX_NODES} nodes`);
  }
  if ((spec.kind === 'flow' || spec.kind === 'cycle') && spec.edges && spec.edges.length > 0) {
    problems.push('flow and cycle take their edges from node order, leave edges out');
  }
  if (spec.kind === 'hierarchy') {
    const parents = new Map<string, string>();
    for (const e of edges) {
      if (parents.has(e.to)) problems.push(`node ${e.to} has two parents`);
      parents.set(e.to, e.from);
    }
    const roots = nodes.filter((n) => !parents.has(n.id));
    if (roots.length !== 1) problems.push('a hierarchy needs exactly one root');
    // Walk up from every node. A walk longer than the node count is a loop.
    for (const n of nodes) {
      let at: string | undefined = n.id;
      let steps = 0;
      while (at && parents.has(at) && steps <= nodes.length) {
        at = parents.get(at);
        steps += 1;
      }
      if (steps > nodes.length) {
        problems.push('the hierarchy loops back on itself');
        break;
      }
    }
  }
  if (spec.interaction === 'order' && spec.kind === 'hierarchy') {
    problems.push("'order' needs a flow or a cycle");
  }
  if (spec.interaction === 'tap-node') {
    for (const termId of spec.termIds ?? []) {
      const node = nodes.find((n) => n.termId === termId);
      if (!node) problems.push(`tap-node: term ${termId} has no node`);
      else if (!node.clue) problems.push(`tap-node: node ${node.id} has no clue`);
    }
  }
  return problems;
}

const byTermId = new Map<string, VisualSpec>();
for (const spec of VISUALS) {
  for (const termId of spec.termIds) {
    if (!byTermId.has(termId)) byTermId.set(termId, spec);
  }
}

/** The diagram that teaches this term, or null. */
export function visualForTermId(termId: string): VisualSpec | null {
  if (typeof termId !== 'string') return null;
  return byTermId.get(termId) ?? null;
}

/** Terms that have a diagram. The lesson picker gates the visual card on this. */
export const eligibleVisualTermIds: ReadonlySet<string> = new Set(byTermId.keys());
