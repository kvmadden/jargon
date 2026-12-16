import type { ReactNode } from 'react';

const ink = 'currentColor';
const hi = 'var(--accent-jargon-hi)';

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return <svg className="mx-auto mb-3 block w-full max-w-sm rounded-xl bg-bg-base tabular-nums"
    viewBox="0 0 300 108" role="img" aria-label={label} fill={ink} textAnchor="middle" fontSize={14}>
    {children}
  </svg>;
}

function Orders({ index }: { index: number }) {
  switch (index) {
    case 2:
    case 4: {
      const kits = index === 2;
      const total = kits ? 80 : 50;
      const affected = kits ? 7 : 6;
      const columns = total / 5;
      const title = kits ? '80 kits every Friday' : '50 referral packets';
      const detail = kits ? '11 missing items' : '9 errors, then +1';
      return <Frame label={title + '. ' + affected + ' affected. ' + detail + (kits ? '' : ' in an already flagged packet.')}>
        <text x="150" y="20">{title}</text>
        {Array.from({ length: total }, (_, j) => <rect key={j} width="7" height="9" rx="1.5"
          x={81 - columns * 4.5 + j % columns * 9} y={34 + Math.floor(j / columns) * 13}
          fill={j < affected ? hi : ink} opacity={j < affected ? 1 : .19} />)}
        <text x="224" y="48" fill={hi} fontWeight="bold">{affected} affected</text>
        <text x="224" y="69">{detail}</text>
        {!kits && <text x="224" y="89">on a flagged one</text>}
      </Frame>;
    }
    case 3:
      return <Frame label="Example from two editions with 100 pages each. A single page can have several typos.">
        <text x="150" y="19">100 pages each · dots mark typos</text>
        {[[0, 2, 1, 0], [1, 0, 0, 3]].map((pages, i) =>
          <g key={i} transform={`translate(0 ${44 + i * 38})`}>
            <text x="12" y="5" textAnchor="start">edition {i + 1}</text>
            {pages.map((n, j) => <g key={j} transform={`translate(${108 + j * 48} 0)`}>
              <rect x="-17" y="-14" width="34" height="28" rx="2" stroke={ink} fill="none" opacity=".5" />
              {[0, 1, 2].map(k => <g key={k} transform={`translate(0 ${k * 7 - 7})`}>
                <path d="M-12 0H12" stroke={ink} opacity=".3" />
                {n > k && <circle cx={6 - k * 6} r="3" fill={hi} />}
              </g>)}
            </g>)}
          </g>)}
      </Frame>;
    case 5:
      return <Frame label="12 falls. This month 600 patient-days. Reporting scale 1,000 patient-days.">
        <text x="14" y="20" textAnchor="start">12 falls</text>
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={92 + i * 17} cy="15" r="5" fill={hi} />)}
        {[6, 10].map((n, i) => <g key={n} transform={`translate(0 ${48 + i * 24})`}>
          <text x="78" y="5" textAnchor="end">{i ? 'scale' : 'observed'}</text>
          <rect x="90" y="-7" width={n * 14} height="14" rx="3" opacity={i ? .35 : 1} fill={i ? ink : hi} />
          <text x="288" y="5" textAnchor="end">{n * 100}</text>
        </g>)}
        <text x="150" y="99">patient-days</text>
      </Frame>;
    case 6:
      return <Frame label="200 invoices. The p chart point is exactly 6 percent. Only this monthly p chart was archived.">
        <text x="150" y="20">200 invoices · monthly p chart</text>
        <path d="M20 54H280" stroke={ink} strokeWidth="9" opacity=".2" />
        <path d="M20 54H35.6" stroke={hi} strokeWidth="9" />
        <path d="M35.6 48V36H49" fill="none" stroke={hi} />
        <text x="54" y="41" textAnchor="start" fill={hi} fontWeight="bold">6%</text>
        <text x="150" y="89">archive · monthly p chart only</text>
      </Frame>;
    case 7:
      return <Frame label="225 weekly checks. Proportion chart centerline 20%, upper limit 28%. Convert both to counts.">
        <text x="150" y="18">225 checks per week</text>
        {[28, 20].map(p => <g key={p} transform={`translate(0 ${p === 28 ? 45 : 83})`}>
          <text x="10" y="5" textAnchor="start">{p === 28 ? 'UCL' : 'center'}</text>
          <path d="M67 0H146" stroke={hi} strokeWidth="2" strokeDasharray={p === 28 ? '5 3' : undefined} />
          <text x="173" y="5" fontWeight="bold">{p}%</text>
          <path d="M200 0H230M225 -4L230 0L225 4" stroke={ink} fill="none" />
          <text x="263" y="5">? failed</text>
        </g>)}
      </Frame>;
    default: return null;
  }
}

