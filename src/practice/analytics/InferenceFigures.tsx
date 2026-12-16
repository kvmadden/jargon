import type { ReactNode } from 'react';

const ink = 'currentColor';
const accent = 'var(--accent-jargon-hi)';

function Panel({ label, children, height = 110 }: { label: string; children: ReactNode; height?: number }) {
  return <svg className="mx-auto mb-3 block w-full max-w-sm rounded-xl bg-bg-base tabular-nums"
    viewBox={`0 0 300 ${height}`} role="img" aria-label={label} fill={ink} fontSize={15} textAnchor="middle">
    {children}
  </svg>;
}

function Interval({ left, right, y, center }: { left: number; right: number; y: number; center?: number }) {
  return <g transform={`translate(0 ${y})`}>
    <path d={`M${left} -7v14m0 -7H${right}m0 -7v14`} fill="none" stroke={accent} strokeWidth={3} />
    {center !== undefined && <circle cx={center} r={6} fill={accent} />}
  </g>;
}

// Place ratios on a log scale including the equal-risk reference in each plot.
function Ratio({ contact }: { contact: boolean }) {
  const [lo, mid, hi] = contact ? [1.04, 1.12, 1.21] : [.8, 1.25, 2];
  const title = contact ? 'contact · text + phone ÷ phone' : 'failed transfer · old ÷ new';
  const min = Math.min(lo, 1);
  const x = (v: number) => 30 + 240 * Math.log(v / min) / Math.log(hi / min);
  return <Panel label={`${title}. risk ratio ${mid}. 95% interval ${lo} to ${hi}.`}>
    <text x={150} y={19}>{title}</text>
    <path d={`M${x(1)} 29V79`} stroke={ink} strokeDasharray="4 3" />
    <text x={x(1)} y={98}>1</text>
    <Interval left={x(lo)} right={x(hi)} y={65} center={x(mid)} />
    {[lo, mid, hi].map(v => <text key={v} x={x(v)} y={45} fontWeight={v === mid ? 700 : 400}>{v.toFixed(2)}</text>)}
  </Panel>;
}

function Ratings({ counts }: { counts: [number, number, number, number] }) {
  const [both, a, b, neither] = counts;
  return <Panel label={`Both flag ${both}. Only A flags ${a}. Only B flags ${b}. Both clear ${neither}.`}>
    {['B flags', 'B clears'].map((s, i) => <text key={s} x={133 + 104 * i} y={20}>{s}</text>)}
    {['A flags', 'A clears'].map((s, i) => <text key={s} x={9} y={49 + 40 * i} textAnchor="start">{s}</text>)}
    {counts.map((n, i) => <g key={i} transform={`translate(${133 + 104 * (i % 2)} ${44 + 40 * Math.floor(i / 2)})`}>
      <rect x={-48} y={-17} width={96} height={34} rx={5} fill={i === 0 || i === 3 ? accent : ink} opacity={i === 0 || i === 3 ? .2 : .07} />
      <text y={5} fontWeight={600}>{n}</text>
    </g>)}
  </Panel>;
}

function PairRows({ label, rows, total }: { label: string; rows: [string, number, string][]; total: number }) {
  const step = 151 / total;
  return <Panel label={label + '. ' + rows.map(([name, , value]) => name + ' ' + value).join('. ')}>
    <text x={150} y={19}>{label}</text>
    {rows.map(([name, n, value], i) => <g key={name} transform={`translate(0 ${46 + 35 * i})`}>
      <text x={10} y={5} textAnchor="start">{name}</text>
      {Array.from({ length: total }, (_, j) => <rect key={j} x={86 + j * step} y={-8} width={step - 4} height={16}
        rx={2} fill={j < n ? accent : 'none'} stroke={j < n ? accent : ink} opacity={j < n ? 1 : .5} />)}
      <text x={290} y={5} textAnchor="end" fontWeight={600}>{value}</text>
    </g>)}
  </Panel>;
}

