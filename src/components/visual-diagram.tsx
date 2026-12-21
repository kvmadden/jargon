import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { VisualSpec } from '../lib/visual-content';
import { layoutVisual, lineHeight, type DiagramMetrics } from '../lib/visual-layout';

/**
 * How one node is drawn.
 *   default: label shown, quiet card
 *   slot:    label hidden, dashed outline with the step number (ordering game)
 *   current: the term this diagram is being shown for
 *   right / wrong: answer feedback
 */
export type VisualNodeState = 'default' | 'slot' | 'current' | 'right' | 'wrong';

interface Props {
  spec: VisualSpec;
  states?: Record<string, VisualNodeState>;
  /** When set, nodes become buttons. */
  onNodeTap?: (nodeId: string) => void;
  /** Node ids that cannot be tapped right now. */
  disabled?: boolean;
}

const BOX: Record<VisualNodeState, string> = {
  default: 'fill-surface-card stroke-border-default',
  slot: 'fill-bg-base stroke-border-default',
  current: 'fill-accent-jargon/[0.18] stroke-accent-jargon',
  right: 'fill-accent-jargon/[0.18] stroke-accent-jargon',
  wrong: 'fill-accent-triage/10 stroke-accent-triage',
};

// Measure the host and one em. Resizing the drawing itself must never
// feed a height change back into its own layout.
function useDiagramMetrics() {
  const host = useRef<HTMLDivElement>(null);
  const em = useRef<HTMLSpanElement>(null);
  const [metrics, setMetrics] = useState<DiagramMetrics>();
  useLayoutEffect(() => {
    const box = host.current;
    const size = em.current;
    if (!box || !size || typeof ResizeObserver === 'undefined') return;
    const context =
      typeof CanvasRenderingContext2D === 'undefined'
        ? null
        : document.createElement('canvas').getContext('2d');
    let previous = '';
    const measureBox = (refresh = false) => {
      const width = Math.floor(box.getBoundingClientRect().width);
      if (!width) return;
      const { fontWeight, fontSize: cssSize, fontFamily } = getComputedStyle(box);
      const fontSize = parseFloat(cssSize);
      const font = fontWeight + ' ' + cssSize + ' ' + fontFamily;
      if (!refresh && previous === width + font) return;
      previous = width + font;
      if (context) context.font = font;
      const measure = (value: string) => context?.measureText(value).width ?? value.length * fontSize * 0.6;
      setMetrics({ width, fontSize, measure });
    };
    measureBox();
    const resize = new ResizeObserver(() => measureBox());
    resize.observe(box);
    resize.observe(size);
    const loaded = () => measureBox(true);
    document.fonts?.addEventListener('loadingdone', loaded);
    return () => {
      resize.disconnect();
      document.fonts?.removeEventListener('loadingdone', loaded);
    };
  }, []);
  return { host, em, metrics };
}

// Give the same information in print and speech. In particular, a blank
// numbered slot must not announce the answer before the learner places it.
function describe(spec: VisualSpec, states?: Props['states']) {
  const name = (id: string) => {
    const index = spec.nodes.findIndex((node) => node.id === id);
    const label = spec.nodes[index]!.label;
    switch (states?.[id]) {
      case 'slot':
        return 'Step ' + (index + 1) + ' blank';
      case 'current':
        return label + ' (current term)';
      case 'right':
        return label + ' (correct)';
      case 'wrong':
        return label + ' (incorrect)';
      default:
        return label;
    }
  };
  if (spec.kind === 'hierarchy') {
    return spec.nodes
      .flatMap((n) => {
        const children = spec.edges?.filter((edge) => edge.from === n.id).map((edge) => name(edge.to));
        return children?.length ? [name(n.id) + ' branches to ' + children.join(', ')] : [];
      })
      .join('. ');
  }
  return spec.nodes.map((n) => name(n.id)).join('. ') + (spec.kind === 'cycle' ? '. Return to step 1.' : '');
}

export function VisualDiagram({ spec, states, onNodeTap, disabled }: Props) {
  const { host, em, metrics } = useDiagramMetrics();
  const layout = useMemo(() => layoutVisual(spec, metrics), [spec, metrics]);
  const fontSize = metrics?.fontSize ?? 15;
  const markerId = `arrow-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const interactive = !!onNodeTap && !disabled;
  const description = describe(spec, states);

  return (
    <div
      className="relative mx-auto w-full max-w-[30rem] font-sans font-medium"
      style={{ fontSize: '0.9375rem' }}
      ref={host}
    >
      <span
        aria-hidden="true"
        ref={em}
        className="pointer-events-none invisible absolute"
        style={{ width: '1em', height: '1em' }}
      />
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="w-full h-auto block"
        role={interactive ? 'group' : 'img'}
        aria-label={interactive ? spec.title : description}
        aria-description={interactive ? description : undefined}
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0.5 L 7 4 L 0 7.5 z" className="fill-text-muted" />
          </marker>
        </defs>
        {layout.edges.map((e) => (
          <path
            key={`${e.from}-${e.to}`}
            d={e.d}
            fill="none"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            markerEnd={`url(#${markerId})`}
            className="stroke-text-muted"
          />
        ))}
        {layout.nodes.map((n) => {
          const state = states?.[n.id] ?? 'default';
          const isSlot = state === 'slot';
          const cx = n.x + n.w / 2;
          const cy = n.y + n.h / 2;
          const lineH = lineHeight(fontSize);
          const firstY = cy - ((n.lines.length - 1) * lineH) / 2;
          const label = spec.nodes.find((s) => s.id === n.id)?.label ?? n.id;
          const tappable = interactive && !isSlot;
          return (
            <g
              key={n.id}
              data-node={n.id}
              data-state={state}
              role={tappable ? 'button' : undefined}
              tabIndex={tappable ? 0 : undefined}
              aria-label={tappable ? label : undefined}
              onClick={tappable ? () => onNodeTap!(n.id) : undefined}
              onKeyDown={
                tappable
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onNodeTap!(n.id);
                      }
                    }
                  : undefined
              }
              className={tappable ? 'cursor-pointer focus-visible:outline-none group' : undefined}
            >
              <rect
                x={n.x + 0.75}
                y={n.y + 0.75}
                width={n.w - 1.5}
                height={n.h - 1.5}
                rx={12}
                strokeWidth={1.5}
                strokeDasharray={isSlot ? '4 4' : undefined}
                className={`transition-colors ${BOX[state]} ${tappable ? 'group-focus-visible:stroke-accent-jargon group-active:fill-accent-jargon/[0.12]' : ''}`}
              />
              {isSlot ? (
                <text
                  x={cx}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  className="fill-text-muted font-mono"
                >
                  {n.step ?? ''}
                </text>
              ) : (
                n.lines.map((line, i) => (
                  <text
                    key={i}
                    x={cx}
                    y={firstY + i * lineH}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fontWeight={500}
                    className="fill-text-primary font-sans"
                  >
                    {line}
                  </text>
                ))
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
