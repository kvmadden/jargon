import type { ReactNode } from 'react';

const ink = 'var(--accent-jargon-hi)';

function panel(label: string, plot: ReactNode) {
  return <svg viewBox="0 0 300 88" role="img" aria-label={label}
    className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base"
    fill="currentColor" fontSize={14} textAnchor="middle" style={{ fontVariantNumeric: 'tabular-nums' }}>
    {plot}
  </svg>;
}

function dot(x: number, y: number, r = 4) {
  return <circle cx={x} cy={y} r={r} fill={ink} />;
}

function bars(labels: string[], values: number[], units: string[], scale: number) {
  return labels.map((label, i) => <g key={label} transform={`translate(0 ${18 + i * 26})`}>
    <text textAnchor="start" x={10} y={5}>{label}</text>
    <path d="M110 0H235" opacity=".1" stroke="currentColor" strokeWidth={10} />
    <path d={`M110 0h${values[i] * scale}`} stroke={ink} strokeWidth={10} />
    <text textAnchor="end" x={292} y={5}>{units[i]}</text>
  </g>);
}

export function FieldClues({ topic }: { topic: string }) {
  switch (topic) {
    case 'coverage':
      return panel('first fill on day 21 through day 120 inclusive, 74 days covered', <>
        <path d="M36 46H264" stroke={ink} strokeWidth={3} />
        <path d="M36 35V56M264 35V56" stroke="currentColor" strokeWidth={2} />
        {dot(36, 46)}{dot(264, 46)}
        <text x={150} y={26} fontWeight={600}>74 covered days</text>
        <text x={36} y={75}>day 21</text><text x={264} y={75}>day 120</text>
      </>);
    case 'stars':
      return panel('eligible members at 79%, 80%, 81% and 100%. threshold 80%', <>
        <text x={150} y={17}>individual threshold · 80%</text>
        {[79, 80, 81, 100].map((v, i) => <g key={v} transform={`translate(${42 + 72 * i} 0)`}>
          <circle cy={45} r={17} fill="none" stroke="currentColor" opacity=".14" strokeWidth={6} />
          <circle cy={45} r={17} fill="none" stroke={ink} pathLength="100" strokeDasharray={`${v} 100`}
            strokeWidth={6} transform="rotate(-90 0 45)" />
          <text y={82}>{v}%</text>
        </g>)}
      </>);
    case 'launch':
      return panel('approval and ordering work. stock remains unopened two days after delivery', <>
        <path d="M24 19H54Q65 19 76 32L86 43M24 66H54Q65 66 76 54L86 43H267"
          fill="none" stroke="currentColor" opacity=".45" strokeWidth={2} />
        {dot(24, 19)}{dot(24, 66)}{dot(122, 43)}
        <text x={66} y={15}>approval</text><text x={66} y={83}>order</text>
        <text x={126} y={68}>delivery</text>
        <text x={192} y={33}>2 days</text>
        <g fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <path d="M248 32L265 24L282 32V51L265 60L248 51ZM248 32L265 40L282 32M265 40V60M256 28L274 36V44" />
        </g>
        <text x={257} y={80}>unopened</text>
      </>);
    case 'support':
      return panel('100 eligible people, 72 live conversations including 12 repeats',
        bars(['qualified', 'live contacts', 'repeats'], [100, 72, 12], ['100', '72', '12'], 1.25));
    case 'economics':
      return panel('setup $360, each of 60 people costs $4. 15 extra pickups worth $50 each', <>
        <path d="M100 11V77M200 11V77" stroke="currentColor" opacity=".2" />
        <g fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round">
          <path d="M38 26H62M38 20H62M38 14H62" />
          <circle cx={150} cy={15} r={5} /><path d="M140 29Q150 12 160 29M135 16Q127 16 127 26M165 16Q173 16 173 26" />
          <path d="M239 16H261L263 30H237ZM245 17V14A5 5 0 0 1 255 14V17" />
        </g>
        <text x={50} y={51}>setup</text><text x={150} y={51}>60 people</text><text x={250} y={51}>+15 pickups</text>
        <text x={50} y={74}>$360</text><text x={150} y={74}>$4 each</text><text x={250} y={74}>$50 each</text>
      </>);
    case 'mc-pdc':
      return panel('two distinct fill dates. at least 91 days from first fill through day 180 inclusive', <>
        <path d="M34 28V38H263V28" fill="none" stroke={ink} strokeWidth={2} />
        <text x={150} y={22}>at least 91 days</text>
        <text x={34} y={58}>first fill</text><text x={263} y={58}>day 180</text>
        {dot(66, 75, 3)}{dot(77, 75, 3)}<text x={163} y={80}>2 distinct fill dates</text>
      </>);
    case 'ai-review':
      return panel('assistant marks all 2,000 complete. independent review finds 20 incomplete', <>
        <g textAnchor="start">
          <text x={14} y={21}>assistant · complete</text>
          <text x={14} y={62}>review · incomplete</text>
        </g>
        <g textAnchor="end">
          <text x={286} y={21}>2,000</text><text x={286} y={62}>20</text>
        </g>
        <path d="M14 32H286M14 73H286" stroke="currentColor" opacity=".12" strokeWidth={10} />
        <path d="M14 32H286M14 73h2.72" stroke={ink} strokeWidth={10} />
      </>);
    case 'ops-capacity':
      return panel('14 and 16 free minutes for the two callers. each call lasts 6 uninterrupted minutes',
        bars(['caller one', 'caller two', 'one call'], [14, 16, 6], ['14 min', '16 min', '6 min'], 125 / 16));
    case 'customer-pbr':
      return panel('200 orders, 172 paid, 150 ready, 123 picked up', <>
        <path d="M38 27L112 31.48L186 35L260 39.32V59H38Z" fill={ink} opacity=".12" />
        <path d="M38 27L112 31.48L186 35L260 39.32" stroke={ink} strokeWidth={2} fill="none" />
        {['orders', 'paid', 'ready', 'pickup'].map((t, i) => {
          const y = [27, 31.48, 35, 39.32][i];
          return <g key={t} transform={`translate(${38 + i * 74} 0)`}>
            {dot(0, y)}<text y={y - 9}>{[200, 172, 150, 123][i]}</text><text y={79}>{t}</text>
          </g>;
        })}
      </>);
    case 'customer-time-to-fill':
      return panel('filled on days 1, 2, 8 and 20. six open at day 21', <>
        <text x={184} y={17}>days to fill</text>
        <path d="M16 44H277" stroke="currentColor" strokeWidth={2} opacity=".45" />
        <path d="M277 28V60" stroke="currentColor" strokeDasharray="3 3" />
        {[1, 2, 8, 20].map(d => <g key={d} transform={`translate(${25 + 12 * d} 0)`}>
          {dot(0, 44)}<text y={d === 2 ? 66 : 32}>{d}</text>
        </g>)}
        <text x={286} y={79} textAnchor="end">6 open on day 21</text>
      </>);
    case 'customer-outreach':
      return panel('pilot attendance 30% to 42%, comparison 35% to 44%', <>
        <text x={151} y={17}>before</text><text x={238} y={17}>after</text>
        <path d="M150 74L239 38" fill="none" stroke={ink} strokeWidth={3} />
        <path d="M150 59L239 32" fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" />
        <path d="M150 59L136 50H131M239 38L253 50H261" fill="none" stroke="currentColor" opacity=".55" />
        <text textAnchor="start" x={8} y={54}>comparison</text><text x={113} y={54}>35%</text>
        <text textAnchor="start" x={8} y={80} fill={ink}>pilot</text><text x={113} y={80}>30%</text>
        <text x={278} y={36}>44%</text><text x={278} y={57} fill={ink}>42%</text>
        <circle cx={150} cy={59} r={3} /><circle cx={239} cy={32} r={3} />
        {dot(150, 74, 3)}{dot(239, 38, 3)}
      </>);
    case 'customer-review':
      return panel('same sentence. cleared for the portal, requested for email', <>
        <path d="M107 44C130 44 124 22 153 22M107 44C130 44 124 66 153 66" fill="none"
          stroke="currentColor" strokeWidth={2} opacity=".45" />
        <path d="M31 23H79M31 30H79M31 37H63M153 14H177V29H153ZM161 34H169M165 29V34M153 58H177V74H153ZM153 58L165 67L177 58"
          stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" />
        <text x={56} y={59}>same wording</text>
        <text x={234} y={18}>portal</text><text x={234} y={35}>cleared</text>
        <text x={234} y={61}>email</text><text x={234} y={78}>requested</text>
      </>);
    default: return null;
  }
}
