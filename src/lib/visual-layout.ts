// Geometry for visual cards. Pure functions: a spec goes in, boxes and arrow
// paths come out, in a 340-unit-wide drawing space that maps close to 1:1 onto
// a phone. Every node box is at least 48 units tall so it is a fair touch target.

import { visualEdges, type VisualSpec } from './visual-content';

export const VISUAL_WIDTH = 340;
const NODE_H = 48;
const PAD = 4;

export interface LaidOutNode {
  id: string;
  /** Top-left corner and size of the node box. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** The label, wrapped to at most two lines. */
  lines: string[];
  /** 1-based position for flow and cycle, used by the ordering interaction. */
  step?: number;
}

export interface LaidOutEdge {
  from: string;
  to: string;
  /** SVG path data. The arrowhead goes on the end. */
  d: string;
}

export interface VisualLayout {
  width: number;
  height: number;
  nodes: LaidOutNode[];
  edges: LaidOutEdge[];
}

/** Wrap a label onto at most two lines that fit a box of this width. */
export function wrapLabel(label: string, boxWidth: number): string[] {
  const maxChars = Math.max(6, Math.floor((boxWidth - 16) / 7.6));
  if (label.length <= maxChars) return [label];
  const words = label.split(/\s+/);
  if (words.length === 1) return [label];
  // Pick the split that keeps the two lines closest in length.
  let best: [string, string] = [words[0]!, words.slice(1).join(' ')];
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) {
      best = [a, b];
      bestDiff = diff;
    }
  }
  return best;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function layoutFlow(spec: VisualSpec): VisualLayout {
  const gap = 28;
  const w = 220;
  const x = (VISUAL_WIDTH - w) / 2;
  const nodes: LaidOutNode[] = spec.nodes.map((n, i) => ({
    id: n.id,
    x,
    y: PAD + i * (NODE_H + gap),
    w,
    h: NODE_H,
    lines: wrapLabel(n.label, w),
    step: i + 1,
  }));
  const cx = VISUAL_WIDTH / 2;
  const edges: LaidOutEdge[] = visualEdges(spec).map((e) => {
    const a = nodes.find((n) => n.id === e.from)!;
    const b = nodes.find((n) => n.id === e.to)!;
    return { from: e.from, to: e.to, d: `M ${cx} ${a.y + a.h + 3} L ${cx} ${b.y - 5}` };
  });
  const last = nodes[nodes.length - 1]!;
  return { width: VISUAL_WIDTH, height: last.y + last.h + PAD, nodes, edges };
}

function layoutCycle(spec: VisualSpec): VisualLayout {
  const n = spec.nodes.length;
  const w = n <= 4 ? 116 : 96;
  const radius = (VISUAL_WIDTH - w) / 2 - PAD;
  const cx = VISUAL_WIDTH / 2;
  const cy = radius + NODE_H / 2 + PAD;
  const angleOf = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const nodes: LaidOutNode[] = spec.nodes.map((node, i) => {
    const a = angleOf(i);
    return {
      id: node.id,
      x: r1(cx + radius * Math.cos(a) - w / 2),
      y: r1(cy + radius * Math.sin(a) - NODE_H / 2),
      w,
      h: NODE_H,
      lines: wrapLabel(node.label, w),
      step: i + 1,
    };
  });
  // Arrows run along the circle between boxes. Walk each end outward one
  // degree at a time until the point on the circle clears the box.
  const inside = (box: LaidOutNode, px: number, py: number, margin: number) =>
    px > box.x - margin && px < box.x + box.w + margin && py > box.y - margin && py < box.y + box.h + margin;
  const clear = (i: number, direction: 1 | -1, margin: number) => {
    const box = nodes[i]!;
    let a = angleOf(i);
    for (let step = 0; step < 180; step++) {
      const px = cx + radius * Math.cos(a);
      const py = cy + radius * Math.sin(a);
      if (!inside(box, px, py, margin)) break;
      a += (direction * Math.PI) / 180;
    }
    return a;
  };
  const edges: LaidOutEdge[] = nodes.map((node, i) => {
    const j = (i + 1) % n;
    const start = clear(i, 1, 4);
    let end = clear(j, -1, 7);
    if (end < start) end += 2 * Math.PI;
    const sx = r1(cx + radius * Math.cos(start));
    const sy = r1(cy + radius * Math.sin(start));
    const ex = r1(cx + radius * Math.cos(end));
    const ey = r1(cy + radius * Math.sin(end));
    return { from: node.id, to: nodes[j]!.id, d: `M ${sx} ${sy} A ${radius} ${radius} 0 0 1 ${ex} ${ey}` };
  });
  return { width: VISUAL_WIDTH, height: r1(cy + radius + NODE_H / 2 + PAD), nodes, edges };
}

