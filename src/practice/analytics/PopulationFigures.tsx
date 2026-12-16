import type { ReactNode } from 'react';

const ink = 'currentColor';
const accent = 'var(--accent-jargon-hi)';

function Figure({ label, children, height = 104 }: { label: string; children: ReactNode; height?: number }) {
  return <svg className="mx-auto mb-3 block w-full max-w-sm rounded-xl bg-bg-base tabular-nums"
    viewBox={`0 0 300 ${height}`} role="img" aria-label={label} fill={ink} textAnchor="middle" fontSize={15}>
    {children}
  </svg>;
}

// Paired bars use a common scale. The separate right column keeps the event
// counts, cost or sample findings distinct from the quantity being graphed.
function Pair({ title, result, rows }: {
  title: string; result: string; rows: [string, number, string][];
}) {
  const max = Math.max(...rows.map(row => row[1]));
  return <Figure label={rows.map(([name, n, value]) => `${name}, ${title} ${n}, ${result} ${value}`).join('. ')}>
    <text x={148} y={19}>{title}</text>
    <text x={256} y={19}>{result}</text>
    {rows.map(([name, n, value], i) => <g key={name} transform={`translate(0 ${43 + 36 * i})`}>
      <text x={9} y={5} textAnchor="start">{name}</text>
      <rect x={83} y={-8} width={93 * n / max} height={16} rx={3} fill={accent} />
      <text x={210} y={5} textAnchor="end">{n}</text>
      <path d="M220 -13 V13" stroke={ink} opacity=".28" />
      <text x={256} y={5} fontWeight={600}>{value}</text>
    </g>)}
  </Figure>;
}

function FollowUp({ days }: { days?: boolean }) {
  return <Figure label={days ? 'Last month, seven days elapsed. New discharges, one to three days elapsed.'
    : 'A has an NNT of 18 at 12 months. B has an NNT of 25 at one month.'}>
    <text x={150} y={19}>{days ? 'days since discharge' : 'months of follow-up'}</text>
    {(days ? ['prior', 'new'] : ['A', 'B']).map((name, i) =>
      <g key={name} transform={`translate(0 ${44 + i * 35})`}>
        <text x={10} y={5} textAnchor="start">{name}</text>
        {Array.from({ length: days ? 7 : 12 }, (_, j) =>
          <rect key={j} x={57 + (days ? 22 : 13) * j} y={-9} width={days ? 18 : 10} height={18} rx={2}
            fill={!i || !j ? accent : 'none'} stroke={!i || !j || (days && j < 3) ? accent : ink}
            opacity={!i || !j || (days && j < 3) ? 1 : .23} />)}
        <text x={255} y={5}>{days ? (i ? '1–3 days' : '7 days') : (i ? 'NNT 25' : 'NNT 18')}</text>
      </g>)}
  </Figure>;
}