function MeanInterval({ index }: { index: number }) {
  const [low, mid, high] = index === 3 ? ['16.08', 'mean', '23.92']
    : index === 4 ? ['−2 min', 'mean', '+2 min'] : ['42', 'mean', '46'];
  const title = index === 4 ? 'maximum margin · 95% interval' : '95% interval for the mean · min';
  return <Panel label={title + '. ' + low + ' to ' + high} height={96}>
    <text x={150} y={20}>{title}</text>
    <Interval left={36} right={264} y={48} center={index === 6 ? undefined : 150} />
    {[low, mid, high].map((s, i) => i === 1 && index === 6 ? null : <text key={s} x={36 + i * 114} y={79}>{s}</text>)}
  </Panel>;
}

export function InferenceFigures({ topic, index }: { topic: string; index: number }) {
  switch (topic + '/' + index) {
    case 'forest/2': return <Ratio contact={false} />;
    case 'forest/3': return <Ratio contact />;
    case 'forest/4':
      return <PairRows label="standard error · minutes" total={6} rows={[['study A', 2, '2'], ['study B', 6, '6']]} />;
    case 'forest/6': {
      const x = (v: number) => 112 + 166 * Math.log(v / .57) / Math.log(1.18 / .57);
      return <Panel height={135} label="Pooled risk ratio 0.82. 95% confidence interval 0.74 to 0.91 and prediction interval 0.57 to 1.18.">
        <text x={9} y={19} textAnchor="start">risk ratio · 0.82</text>
        <path d={`M${x(1)} 25V104`} stroke={ink} strokeDasharray="4 3" />
        <text x={x(1)} y={18}>1</text>
        <text x={9} y={51} textAnchor="start">95% CI</text>
        <Interval left={x(.74)} right={x(.91)} center={x(.82)} y={46} />
        {[.74, .91].map(v => <text x={x(v)} y={33} key={v}>{v}</text>)}
        <text x={9} y={96} textAnchor="start">prediction</text>
        <Interval left={x(.57)} right={x(1.18)} y={91} />
        {[.57, 1.18].map(v => <text x={x(v)} y={121} key={v}>{v}</text>)}
      </Panel>;
    }
    case 'forest/7':
      return <Panel label="Time difference for trial one, minus three minutes with 80% weight. Trial two, plus five minutes with 20% weight.">
        <text x={42} y={18}>weight</text>
        <text x={184} y={18}>new − usual · min</text>
        <path d="M166 26V101" stroke={ink} strokeDasharray="4 4" />
        {[-3, 5].map((v, i) => <g key={v} transform={`translate(0 ${45 + i * 38})`}>
          <text x={42} y={5}>{i ? '20%' : '80%'}</text>
          <path d="M77 0H288" stroke={ink} opacity=".25" />
          <rect x={166 + v * 18 - (i ? 5 : 10)} y={i ? -5 : -10} width={i ? 10 : 20} height={i ? 10 : 20} fill={accent} />
          <text x={i ? 278 : 84} y={5}>{i ? '+5' : '−3'}</text>
        </g>)}
      </Panel>;
    case 'agreement/3':
      return <PairRows label="charts marked incomplete" total={10} rows={[['A', 2, '20%'], ['B', 3, '30%']]} />;
    case 'agreement/4': return <Ratings counts={[0, 0, 0, 80]} />;
    case 'agreement/5': return <Ratings counts={[0, 10, 10, 80]} />;
    case 'agreement/7': return <Ratings counts={[8, 9, 1, 32]} />;
    case '95% CI/3':
    case '95% CI/4':
    case '95% CI/6': return <MeanInterval index={index} />;
    case '95% CI/7':
      return <Panel label="Equivalence band minus 3 to plus 3 percentage points. Estimate plus 0.5, 95% interval minus 4 to plus 5.">
        <text x={150} y={18}>equivalence band · points</text>
        <rect x={60} y={25} width={144} height={53} fill={accent} opacity=".16" />
        <path d="M60 25V78 M204 25V78" stroke={ink} strokeDasharray="3 3" />
        <text x={69} y={42} textAnchor="start">−3</text><text x={195} y={42} textAnchor="end">+3</text>
        <Interval left={36} right={252} y={62} center={144} />
        <text x={36} y={99}>−4</text><text x={144} y={99}>+0.5</text><text x={252} y={99}>+5</text>
      </Panel>;
    case 'tests/3':
      return <PairRows label="lost forms · 12 referrals per group" total={12} rows={[['group 1', 0, '0/12'], ['group 2', 3, '3/12']]} />;
    case 'tests/4':
      return <Panel label="24 technicians, each timed in both layouts. Each line connects the same person.">
        <text x={150} y={18}>24 technicians · both layouts</text>
        {['A', 'B'].map((s, i) => <text key={s} x={16} y={47 + i * 35}>{s}</text>)}
        {Array.from({ length: 24 }, (_, i) => <g key={i} transform={`translate(${36 + 11 * i} 42)`}>
          <path d="M0 0V35" stroke={ink} opacity=".45" />
          <circle r={4} fill={accent} /><circle cy={35} r={4} />
        </g>)}
      </Panel>;
    case 'tests/6':
      return <Panel label="Eight hospitals. Each hospital supplies 500 responses, shown in groups of 100.">
        <text x={150} y={20}>8 hospitals · 500 surveys each</text>
        {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${23 + i * 36} 30)`}>
          <rect x={-13} width={26} height={48} rx={5} fill={accent} opacity=".17" />
          {[0, 1, 2, 3, 4].map(j => <rect key={j} x={-8} y={5 + j * 8} width={16} height={5} rx={1} fill={accent} />)}
        </g>)}
        <text x={150} y={99}>each stripe = 100 responses</text>
      </Panel>;
    case 'waits/2':
      return <Panel label="Original waits 4, 6, 7, 9 and 34 minutes. The final wait is corrected to 14.">
        <text x={150} y={20}>waits · minutes</text>
        {[4, 6, 7, 9, 34].map((v, i) => <g key={v} transform={`translate(${30 + i * 60} 0)`}>
          <rect x={-20} y={30} width={40} height={30} rx={5} fill={ink} opacity=".09" />
          <text y={50}>{v}</text>
        </g>)}
        <path d="M270 62V75l-4 -5m4 5l4 -5" stroke={accent} fill="none" />
        <text x={235} y={96} textAnchor="end">corrected</text><text x={270} y={96} fill={accent} fontWeight={700}>14</text>
      </Panel>;
    case 'waits/3':
      return <Panel label="Waits in minutes. Minimum 2, first quartile 6, median 9, third quartile 17, maximum 54.">
        <text x={150} y={18}>waits · minimum to maximum</text>
        <path d="M20 56H40 M95 56H280 M20 49V63 M280 49V63" stroke={ink} fill="none" />
        <rect x={40} y={40} width={55} height={32} fill={accent} fillOpacity=".18" stroke={accent} />
        <path d="M55 40V72" stroke={ink} strokeWidth={2} />
        {[2, 6, 9, 17, 54].map(v => <text key={v} x={10 + 5 * v} y={v === 6 ? 34 : 94}>{v}</text>)}
      </Panel>;
    case 'waits/6':
      return <Panel label="Waits in minutes. Team A, 2, 2, 10, 10. Team B, 2, 6, 6, 10. Each dot is one wait." height={125}>
        <text x={150} y={17}>one dot per wait · minutes</text>
        {['A', 'B'].map((s, i) => <g key={s} transform={`translate(0 ${49 + i * 39})`}>
          <text x={13} y={1}>{s}</text>
          <path d="M32 0H281" stroke={ink} opacity=".3" />
          {(i ? [2, 6, 6, 10] : [2, 2, 10, 10]).map((v, j, row) =>
            <circle key={j} cx={28 + 23 * v} cy={v === row[j - 1] ? -13 : 0} r={5.5} fill={accent} />)}
        </g>)}
        {[2, 4, 6, 8, 10].map(v => <text key={v} x={28 + 23 * v} y={114}>{v}</text>)}
      </Panel>;
    case 'waits/7':
      return <Panel label="20 visits, overall mean 18 minutes. 12 known visits average 14. 8 visits missing from detail.">
        <text x={150} y={20}>20 visits · overall mean 18 min</text>
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={11 + i * 14} y={32} width={10} height={29} rx={2}
          stroke={i < 12 ? accent : ink} fill={i < 12 ? accent : 'none'} />)}
        <text x={93} y={86}>12 · mean 14</text><text x={233} y={86}>8 · mean ?</text>
      </Panel>;
    default: return null;
  }
}
