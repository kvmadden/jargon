import type { ReactNode } from 'react';

const hi = 'var(--accent-jargon-hi)';
const ink = 'currentColor';

function clue(label: string, marks: ReactNode) {
  return <svg role="img" aria-label={label} viewBox="0 0 300 86" fontSize="14" fill={ink}
    textAnchor="middle" className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base">
    {marks}
  </svg>;
}

function bar(x: number, y: number, total: number, part: number) {
  return <g>
    <rect x={x} y={y} width={total} height="10" rx="2" opacity=".19" />
    <rect x={x} y={y} width={part} height="10" rx="2" fill={hi} />
  </g>;
}

export function QualityClues({ topic }: { topic: string }) {
  switch (topic) {
    case 'methods-capability':
      return clue('seal specifications from 8 to 14 mm, sigma 0.8 mm', <>
        <text x="150" y="20">seal specification</text>
        <path d="M34 29v19m232-19v19M34 39h232" stroke={hi} strokeWidth="3" />
        <text x="34" y="68">8 mm</text><text x="266" y="68">14 mm</text>
        <text x="150" y="68">σ = 0.8 mm</text>
      </>);
    case 'methods-ratios':
      return clue('unfilled referrals by site, 24 of 80 and 30 of 150', <>
        <text x="13" y="19" textAnchor="start">unfilled referrals · one month</text>
        {[80, 150].map((n, i) => <g key={n}>
          <text x="20" y={43 + 29*i}>{i + 1}</text>
          {bar(36, 33 + 29*i, n, i ? 30 : 24)}
          <text x="286" y={43 + 29*i} textAnchor="end">{i ? '30 of 150' : '24 of 80'}</text>
        </g>)}
      </>);
    case 'depth-screening':
      return clue('18 flagged among 240 clean claims', <>
        {Array.from({ length: 240 }, (_, i) => <circle key={i} cx={14 + (i % 30) * 5} cy={15 + Math.floor(i / 30) * 8}
          r="2" fill={i < 18 ? hi : ink} opacity={i < 18 ? 1 : .38} />)}
        <text x="225" y="36">240 clean</text>
        <text x="225" y="58" fill={hi}>18 flagged</text>
      </>);
    case 'depth-benefit-harm':
      return clue('no-shows over 60 days, from 14% to 11% with reminders', <>
        <text x="150" y="18">no-shows over 60 days</text>
        {['baseline', 'reminder'].map((label, i) => <g key={label}>
          <text x="12" y={44 + 28*i} textAnchor="start">{label}</text>
          {bar(90, 34 + 28*i, 140 - 30*i, 140 - 30*i)}
          <text x="265" y={44 + 28*i}>{i ? '11%' : '14%'}</text>
        </g>)}
      </>);
    case 'depth-risk':
      return clue('severity 8, occurrence 3, detection difficulty changes from 4 to 2', <>
        {['severity', 'occurrence', 'detection difficulty'].map((label, i) => <g key={label}>
          <text x="12" y={22 + i*26} textAnchor="start">{label}</text>
          {bar(155, 12 + i*26, [80, 30, 40][i], [80, 30, 20][i])}
          <text x="285" y={22 + i*26} textAnchor="end">{['8', '3', '4 → 2'][i]}</text>
        </g>)}
      </>);
    case 'depth-d08':
      return clue('three qualifying fills on a single 2025 service date', <>
        <path d="M22 44h256" stroke={ink} opacity=".45"/>
        {[60, 150, 240].map((x, i) => <g key={x}>
          <text x={x} y="21">fill {i+1}</text>
          <path d={'M' + x + ' 27L150 44'} stroke={hi} strokeWidth="2" />
        </g>)}
        <circle cx="150" cy="44" r="5" fill={hi}/>
        <text x="150" y="73">one service date · 2025</text>
      </>);
    case 'depth-supd':
      return clue('member ages at the check, 39, 40, 75 and 76', <>
        <text x="150" y="19">age at eligibility check</text>
        <path d="M21 44h115m28 0h115m-135 6 6-12m0 12 6-12" stroke={ink} opacity=".5" />
        {[39, 40, 75, 76].map((age, i) => <g key={age} transform={'translate(' + [44, 102, 198, 256][i] + ' 44)'}>
          <circle r="5" fill={hi} /><text y="28">{age}</text>
        </g>)}
      </>);
    case 'variant-sigma':
      return clue('400 kits, five checks per kit, six failed checks across four kits', <>
        <text x="15" y="22" textAnchor="start">400 kits</text>
        <text x="285" y="22" textAnchor="end">5 checks each</text>
        {[0,1,2,3,4].map(i => <circle key={i} cx={195 + i*21} cy="40" r="5" fill={hi}/>)}
        <path d="M16 39h154" stroke={ink} opacity=".45"/>
        <text x="150" y="71">6 failed checks across 4 kits</text>
      </>);
    case 'variant-individuals':
      return clue('turnaround in order, 9, 14, 12 and 18 minutes', <>
        <path d="M30 61L110 41L190 49L270 25" stroke={hi} strokeWidth="2" fill="none" />
        {[9, 14, 12, 18].map((n, i) => <g key={n}>
          <circle cx={30 + i*80} cy={97 - n*4} r="4" fill={hi} />
          <text x={30 + i*80} y={88 - n*4}>{n}</text>
        </g>)}
        <text x="150" y="79">minutes · in order</text>
      </>);
    case 'variant-gage':
      return clue('one operator, one device and a fixed reference. ten readings scatter widely', <>
        <text x="150" y="20">one operator · one device</text>
        <path d="M24 41h252" stroke={ink} opacity=".3"/>
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={24 + i*28} cy="41" r="4.5" fill={hi} />)}
        <text x="150" y="72">10 readings · wide scatter</text>
      </>);
    case 'variant-stars-classes':
      return clue('PDC, diabetes 79%, RAS antagonists 80%, statins 81%', <>
        {['diabetes', 'RAS antagonists', 'statins'].map((label, i) => <g key={label}>
          <text x="11" y={22 + i*26} textAnchor="start">{label}</text>
          {bar(135, 12 + i*26, 100, 79+i)}
          <text x="286" y={22 + i*26} textAnchor="end">{79+i}%</text>
        </g>)}
      </>);
    case 'bi-prepare':
      return clue('January 80 visit rows and February 90 visit rows, same fields', <>
        {['January', 'February'].map((month, i) => <g key={month}>
          <text x="13" y={25 + 40*i} textAnchor="start">{month}</text>
          {Array.from({ length: 8+i }, (_, j) => <rect key={j} x={90+j*14} y={13 + 40*i} width="10" height="13" fill={hi}/>)}
          <text x="289" y={25 + 40*i} textAnchor="end">{80+10*i} rows</text>
        </g>)}
      </>);
    case 'bi-model':
      return clue('12,000 visits and 40 clinics, one row per clinic', <>
        {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={18+(i%20)*6} cy={8+Math.floor(i/20)*5.6} r="2.2" fill={hi} />)}
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={183+(i%10)*10} cy={8+Math.floor(i/10)*9} r="3.2" />)}
        <text x="75" y="59">12,000 visits</text><text x="228" y="59">40 clinics</text>
        <text x="75" y="78">100 per dot</text><text x="228" y="78">1 per dot</text>
      </>);
    case 'bi-read':
      return clue('monthly totals stay visible with the selected clinic emphasized inside each column', <>
        {[43, 59, 37, 51, 60, 49].map((h, i) => <g key={i}>
          <rect x={18+i*22} y={73-h} width="15" height={h} opacity=".22" />
          <rect x={18+i*22} y={73-[13, 17, 9, 22, 15, 11][i]} width="15" height={[13, 17, 9, 22, 15, 11][i]} fill={hi} />
        </g>)}
        <circle cx="164" cy="29" r="5" opacity=".22"/><text x="176" y="34" textAnchor="start">monthly total</text>
        <circle cx="164" cy="56" r="5" fill={hi}/><text x="176" y="61" textAnchor="start">chosen clinic</text>
      </>);
    case 'bi-share':
      return clue('model refreshed at 7 am, source changed at noon, report reopened at 1 pm', <>
        <path d="M47 42h208" stroke={ink} opacity=".45" />
        {['7 am', 'noon', '1 pm'].map((time, i) => <g key={time}>
          <text x={47+104*i} y="22">{time}</text>
          <circle cx={47+104*i} cy="42" r="5" fill={hi}/>
          <text x={47+104*i} y="70">{['import', 'source edit', 'reopen'][i]}</text>
        </g>)}
      </>);
    default:
      return null;
  }
}
