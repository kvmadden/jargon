import type { ReactNode } from 'react';

const ink = 'currentColor';
const accent = 'var(--accent-jargon-hi)';

function Figure({ label, children, height = 108 }: { label: string; children: ReactNode; height?: number }) {
  return <svg className="mx-auto mb-3 block w-full max-w-sm rounded-xl bg-bg-base tabular-nums"
    viewBox={`0 0 300 ${height}`} role="img" aria-label={label} fill={ink} textAnchor="middle" fontSize={15}>
    {children}
  </svg>;
}

// A shared count scale within each comparison. Preserve the unequal sample sizes.
function Counts({ title, rows, columns = 25 }: {
  title: string; rows: [string, number, number][]; columns?: number;
}) {
  const stride = 156 / columns;
  return <Figure label={title + '. ' + rows.map(([name, n, total]) => `${name}, ${n} of ${total}`).join('. ')}>
    <text x={150} y={18}>{title}</text>
    {rows.map(([name, n, total], i) => <g key={name} transform={`translate(0 ${42 + i * 40})`}>
      <text x={10} y={5} textAnchor="start">{name}</text>
      <text x={126} y={5} textAnchor="end" fontWeight={600}>{n}/{total}</text>
      {Array.from({ length: total }, (_, j) => <circle key={j} fill={j < n ? accent : ink} opacity={j < n ? 1 : .22}
        cx={138 + j % columns * stride} cy={stride * (Math.floor(j / columns) - (Math.ceil(total / columns) - 1) / 2)} r={stride * .38} />)}
    </g>)}
  </Figure>;
}

function Pathway({ second }: { second: boolean }) {
  const rows = second ? [['north', 100, 80, '60%'], ['south', 100, 50, '60%']]
    : [['month 1', 80, 40, 32], ['month 2', 80, 60, 42]];
  return <Figure label={second ? '100 eligible in each unit. North booked 80, south 50. Both saw 60% of booked patients.'
    : 'Month 1, 80 eligible, 40 booked and 32 seen. Month 2, 80 eligible, 60 booked and 42 seen.'}>
    {['eligible', 'booked', second ? '% seen¹' : 'seen'].map((word, i) =>
      <text key={word} x={104 + i * 77} y={18}>{word}</text>)}
    {rows.map(([name, ...fields], i) => <g key={name} transform={`translate(0 ${38 + i * 33})`}>
      <text x={7} y={5} textAnchor="start">{name}</text>
      {fields.map((value, j) => <g key={j} transform={`translate(${104 + j * 77} 0)`}>
        <rect x={-27} y={-13} width={54} height={26} rx={5} fill={accent} opacity={.15} />
        <text y={5} fontWeight={600}>{value}</text>
        {j < 2 && <path d="M31 0 H45 M40 -5 L45 0 L40 5" stroke={ink} fill="none" />}
      </g>)}
    </g>)}
    <text x={150} y={101} fontSize={14}>{second ? '¹ among booked patients' : 'people per month'}</text>
  </Figure>;
}