function Limits({ index }: { index: number }) {
  if (index === 2 || index === 3 || index === 5) {
    const [context, center, detail] = index === 2 ? ['p · 400 reviews per week', '20%', 'independent reviews · n = 400']
      : index === 3 ? ['c · equal batches', '25 flaws', 'Poisson model · whole counts']
      : ['u · errors per report · 100 reports', '0.25', 'equal exposure per report'];
    return <Frame label={context + '. Center ' + center + '. ' + detail + '. Three-sigma limits.'}>
      <text x="150" y="18">{context}</text>
      <text x="150" y="42" fontWeight="bold" fill={hi}>{center}</text>
      <path d="M33 56H267" stroke={ink} opacity=".5" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${33 + i * 39} 48v16`} stroke={i === 3 ? hi : ink} strokeWidth={i === 3 ? 3 : 1} />)}
      <text x="33" y="79">−3σ</text>
      <text x="267" y="79">+3σ</text>
      <text x="150" y="100">{detail}</text>
    </Frame>;
  }
  if (index === 4) return <Frame label="Calculated LCL minus 1.2 percent. This week zero percent failures.">
    <text x="75" y="24">calculated LCL</text>
    <text x="187" y="24">this week</text>
    <path d="M12 54H288M75 32V69M187 32V69" stroke={ink} opacity=".6" />
    <circle cx="187" cy="54" r="6" fill={hi} />
    <text x="75" y="89">−1.2%</text>
    <text x="187" y="89" fontWeight="bold">0%</text>
  </Frame>;
  if (index === 6) return <Frame label="Acceptable wait drops from 30 to 20 minutes. The baseline stays the same.">
    <text x="150" y="18">maximum acceptable wait · minutes</text>
    {[30, 20].map((n, i) => <g key={n} transform={`translate(0 ${40 + i * 28})`}>
      <text x="12" y="5" textAnchor="start">{i ? 'now' : 'before'}</text>
      <rect x="74" width={n * 6} y="-7" height="14" rx="3" fill={hi} />
      <text x={94 + n * 6} y="5">{n}</text>
    </g>)}
    <text x="150" y="99">same baseline and workflow</text>
  </Frame>;
  if (index === 7) return <Frame label="Center 12%. Both results at 6%. Small audit limits 4% to 20%, large audit limits 8% to 16%.">
    <text x="11" y="17" textAnchor="start">both at 6%</text>
    <text x="181" y="17">center 12%</text>
    <path d="M181 21V101" stroke={ink} opacity=".6" strokeDasharray="3 3" />
    {[8, 4].map((half, i) => <g key={half} transform={`translate(0 ${35 + i * 43})`}>
      <text x="11" y="4" textAnchor="start">{i ? 'larger' : 'smaller'}</text>
      <rect x={181 - half * 11} y="-10" width={half * 22} height="20" fill={hi} opacity=".24" />
      {[-half, half].map(delta => <g key={delta} transform={`translate(${181 + delta * 11} 0)`}>
        <path d="M0 -10V10" stroke={ink} />
        <text y="23">{12 + delta}%</text>
      </g>)}
      <circle cx="115" r="4.5" fill={hi} />
    </g>)}
  </Frame>;
  return null;
}

const series = [
  { title: 'median 10', median: 10, values: [8, 9, 10, 12, 14, 9, 10, 8, 11] },
  { title: 'example · shortest to longest (min)', values: [5, 8, 10, 14, 15, 18] },
  { title: 'median 30', median: 30, values: [28, 26, 27, 25, 28, 26] },
  { title: 'after launch · baseline median 40', median: 40, values: [38, 37, 36, 35, 34, 33] },
  { title: 'example · 17 values · dashed median', median: 0, values: [1, 2, 0, -1, 2, -1, -2, 0, 1, -2, 2, 0, 1, -1, -2, 2, -1] },
  { title: 'weekly waits (min)', values: [6, 8, 10, 12] },
];

function Sequence({ index }: { index: number }) {
  const row = series[index - 2];
  if (!row) return null;
  const { title, median, values } = row;
  const low = Math.min(...values);
  const high = Math.max(...values, median ?? low);
  const x = (i: number) => 18 + i * (index === 7 ? 196 : 264) / (values.length - 1);
  const y = (v: number) => 77 - (v - low) * 45 / (high - low);
  return <Frame label={title + '. ' + (index === 6
    ? values.map(v => v > 0 ? 'above' : v < 0 ? 'below' : 'on median').join(', ')
    : values.join(', ')) + (index === 7 ? '. Next value unknown.' : '')}>
    <text x="150" y="18">{title}</text>
    {median !== undefined && <path d={`M8 ${y(median)}H292`} stroke={ink} opacity=".68" strokeDasharray="4 3" />}
    <polyline points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')} fill="none" stroke={hi} strokeWidth="2" />
    {values.map((v, i) => <g key={i}>
      <circle cx={x(i)} cy={y(v)} r="4" fill={hi} />
      {index !== 6 && <text x={x(i)} y="100">{v}</text>}
    </g>)}
    {index === 7 && <>
      <rect x="261" y="26" width="29" height="59" rx="5" fill={hi} opacity=".15" />
      <text x="275" y="61" fontSize="20">?</text>
      <text x="275" y="100">next</text>
    </>}
    {index === 6 && <text x="150" y="100">three points on the median</text>}
  </Frame>;
}

export function ProcessFigures({ topic, index }: { topic: string; index: number }) {
  if (!Number.isInteger(index) || index < 2 || index > 7) return null;
  if (topic === 'orders') return <Orders index={index} />;
  if (topic === 'limits') return <Limits index={index} />;
  if (topic === 'runs') return <Sequence index={index} />;
  return null;
}