export function PopulationFigures({ topic, index }: { topic: string; index: number }) {
  switch (topic + index) {
    case 'studies2':
      return <Figure label="80 people at noon. 12 with an injury, including 4 present on admission.">
        {Array.from({ length: 80 }, (_, j) => <circle key={j} r={4.4} cx={14 + j % 10 * 11} cy={13 + Math.floor(j / 10) * 11}
          fill={j < 4 ? 'none' : j < 12 ? accent : ink} stroke={j < 12 ? accent : 'none'}
          strokeWidth={2} opacity={j < 12 ? 1 : .21} />)}
        <text x={206} y={23} fontWeight={600}>80 at noon</text>
        <text x={206} y={46}>12 with an injury</text>
        <text x={206} y={69} fill={accent}>4 rings · present</text>
        <text x={206} y={88} fill={accent}>on admission</text>
      </Figure>;
    case 'studies5':
      return <Figure label="Delay falls two minutes per month before launch. At launch the delay is eight minutes below projection. It then falls one minute per month." height={121}>
        <text x={9} y={18} textAnchor="start">−2 min/month</text>
        <text x={148} y={18}>launch</text>
        <path d="M148 25 V113 M148 54 L280 78" stroke={ink} strokeDasharray="4 4" opacity=".6" />
        <path d="M16 30 L148 54 M148 86 L280 98" stroke={accent} strokeWidth={3} fill="none" />
        <path d="M148 54 V86 M142 80 L148 86 L154 80" stroke={ink} strokeWidth={2} fill="none" />
        <text x={138} y={75} textAnchor="end">−8 min</text>
        <text x={288} y={54} textAnchor="end">projection</text>
        <text x={288} y={116} textAnchor="end">−1 min/month</text>
      </Figure>;
    case 'risk3':
      return <Pair title="visits" result="delays" rows={[['new', 600, '24'], ['usual', 300, '18']]} />;
    case 'risk4':
      return <Figure label="Usual risk 8% over 90 days. One fewer miss per 40 people offered rides.">
        <text x={150} y={20}>90 days · usual risk 8%</text>
        {Array.from({ length: 40 }, (_, i) => <circle key={i} r={5} cx={17 + i % 20 * 14} cy={42 + 17 * Math.floor(i / 20)}
          fill={i ? ink : accent} opacity={i ? .23 : 1} />)}
        <text x={150} y={89}>1 fewer miss per 40 offers</text>
      </Figure>;
    case 'risk5':
      return <FollowUp />;
    case 'risk6':
      return <Figure label="Absolute reduction in percentage points, estimate 2, 95% interval from minus 1 to plus 5.">
        <text x={150} y={20}>absolute reduction · 95% interval</text>
        <path d="M70 27 V68" stroke={ink} strokeDasharray="4 3" />
        <path d="M30 38 V58 M30 48 H270 M270 38 V58" fill="none" stroke={accent} strokeWidth={3} />
        <circle cx={150} cy={48} r={6} fill={accent} />
        {[-1, 0, 2, 5].map(n => <text x={70 + 40 * n} y={85} key={n}>{n > 0 ? '+' : ''}{n}</text>)}
      </Figure>;
    case 'risk7':
      return <Pair title="cost ($) each" result="NNT" rows={[['A', 60, '10'], ['B', 30, '15']]} />;
    case 'alerts2':
      return <Pair title="bills" result="flagged" rows={[['correct', 160, '16'], ['error', 40, '30']]} />;
    case 'alerts5':
      return <Figure label="Additional flags after lowering the cutoff, three errors and seventeen clean records." height={89}>
        <text x={150} y={19}>new flags only</text>
        {Array.from({ length: 20 }, (_, i) =>
          <rect key={i} x={11 + 14 * i} y={32} rx={2} width={10} height={19} fill={i < 3 ? accent : 'none'}
            stroke={i < 3 ? accent : ink} />)}
        <text x={10} y={75} textAnchor="start" fill={accent}>3 errors</text>
        <text x={178} y={75}>17 clean</text>
      </Figure>;
    case 'alerts6':
      return <Pair title="reviewed (%)" result="errors" rows={[['flagged', 100, '45'], ['no flag', 10, '5']]} />;
    case 'alerts7':
      return <Figure label="Daily limit 50. 30 flags at 90% PPV, 45 at 80%, 50 at 70%, 60 at 80%." height={134}>
        <text x={10} y={18} textAnchor="start">flags</text>
        <text x={190} y={18}>limit 50</text>
        <text x={266} y={18}>PPV</text>
        <path d="M190 23 V128" stroke={ink} strokeDasharray="3 3" />
        {[[30, 90], [45, 80], [50, 70], [60, 80]].map(([n, pct], i) =>
          <g key={n} transform={`translate(0 ${38 + i * 27})`}>
            <text x={25} y={5}>{n}</text>
            <path d={`M40 0 h${n * 3}`} stroke={accent} strokeWidth={3} />
            <circle cx={40 + n * 3} r={5} fill={accent} />
            <text x={266} y={5}>{pct}%</text>
          </g>)}
      </Figure>;
    case 'mix3':
      return <Figure label="Same-day access. Scheduled 50%, combined 62%, walk-in 90%.">
        <text x={150} y={18}>same-day access</text>
        <path d="M44 49 H256" stroke={ink} opacity=".6" strokeWidth={2} />
        {[50, 62, 90].map((n, i) => <g key={n} transform={`translate(${44 + (n - 50) * 5.3} 0)`}>
          <circle cy={49} r={6} fill={i === 1 ? accent : ink} />
          <text y={38}>{n}%</text>
          <text y={i === 1 ? 91 : 72}>{['scheduled', 'combined', 'walk-in'][i]}</text>
        </g>)}
      </Figure>;
    case 'mix4':
      return <Pair title="referrals" result="done" rows={[['small', 10, '9'], ['large', 100, '50']]} />;
    case 'mix6':
      return <Figure label="Completion change, percentage points. Days plus 8 and nights minus 4. The day share is unknown.">
        <text x={150} y={19}>completion change · points</text>
        <path d="M150 26 V95" stroke={ink} strokeDasharray="4 3" />
        {[8, -4].map((n, i) => <g key={n} transform={`translate(0 ${44 + i * 34})`}>
          <text x={10} y={5} textAnchor="start">{i ? 'night' : 'day'}</text>
          <rect x={150 + Math.min(0, n * 13)} y={-8} rx={2} height={16} width={Math.abs(n) * 13} fill={accent} />
          <text x={150 + n * 13 + (i ? -18 : 18)} y={5}>{i ? '−4' : '+8'}</text>
        </g>)}
      </Figure>;
    case 'mix7':
      return <Pair title="patient-days" result="falls" rows={[['ward 1', 200, '2'], ['ward 2', 800, '3']]} />;
    case 'reach2':
      return <Figure label="Of 100 eligible, the in-person group of 46 and video group of 31 overlap by 12.">
        <text x={150} y={19}>100 eligible</text>
        {[110, 190].map(x => <ellipse key={x} cx={x} cy={62} rx={68} ry={34}
          stroke={accent} fill={accent} fillOpacity=".10" />)}
        <text x={85} y={58}>in person</text><text x={85} y={77}>46 total</text>
        <text x={215} y={58}>video</text><text x={215} y={77}>31 total</text>
        <text x={150} y={58}>both</text><text x={150} y={77} fontWeight={700}>12</text>
      </Figure>;
    case 'reach3':
      return <Figure label="100 discharges. 63 completed follow-up, 17 did not and 20 are unconfirmed." height={90}>
        <text x={150} y={19}>100 eligible discharges</text>
        <rect x={15} y={30} width={170.1} height={22} rx={2} fill={accent} />
        <rect x={185.1} y={30} width={45.9} height={22} fill={ink} opacity=".4" />
        <rect x={231} y={30} width={54} height={22} fill="none" stroke={ink} strokeDasharray="4 2" />
        <text x={100} y={76}>63 seen</text><text x={207} y={76}>17 no</text><text x={258} y={76}>20 ?</text>
      </Figure>;
    case 'reach4':
      return <FollowUp days />;
    case 'reach6':
      return <Pair title="people" result="rural" rows={[['eligible', 400, '30%'], ['reached', 200, '15%']]} />;
    case 'reach7':
      return <Figure label="200 eligible. Contact 80%, book 75% of those contacted. Goal is 54% of all eligible people.">
        {['eligible', 'contact', 'book', 'attend'].map((name, i) => <g key={name} transform={`translate(${39 + i * 74} 0)`}>
          <text y={20}>{name}</text>
          <rect x={-25} y={31} width={50} height={30} fill={accent} opacity=".17" rx={5} />
          <text y={51} fontWeight={600}>{['200', '80%', '75%', '?'][i]}</text>
          {i < 3 && <path d="M28 46 H45 M40 41 L45 46 L40 51" fill="none" stroke={ink} />}
        </g>)}
        <text x={150} y={88}>goal · 54% of everyone eligible</text>
      </Figure>;
    default: return null;
  }
}