function layoutHierarchy(spec: VisualSpec): VisualLayout {
  const edgesIn = visualEdges(spec);
  const children = new Map<string, string[]>();
  const hasParent = new Set<string>();
  for (const e of edgesIn) {
    children.set(e.from, [...(children.get(e.from) ?? []), e.to]);
    hasParent.add(e.to);
  }
  const root = spec.nodes.find((n) => !hasParent.has(n.id)) ?? spec.nodes[0]!;
  // Leaves take consecutive columns. A parent sits centered over its children.
  const column = new Map<string, number>();
  const depth = new Map<string, number>();
  let nextLeaf = 0;
  const visiting = new Set<string>();
  const place = (id: string, d: number): number => {
    if (visiting.has(id)) return column.get(id) ?? 0;
    visiting.add(id);
    depth.set(id, d);
    const kids = children.get(id) ?? [];
    if (kids.length === 0) {
      column.set(id, nextLeaf);
      nextLeaf += 1;
      return column.get(id)!;
    }
    const cols = kids.map((k) => place(k, d + 1));
    const mid = (Math.min(...cols) + Math.max(...cols)) / 2;
    column.set(id, mid);
    return mid;
  };
  place(root.id, 0);
  const leafCount = Math.max(1, nextLeaf);
  const slot = (VISUAL_WIDTH - PAD * 2) / leafCount;
  const w = Math.min(168, slot - 12);
  const gap = 30;
  const nodes: LaidOutNode[] = spec.nodes
    .filter((n) => column.has(n.id))
    .map((n) => ({
      id: n.id,
      x: r1(PAD + (column.get(n.id)! + 0.5) * slot - w / 2),
      y: PAD + (depth.get(n.id) ?? 0) * (NODE_H + gap),
      w,
      h: NODE_H,
      lines: wrapLabel(n.label, w),
    }));
  const byId = new Map(nodes.map((n) => [n.id, n] as const));
  const edges: LaidOutEdge[] = edgesIn
    .filter((e) => byId.has(e.from) && byId.has(e.to))
    .map((e) => {
      const a = byId.get(e.from)!;
      const b = byId.get(e.to)!;
      const ax = r1(a.x + a.w / 2);
      const bx = r1(b.x + b.w / 2);
      const ay = a.y + a.h + 3;
      const by = b.y - 5;
      const midY = r1((ay + by) / 2);
      const d = ax === bx ? `M ${ax} ${ay} L ${bx} ${by}` : `M ${ax} ${ay} L ${ax} ${midY} L ${bx} ${midY} L ${bx} ${by}`;
      return { from: e.from, to: e.to, d };
    });
  const height = Math.max(...nodes.map((n) => n.y + n.h)) + PAD;
  return { width: VISUAL_WIDTH, height, nodes, edges };
}

export function layoutVisual(spec: VisualSpec): VisualLayout {
  if (spec.kind === 'cycle') return layoutCycle(spec);
  if (spec.kind === 'hierarchy') return layoutHierarchy(spec);
  return layoutFlow(spec);
}
