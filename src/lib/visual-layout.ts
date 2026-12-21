// All geometry is in rendered CSS pixels. Resize and font changes can change
// the arrangement, while the nodes and their relationships stay the same.
import { visualEdges, type VisualSpec } from './visual-content';

export const VISUAL_WIDTH = 340;
const PAD = 4;
const INSET = 12;
const MIN_HEIGHT = 48;

export interface DiagramMetrics {
  width: number;
  fontSize: number;
  measure: (value: string) => number;
}
const estimate: DiagramMetrics = {
  width: VISUAL_WIDTH,
  fontSize: 15,
  measure: (value) => value.length * 6.75,
};
export interface LaidOutNode {
  id: string;
  /** Top-left corner and size of the node box. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Lines in reading order. Long labels grow vertically. */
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

// Fit one line, then try a balanced pair. Split a word only as a last
// resort when even the stacked layout cannot fit it at this text size.
export function wrapLabel(label: string, boxWidth: number, measure = estimate.measure): string[] {
  const available = boxWidth - INSET * 2;
  if (measure(label) <= available) return [label];
  const words = label.split(/\s+/);
  let best: string[] | undefined;
  let widest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const size = Math.max(...pair.map(measure));
    if (size <= available && size < widest) {
      best = pair;
      widest = size;
    }
  }
  if (best) return best;
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if (line && measure(line + ' ' + word) <= available) {
      line += ' ' + word;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const ch of word) {
      if (line && measure(line + ch) > available) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
  }
  return [...lines, line];
}

const r1 = (n: number) => Math.round(n * 10) / 10;
export const lineHeight = (fontSize: number) => Math.ceil(fontSize * 1.34);
const heightFor = (count: number, m: DiagramMetrics) =>
  Math.max(MIN_HEIGHT, count * lineHeight(m.fontSize) + 16);
const fitsPair = (label: string, w: number, m: DiagramMetrics) => {
  const lines = wrapLabel(label, w, m.measure);
  return lines.length <= 2 && lines.join(' ') === label;
};

function layoutFlow(spec: VisualSpec, m: DiagramMetrics): VisualLayout {
  const loop = spec.kind === 'cycle';
  const usable = m.width - (loop ? 26 : 0);
  const w = Math.min(usable - 2 * PAD, Math.max(224, 15 * m.fontSize));
  const x = (usable - w) / 2;
  const labels = spec.nodes.map((n) => wrapLabel(n.label, w, m.measure));
  // Unfilled slots must not disclose which word has two lines.
  const h = heightFor(Math.max(...labels.map((lines) => lines.length)), m);
  const nodes = spec.nodes.map(({ id }, i) => ({
    id,
    x,
    y: PAD + i * (h + 24),
    w,
    h,
    lines: labels[i]!,
    step: i + 1,
  }));
  const cx = usable / 2;
  const edges = nodes.slice(1).map((node, i) => ({
    from: nodes[i]!.id,
    to: node.id,
    d: `M ${cx} ${nodes[i]!.y + h + 3} V ${node.y - 5}`,
  }));
  const last = nodes[nodes.length - 1]!;
  if (loop) {
    const end = x + w + 5;
    edges.push({
      from: last.id,
      to: nodes[0]!.id,
      d: `M ${end} ${last.y + h / 2} h 20 V ${PAD + h / 2} H ${end}`,
    });
  }
  return { width: m.width, height: last.y + h + PAD, nodes, edges };
}

function layoutCycle(spec: VisualSpec, m: DiagramMetrics): VisualLayout {
  const n = spec.nodes.length;
  const w = Math.min(Math.floor(m.width * (n > 4 ? 0.28 : 0.39)), Math.ceil(9 * m.fontSize));
  if (w < 76 || spec.nodes.some((node) => !fitsPair(node.label, w, m))) return layoutFlow(spec, m);
  const labels = spec.nodes.map((node) => wrapLabel(node.label, w, m.measure));
  const h = heightFor(Math.max(...labels.map((lines) => lines.length)), m);
  const radius = (m.width - w) / 2 - PAD;
  const cx = m.width / 2;
  const cy = radius + h / 2 + PAD;
  const angleOf = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const nodes = spec.nodes.map(({ id }, i) => {
    const a = angleOf(i);
    return {
      id,
      x: r1(cx + radius * Math.cos(a) - w / 2),
      y: r1(cy + radius * Math.sin(a) - h / 2),
      w,
      h,
      lines: labels[i]!,
      step: i + 1,
    };
  });
  // The phone may only have space for the boxes. Leave enough room
  // for the connector and its arrowhead too, or use a return path.
  for (let i = 0; i < n; i++) {
    const a = nodes[i]!,
      b = nodes[(i + 1) % n]!;
    if (Math.max(Math.abs(a.x - b.x) - w, Math.abs(a.y - b.y) - h) < 22) return layoutFlow(spec, m);
  }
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
  return { width: m.width, height: r1(cy + radius + h / 2 + PAD), nodes, edges };
}

