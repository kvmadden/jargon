import { CaseDrawing } from './CaseDrawing';
import { FieldClues } from '../range/FieldClues';
import { SystemsClues } from '../range/SystemsClues';
import { AiClues } from '../range/AiClues';
import { IndustryClues } from '../range/IndustryClues';
import { QualityClues } from '../range/QualityClues';
import { CodeClues } from '../range/CodeClues';
import { InteropClues } from '../range/InteropClues';
import type { ReactNode } from 'react';

const ink = 'currentColor';
const accent = 'var(--accent-jargon-hi)';

function Figure({ label, children, height = 94 }: { label: string; children: ReactNode; height?: number }) {
  return <CaseDrawing
    viewBox={`0 0 300 ${height}`} label={label} fill={ink} textAnchor="middle">
    {children}
  </CaseDrawing>;
}

export function CaseFigures({ topic }: { topic: string }) {
  switch (topic) {
    case 'orders':
      return <Figure label="Omissions in each chart. April, 0, 2, 0, 1. May, 1, 0, 0, 0, 3, 0, 0.">
        <text x="150" y="17">omissions in each chart</text>
        {[[0, 2, 0, 1], [1, 0, 0, 0, 3, 0, 0]].map((row, i) =>
          <g key={i} transform={`translate(0 ${40 + i * 33})`}>
            <text x="12" y="5" textAnchor="start">{i ? 'May' : 'April'}</text>
            {row.map((value, j) => <g key={j} transform={`translate(${77 + j * 33} 0)`}>
              <path d="M-12 -13 H6 L12 -7 V13 H-12 Z M6 -13 V-7 H12" fill="none" stroke={ink} opacity=".45" />
              <text y="6" fill={value ? accent : ink} fontWeight={value ? 700 : 400}>{value}</text>
            </g>)}
          </g>)}
      </Figure>;
    case 'limits':
      return <Figure label="One dot per audited order. Site A audits 100, site B audits 400.">
        {[10, 20].map((side, i) => <g key={side} transform={`translate(${43 + i * 144} 47)`}>
          {Array.from({ length: side ** 2 }, (_, n) => <circle key={n} r="1.36" fill={accent}
            cx={(n % side - (side - 1) / 2) * 3.8} cy={(Math.floor(n / side) - (side - 1) / 2) * 3.8} />)}
          <text x={i ? 72 : 58} y="-6">{i ? 'site B' : 'site A'}</text>
          <text x={i ? 72 : 58} y="17" fontSize="19" fontWeight="bold">{side ** 2}</text>
        </g>)}
      </Figure>;
    case 'runs': {
      const waits = [18, 17, 19, 16, 20, 18, 19];
      const y = (v: number) => 34 + (20 - v) * 11;
      return <Figure height={108} label="Median 20. Waits of 18, 17, 19, 16, 20, 18. Proposed seventh wait 19.">
        <text x="10" y="17" textAnchor="start">median 20</text>
        <text x="289" y="17" textAnchor="end">next?</text>
        <path d={`M8 ${y(20)} H292`} stroke={ink} strokeDasharray="4 3" opacity=".55" />
        <polyline points={waits.slice(0, 6).map((v, i) => `${21 + i * 43},${y(v)}`).join(' ')}
          fill="none" stroke={accent} strokeWidth="2" />
        <path d={`M236 ${y(18)} L279 ${y(19)}`} stroke={ink} strokeDasharray="4 3" />
        {waits.map((v, i) => <g key={i} transform={`translate(${21 + i * 43} ${y(v)})`}>
          <circle r="4" stroke={accent} strokeWidth="2" fill={i === 6 ? 'none' : accent} />
          <text y={i === 4 ? -11 : 20}>{v}</text>
        </g>)}
      </Figure>;
    }
    case '95% CI':
      return <Figure label="Minutes saved. Estimate 1.4, 95% interval from 0.4 to 2.4. Zero marks no change, two minutes breaks even.">
        <text x="14" y="19" textAnchor="start">0 · no change</text>
        <text x="229" y="19">2 · break-even</text>
        <path d="M19 26 V64 M229 26 V64" stroke={ink} strokeDasharray="4 3" />
        <path d="M19 46 H285" stroke={ink} opacity=".3" />
        <path d="M61 36 V56 M61 46 H271 M271 36 V56" fill="none" stroke={accent} strokeWidth="3" />
        <circle cx="166" cy="46" r="6" fill={accent} />
        <text x="61" y="79">0.4</text>
        <text x="166" y="79" fontWeight="bold">1.4 min</text>
        <text x="271" y="79">2.4</text>
      </Figure>;
    case 'alerts':
      return <Figure label="Among 90 flags there were 72 errors and 18 with no error. Unflagged orders were not reviewed.">
        <text x="166" y="19">error</text>
        <text x="248" y="19">no error</text>
        <path d="M9 27 H291 M9 58 H291 M127 6 V88 M207 6 V88" stroke={ink} opacity=".25" />
        <text x="12" y="48" textAnchor="start">flagged · 90</text>
        <text x="12" y="80" textAnchor="start">unflagged</text>
        {[72, 18].map((n, i) => <g key={n} transform={`translate(${166 + i * 82} 0)`}>
          <text y="48" fontWeight="bold" fill={accent}>{n}</text>
          <text y="80">?</text>
        </g>)}
      </Figure>;
    case 'tests':
      return <Figure label="120 paired responses. No to yes, 18. Yes to no, 6. Unchanged, 96.">
        <text x="12" y="17" textAnchor="start">120 people</text>
        <text x="12" y="45" textAnchor="start">before</text>
        <text x="12" y="79" textAnchor="start">after</text>
        {[[18, 'no', 'yes'], [6, 'yes', 'no'], [96, 'either', 'same']].map(([n, from, to], i) =>
          <g key={n} transform={`translate(${126 + i * 65} 0)`}>
            <text y="17" fontWeight="bold" fill={accent}>{n}</text>
            <text y="45">{from}</text>
            <path d="M0 49 V62 M-4 58 L0 62 L4 58" stroke={ink} fill="none" />
            <text y="79">{to}</text>
          </g>)}
      </Figure>;
    case 'risk':
      return <Figure height={106} label="30-day risk from control to pilot. A, 12% to 6%. B, 4% to 2%.">
        <text x="48" y="21">30-day risk</text>
        <text x="129" y="21">control</text>
        <text x="253" y="21">pilot</text>
        <path d="M12 33 H288" stroke={ink} opacity=".22" />
        {[[12, 6], [4, 2]].map(([from, to], i) =>
          <g key={i} transform={`translate(0 ${52 + i * 31})`}>
            <text x="48" y="5" fontWeight="bold">{i ? 'B' : 'A'}</text>
            <text x="129" y="5">{from}%</text>
            <path d="M168 0 H214 m-6 -5 6 5 -6 5" strokeWidth="2" fill="none" stroke={accent} />
            <text x="253" y="5">{to}%</text>
          </g>)}
      </Figure>;
    case 'studies':
      return <Figure height={108} label="All discharges in 2024, split by consult documentation. Check each group for a 30-day return.">
        <text x="51" y="48">all 2024</text>
        <text x="51" y="66">discharges</text>
        <path d="M95 54 H104 V26 H115 M104 54 V82 H115 M204 26 H227 M204 82 H227" stroke={ink} fill="none" />
        <text x="159" y="59">consult?</text>
        {[26, 82].map((y, i) => <g key={y} transform={`translate(0 ${y})`}>
          <rect x="115" y="-16" width="89" height="32" rx="6" fill={accent} opacity=".16" />
          <text x="159" y="5">{i ? 'no record' : 'on record'}</text>
          <path d="M222 -4 L227 0 L222 4" fill="none" stroke={ink} />
          <text x="262" y="-4">30-day</text>
          <text x="262" y="16">return?</text>
        </g>)}
      </Figure>;
    case 'waits':
      return <Figure label="Seven illustrative waits per month, in minutes. Before 5, 8, 10, 12, 15, 18, 20. After 5, 8, 10, 12, 16, 25, 35.">
        <text x="10" y="17" textAnchor="start">7 waits (min)</text>
        <text x="144" y="17">12</text>
        <text x="282" y="17">35</text>
        <path d="M144 22 V87 M282 22 V87" stroke={ink} strokeDasharray="3 3" opacity=".5" />
        {[[5, 8, 10, 12, 15, 18, 20], [5, 8, 10, 12, 16, 25, 35]].map((row, i) =>
          <g key={i} transform={`translate(0 ${40 + i * 32})`}>
            <text x="10" y="5" textAnchor="start">{i ? 'after' : 'before'}</text>
            <path d="M72 0 H288" stroke={ink} opacity=".2" />
            {row.map(n => <circle key={n} cx={72 + n * 6} r="4" fill={accent} />)}
          </g>)}
      </Figure>;
    default:
      return <>
        <FieldClues topic={topic} />
        <SystemsClues topic={topic} />
        <AiClues topic={topic} />
        <IndustryClues topic={topic} />
        <QualityClues topic={topic} />
        <CodeClues topic={topic} />
        <InteropClues topic={topic} />
      </>;
  }
}
