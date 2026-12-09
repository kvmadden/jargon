import { useId, useMemo } from 'react';
import type { VisualSpec } from '../lib/visual-content';
import { layoutVisual } from '../lib/visual-layout';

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

/**
 * Draws a visual spec as plain SVG: rounded boxes, real text, thin arrows.
 * No images. The drawing space is 340 units wide and is shown at most 380px
 * wide, so on a phone one unit is about one point and every node stays a fair
 * touch target.
 */
export function VisualDiagram({ spec, states, onNodeTap, disabled }: Props) {
  const layout = useMemo(() => layoutVisual(spec), [spec]);
  const markerId = `arrow-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const interactive = !!onNodeTap && !disabled;
  const description = `${spec.kind} diagram: ${spec.nodes.map((n) => n.label).join(spec.kind === 'hierarchy' ? ', ' : ', then ')}`;

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="w-full max-w-[380px] h-auto mx-auto block"
      role={onNodeTap ? 'group' : 'img'}
      aria-label={onNodeTap ? spec.title : description}
    >
      <defs>
        <marker id={markerId} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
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
        const lineH = 16;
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
                fontSize={13}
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
                  fontSize={14}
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
  );
}
