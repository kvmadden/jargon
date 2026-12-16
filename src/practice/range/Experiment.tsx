import { AiScene } from './AiScene';
import { CodeScene } from './CodeScene';
import { BiScene } from './BiScene';
import { aiModels } from './aiModels';
import { useState } from 'react';
import { Choices, Range } from '../analytics/shared';
import type { Gate, Meter } from './model';
import { models } from './models';

const motion = 'motion-safe:transition-transform motion-safe:duration-300';
const selected = 'text-accent-jargon-hi';
const ink = 'currentColor';
const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 5 });

function Trace({ m, id }: { m: Gate; id: string }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const i = a * 2 + b;
  const [label, note] = m.results[i];
  const mid = (v: number) => 38 + 68 * v;
  const row = (v: number) => 21 + 34 * v;
  return <>
    <Choices label={m.a[0]} value={a} onChange={setA} options={m.a.slice(1)} />
    <Choices label={m.b[0]} value={b} onChange={setB} options={m.b.slice(1)} />
    {id.startsWith('code-') ? <CodeScene id={id} a={a} b={b} /> :
      id.startsWith('bi-') ? <BiScene id={id} a={a} b={b} /> :
      Object.prototype.hasOwnProperty.call(aiModels, id) ? <AiScene id={id} a={a} b={b} /> :
    <svg viewBox="0 0 322 144" className="w-full rounded-xl bg-bg-base" role="img"
      aria-label={[m.a[1 + a], m.b[1 + b], label].join(' → ')}>
      {[0,1].map(v => <path key={v} d={`M14,72 C43,72 31,${mid(v)} 67,${mid(v)}`} fill="none"
        opacity={v === a ? 1 : 0.26} stroke={ink} strokeWidth={v === a ? 3 : 1.5} className={selected}/>)}
      {m.results.map(([name],j) => <g key={j} className={j === i ? selected : 'text-text-secondary'}>
        <path d={`M67,${mid(j >> 1)} C103,${mid(j >> 1)} 88,${row(j)} 130,${row(j)}`}
          fill="none" stroke={ink} opacity={j === i ? 1 : 0.26} strokeWidth={j === i ? 3 : 1.5} />
        <circle cx="130" cy={row(j)} r="4" fill={ink} opacity={j === i ? 1 : 0.4} />
        <text x="147" y={row(j) + 5} fill={ink} fontSize="14" fontWeight={j === i ? 700 : 400}>{name}</text>
      </g>)}
      <circle cx="14" cy="72" r="5" fill={ink} className={selected}/>
      <g className={motion + ' ' + selected} style={{transform: 'translateY(' + mid(a) + 'px)'}}>
        <circle cx="67" r="6" fill={ink}/>
      </g>
      <g className={motion + ' ' + selected} style={{transform: 'translateY(' + row(i) + 'px)'}}>
        <circle cx="130" r="8" fill="none" stroke={ink} strokeWidth="2"/>
      </g>
    </svg>}
    <p role="status"><strong className={selected}>{label} · </strong>{note}</p>
  </>;
}

// Plot the actual inputs. Steps can be uneven and outcomes can be negative.
// Separate marks leave jumps and thresholds discrete.
function Plot({ m }: { m: Meter }) {
  const [i, setI] = useState(0);
  const [x, y] = m.points[i];
  const xs = m.points.map(p => p[0]);
  const ys = m.points.map(p => p[1]);
  if (m.reference !== undefined) ys.push(m.reference);
  const low = Math.min(...ys, 0);
  const high = Math.max(...ys, 0);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const X = (v: number) => 60 + 228 * (v - left) / (right - left || 1);
  const Y = (v: number) => 130 - 110 * (v - low) / (high - low || 1);
  const output = num(y) + m.suffix;
  const input = num(x) + m.unit;
  return <>
    <div role="status" className="flex flex-wrap items-baseline justify-between gap-x-2">
      <span>{m.result}</span>
      <strong className="text-2xl tabular-nums text-accent-jargon-hi">{output}</strong>
    </div>
    <svg className="w-full rounded-xl bg-bg-base" viewBox="0 0 320 164" role="img"
      aria-label={m.label + ' ' + input + ' → ' + m.result + ' ' + output}>
      {[...new Set([low, high, 0])].map(v => <g key={v}>
        <line x1="53" x2="299" y1={Y(v)} y2={Y(v)} stroke={ink} opacity={v === 0 ? 0.45 : 0.16} />
        <text x="48" y={Y(v)+4} fontSize="12" textAnchor="end" fill={ink}>{num(v)}</text>
      </g>)}
      {m.points.map(([u,v],j) => <g key={j} className={selected}>
        <line x1={X(u)} x2={X(u)} y1={Y(0)} y2={Y(v)} stroke={ink}
          strokeWidth={j === i ? 4 : 2} opacity={j === i ? 1 : 0.22} />
        <circle cx={X(u)} cy={Y(v)} r="3.5" fill={ink} opacity={j === i ? 1 : 0.6} />
      </g>)}
      {m.reference !== undefined && <line x1="53" x2="299" y1={Y(m.reference)} y2={Y(m.reference)}
        strokeDasharray="5 4" strokeWidth="1.5" opacity=".9" stroke={ink} />}
      <g className={motion + ' ' + selected} style={{transform: `translate(${X(x)}px,${Y(y)}px)`}}>
        <circle r="8" fill="none" stroke={ink} strokeWidth="2" />
      </g>
      {[left,right].map(v => <text key={v} x={X(v)} y="151" textAnchor="middle" fontSize="12" fill={ink}>{num(v)}</text>)}
    </svg>
    {m.reference !== undefined && <p className="text-sm text-text-secondary">dashed line · {num(m.reference) + m.suffix}</p>}
    <Range label={m.label} min={0} max={m.points.length - 1} value={i} onChange={setI} display={input} />
    <details className="text-sm"><summary className="min-h-[44px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">how it works</summary>
      <p>{m.note}</p>
      <table className="my-2 w-full text-left tabular-nums">
        <thead><tr><th>{m.label}</th><th>{m.result}</th></tr></thead>
        <tbody>{m.points.map(([u,v],j) => <tr key={j} className={i === j ? selected : ''}>
          <td>{num(u) + m.unit}</td><td>{num(v) + m.suffix}</td>
        </tr>)}</tbody>
      </table>
    </details>
  </>;
}

export function Experiment({ id }: { id: string }) {
  const [round, setRound] = useState(0);
  const m = models[id];
  return <div className="space-y-3 leading-relaxed">
    <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm text-text-secondary">
      <span>try a change · unscored</span>
      <button type="button" className="min-h-[44px] font-semibold text-accent-jargon-hi"
        onClick={() => setRound(r => r + 1)}>reset</button>
    </div>
    <p>{m.ask}</p>
    {m.kind === 'gate' ? <Trace id={id} key={id + round} m={m} /> : <Plot key={id + round} m={m} />}
  </div>;
}