function layoutHierarchy(spec: VisualSpec, m: DiagramMetrics): VisualLayout {
  const edges = visualEdges(spec);
  const children = new Map<string, string[]>();
  const childIds = new Set<string>();
  for (const { from, to } of edges) {
    children.set(from, [...(children.get(from) ?? []), to]);
    childIds.add(to);
  }
  const ordered: { id: string; label: string; depth: number; column: number; span: number }[] = [];
  const visited = new Set<string>();
  let leaf = 0;
  const place = (id: string, depth: number) => {
    if (visited.has(id)) return;
    visited.add(id);
    const node = spec.nodes.find((n) => n.id === id)!;
    const item = { id, label: node.label, depth, column: leaf, span: 0 };
    ordered.push(item);
    const kids = children.get(id) ?? [];
    if (!kids.length) leaf++;
    else kids.forEach((k) => place(k, depth + 1));
    item.span = Math.max(1, leaf - item.column);
  };
  place((spec.nodes.find((n) => !childIds.has(n.id)) ?? spec.nodes[0]!).id, 0);
  const pitch = (m.width - 2 * PAD) / Math.max(1, leaf);
  const cell = (span: number) => Math.floor(Math.min(14 * m.fontSize, pitch * span - 12));
  const stacked = ordered.some(({ label, span }) => cell(span) < 72 || !fitsPair(label, cell(span), m));
  const nodes: LaidOutNode[] = [];
  if (stacked) {
    // Hang children from a shared rail beside their parent. Siblings
    // stay at one depth, even if a child has its own sub-tree.
    const depth = Math.max(1, ...ordered.map((n) => n.depth));
    const indent = Math.max(16, Math.min(26, Math.floor(m.width / (depth * 3))));
    let y = PAD;
    for (const item of ordered) {
      const x = PAD + item.depth * indent;
      const w = m.width - x - PAD;
      const lines = wrapLabel(item.label, w, m.measure);
      const h = heightFor(lines.length, m);
      nodes.push({ id: item.id, x, y, w, h, lines });
      y += h + 12;
    }
  } else {
    const levels: number[] = [];
    for (const item of ordered) {
      const w = cell(item.span);
      const lines = wrapLabel(item.label, w, m.measure);
      const h = heightFor(lines.length, m);
      levels[item.depth] = Math.max(levels[item.depth] ?? 0, h);
      const x = r1(PAD + (item.column + item.span / 2) * pitch - w / 2);
      nodes.push({ id: item.id, x, y: 0, w, h, lines });
    }
    for (const [index, { depth }] of ordered.entries()) {
      const box = nodes[index]!;
      box.y = levels.slice(0, depth).reduce((y, h) => y + h + 30, PAD);
      box.h = levels[depth]!;
    }
  }
  const boxes = new Map(nodes.map((n) => [n.id, n]));
  const paths: LaidOutEdge[] = edges.map(({ from, to }) => {
    const a = boxes.get(from)!,
      b = boxes.get(to)!;
    const top = a.y + a.h + 3;
    if (stacked) {
      const stem = a.x + Math.floor((b.x - a.x) / 3);
      return { from, to, d: `M ${stem} ${top} V ${b.y + b.h / 2} H ${b.x - 4}` };
    }
    const ax = r1(a.x + a.w / 2),
      bx = r1(b.x + b.w / 2);
    const bottom = b.y - 5;
    return {
      from,
      to,
      d:
        ax === bx
          ? `M ${ax} ${top} V ${bottom}`
          : `M ${ax} ${top} V ${(top + bottom) / 2} H ${bx} V ${bottom}`,
    };
  });
  return { width: m.width, height: Math.max(...nodes.map((n) => n.y + n.h)) + PAD, nodes, edges: paths };
}

export function layoutVisual(spec: VisualSpec, metrics: DiagramMetrics = estimate): VisualLayout {
  if (spec.kind === 'cycle') return layoutCycle(spec, metrics);
  if (spec.kind === 'hierarchy') return layoutHierarchy(spec, metrics);
  return layoutFlow(spec, metrics);
}