export function ComparisonFigures({ topic, second }: { topic: string; second: boolean }) {
  if (topic === 'reach') return <Pathway second={second} />;
  if (!second) {
    switch (topic) {
      case 'forest':
        return <Counts title="usual delays · risk ratio 0.80 at both" rows={[['A', 15, 100], ['B', 5, 100]]} />;
      case 'agreement':
        return <Counts title="agreement · per 100 records" rows={[['seen', 88, 100], ['chance', 70, 100]]} />;
      case 'signals':
        return <Figure label="30 days grouped by result. 28 missed the goal and 2 met it.">
          <text x={150} y={19}>30 days grouped by result</text>
          {Array.from({ length: 30 }, (_, i) => <g key={i} transform={`translate(${17 + i % 15 * 19} ${39 + Math.floor(i / 15) * 21})`}>
            <circle r={7} fill={i < 28 ? accent : 'none'} stroke={i < 28 ? accent : ink} />
            {i >= 28 && <path d="M-4 0 L-1 3 L4 -3" stroke={ink} strokeWidth={1.6} fill="none" />}
          </g>)}
          <text x={10} y={92} textAnchor="start" fill={accent}>28 missed</text>
          <text x={290} y={92} textAnchor="end">2 met</text>
        </Figure>;
      default: return null;
    }
  }
  switch (topic) {
    case 'risk':
      return <Counts title="avoidable returns · 30 days" rows={[['new', 12, 200], ['usual', 8, 200]]} columns={40} />;
    case 'limits':
      return <Counts title="late reports · baseline audits" rows={[['first', 4, 50], ['second', 6, 150]]} />;
    case 'charter':
      return <Figure label="9 coach hours. Urban A, 7 hours for 90 visits. Urban B, 4 for 65. Rural C, 5 for 35. Rural D, 2 for 8." height={143}>
        <text x={155} y={18}>9 coach hours</text>
        <text x={266} y={18}>visits</text>
        {[[7, 90], [4, 65], [5, 35], [2, 8]].map(([hours, visits], i) => <g key={i} transform={`translate(0 ${39 + 28 * i})`}>
          <text x={10} y={5} textAnchor="start">{i < 2 ? 'urban' : 'rural'} {'ABCD'[i]}</text>
          {Array.from({ length: 9 }, (_, j) => <rect key={j} x={83 + j * 14} y={-7} rx={2} width={11} height={14}
            fill={j < hours ? accent : ink} opacity={j < hours ? 1 : .15} />)}
          <text x={220} y={5}>{hours}h</text>
          <text x={266} y={5} fontWeight={600}>{visits}</text>
        </g>)}
      </Figure>;
    case 'timeliness':
      return <Figure label="50 results. 30 on time, 4 late, 6 overdue and 10 due tomorrow." height={120}>
        {[30, 4, 6, 10].map((n, i) => <g key={n} transform={`translate(0 ${19 + i * 27})`}>
          <text x={9} y={5} textAnchor="start">{['on time', 'late', 'overdue', 'due tomorrow'][i]}</text>
          {Array.from({ length: n }, (_, j) => <rect key={j} x={114 + j * 4.8} y={-7} width="3.4" height="14" rx="1" fill={accent} />)}
          <text x={288} y={5} textAnchor="end" fontWeight={600}>{n}</text>
        </g>)}
      </Figure>;
    case 'mix':
      return <Figure label="Routine referrals are 90% timely, complex 60%. Routine share went from 40% to 70%.">
        <text x={150} y={18}>on time · routine 90% · complex 60%</text>
        {[40, 70].map((share, i) => <g key={share} transform={`translate(0 ${44 + i * 29})`}>
          <text x={9} y={5} textAnchor="start">{i ? 'today' : 'original'}</text>
          {Array.from({ length: 10 }, (_, j) => <rect key={j} x={76 + j * 16} y={-8} width={12} height={16} rx={3}
            stroke={j < share / 10 ? accent : ink} fill={j < share / 10 ? accent : 'none'} />)}
          <text x={285} y={5} textAnchor="end">{share}%</text>
        </g>)}
        <text x={150} y={101} fontSize={14}>filled blocks · routine share of volume</text>
      </Figure>;
    case 'studies':
      return <Figure label="50 people who fell and 100 who did not. 20 people in each group had changed rooms.">
        <text x={90} y={19}>selected patients</text>
        <text x={230} y={19}>prior move</text>
        {[50, 100].map((n, i) => <g key={n} transform={`translate(0 ${44 + 37 * i})`}>
          <text x={12} y={5} textAnchor="start">{i ? 'no fall' : 'fall'}</text>
          <text x={103} y={5} fontWeight={600}>{n}</text>
          <path d="M128 0 H188 M181 -5 L188 0 L181 5" stroke={ink} fill="none" />
          <rect x={200} y={-14} width={60} height={28} rx={6} fill={accent} opacity=".16" />
          <text x={230} y={5} fontWeight={600}>20</text>
        </g>)}
      </Figure>;
    case 'orders':
      return <Figure label="120 forms audited. 9 forms with omissions. 14 omissions overall.">
        {[120, 9, 14].map((n, i) => <g key={n} transform={`translate(${50 + i * 100} 0)`}>
          {i > 0 && <path d="M-50 12 V96" stroke={ink} opacity=".3" />}
          <text y={41} fontSize={24} fontWeight={700} fill={accent}>{n}</text>
          <text y={65}>{['forms', 'forms with', 'total'][i]}</text>
          <text y={84}>{['audited', 'omissions', 'omissions'][i]}</text>
        </g>)}
      </Figure>;
    case 'alerts':
      return <Figure label="1,000 screened. 20 have the condition, of whom 90% screen positive. 95% of the others screen negative.">
        <text x={44} y={48} fontWeight={600}>1,000</text>
        <text x={44} y={67}>screened</text>
        <path d="M82 54 H94 V27 H110 M94 54 V81 H110" stroke={ink} fill="none" />
        {[27, 81].map((y, i) => <g key={y} transform={`translate(0 ${y})`}>
          <rect x={110} y={-16} width={74} height={32} rx={6} fill={accent} opacity=".15" />
          <text x={147} y={5}>{i ? 'others' : '20 cases'}</text>
          <text x={241} y={-1} fontWeight={600}>{i ? '95%' : '90%'}</text>
          <text x={241} y={17}>{i ? 'negative' : 'positive'}</text>
        </g>)}
      </Figure>;
    default: return null;
  }
}
