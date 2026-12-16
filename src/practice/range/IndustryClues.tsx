import type { ReactNode } from 'react';

const ink = 'currentColor';
const accent = 'var(--accent-jargon-hi)';

function figure(label: string, content: ReactNode) {
  return (
    <svg viewBox="0 0 300 88" role="img" aria-label={label}
      className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base"
      fill={ink} fontSize={14} fontVariant="normal">
      {content}
    </svg>
  );
}

function line(d: string, color = ink, width = 1.6) {
  return <path d={d} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

function label(x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'middle') {
  return <text x={x} y={y} textAnchor={anchor}>{text}</text>;
}

function dots(rows: [string, number][]) {
  return rows.map(([name, n], i) => (
    <g key={name} transform={`translate(0 ${18 + i * 26})`}>
      {label(9, 5, name, 'start')}
      {Array.from({ length: n }, (_, j) => (
        <circle key={j} cx={118 + j * 11} cy={0} r={3.8} fill={accent} />
      ))}
      {label(290, 5, String(n), 'end')}
    </g>
  ));
}

export function IndustryClues({ topic }: { topic: string }) {
  switch (topic) {
    case 'industry-buy-and-bill':
      return figure('A vial costs $360. The clinic bills $510, then collects $420 for the vial and $55 for administration.', <>
        {([['vial cost', 360], ['billed', 510], ['vial paid', 420], ['admin paid', 55]] as const).map(([name, value], i) => (
          <g key={name} transform={`translate(0 ${14 + i * 20})`}>
            {label(8, 5, name, 'start')}
            <rect x={96} y={-4} width={value * 0.28} height={8} rx={3} fill={accent} />
            {label(290, 5, '$' + value, 'end')}
          </g>
        ))}
      </>);
    case 'industry-signed-record':
      return figure('The record is linked to a signer and timestamp. The action could be author, review or approve.', <>
        {label(48, 20, 'record')}
        {line('M48 26V36M48 36L20 57M48 36L92 57', accent)}
        <circle cx={48} cy={36} r={4} fill={accent} />
        {label(25, 75, 'signer')}{label(101, 75, 'timestamp')}
        {line('M65 36H171M171 36L196 17M171 36L196 44M171 36L196 71')}
        {label(205, 21, 'author?', 'start')}{label(205, 48, 'review?', 'start')}{label(205, 75, 'approve?', 'start')}
      </>);
    case 'industry-digital-validation':
      return figure('Sensor specification of 20 samples per second. Calibrated signal applied for one minute.', <>
        {label(150, 20, 'specification · 20 samples per second')}
        {line('M17 48H283', accent, 2)}
        {Array.from({ length: 61 }, (_, i) => (
          <path key={i} d={`M${17 + i * 266 / 60} 48v${i % 10 === 0 ? -14 : -6}`} stroke={ink} />
        ))}
        {label(17, 71, '0 s')}{label(150, 71, 'calibrated signal')}{label(281, 71, '60 s')}
      </>);
    case 'exam-real-world-evidence':
      return figure('Age recorded before outreach. Older members are more likely to receive outreach and to miss pickups.', <>
        {label(10, 39, 'older', 'start')}{label(10, 56, 'members', 'start')}
        {line('M80 44H102L132 20H161M102 44L132 68H161', accent, 2)}
        <circle cx={102} cy={44} r={4} fill={accent} />
        {label(170, 25, 'more outreach', 'start')}
        {label(170, 73, 'more misses', 'start')}
      </>);
    case 'tech-trial-evidence':
      return figure('The trial records a fatigue questionnaire and a blood marker.', <>
        {label(12, 49, 'trial', 'start')}
        {line('M44 44H60L85 21H102M60 44L85 67H102', accent, 2)}
        {line('M110 10H126V32H110ZM114 16H122M114 21H122M114 26H119')}
        {line('M111 55H125M113 55V73A5 5 0 0 0 123 73V55M113 65H123')}
        {label(136, 26, 'fatigue questionnaire', 'start')}
        {label(136, 72, 'blood marker', 'start')}
      </>);
    case 'tech-trial-delivery':
      return figure('60 readings expected. 63 uploads contain six duplicates and three other invalid readings.', <>
        {label(8, 21, 'expected', 'start')}{label(8, 45, 'uploaded', 'start')}
        {line('M88 16H244M88 40H251.8', accent, 8)}
        {label(289, 21, '60', 'end')}{label(289, 45, '63', 'end')}
        {line('M88 51V58H239V51')}
        {label(163, 78, '6 duplicates · 3 invalid')}
      </>);
    case 'industry-research-export':
      return figure('The export removes names from columns. An email address remains in a note.', <>
        {line('M21 9V36M49 9V36M77 9V36M21 9H77M21 22H77M21 36H77')}
        {line('M25 15H43M25 29H43', accent, 4)}
        {line('M21 53H77M21 63H54M21 73H68')}
        <text x={66} y={67} fill={accent} fontSize={17} textAnchor="middle">@</text>
        {label(95, 27, 'columns · names removed', 'start')}
        {label(95, 68, 'note · email address', 'start')}
      </>);
    case 'industry-safety-handoff':
      return figure('14 uploads, two retransmissions, ten distinct notices with matched receipts.',
        dots([['uploads', 14], ['resends', 2], ['receipted', 10]]));
    case 'industry-claims-history':
      return figure('One fill key has three events before cutoff. Paid, reversed, then resubmitted and paid.', <>
        {label(150, 19, 'one fill key')}
        {line('M28 43H277M271 37L277 43L271 49')}
        {[34, 129, 229].map(x => <circle key={x} cx={x} cy={43} r={5} fill={accent} />)}
        {label(34, 68, 'paid')}{label(129, 68, 'reversal')}
        {label(229, 66, 'resubmitted')}{label(229, 81, 'and paid')}
      </>);
    case 'industry-launch-gates':
      return figure('20 sites have a contract, 18 have certification and 15 have both.', <>
        <circle cx={133} cy={44} r={39} fill={accent} fillOpacity={0.1} stroke={accent} strokeWidth={1.8} />
        <circle cx={167} cy={44} r={39} fill={accent} fillOpacity={0.1} stroke={accent} strokeWidth={1.8} />
        {label(45, 39, 'contract')}{label(45, 57, '20 sites')}
        {label(150, 39, 'both')}{label(150, 57, '15')}
        {label(253, 39, 'certified')}{label(253, 57, '18 sites')}
      </>);
    case 'industry-lookback':
      return figure('Observation window from day minus 90 through minus one. Prior claim on minus 90 and index claim on day zero.', <>
        {label(11, 19, 'prior claim', 'start')}{label(289, 19, 'index claim', 'end')}
        {line('M32 26V54M272 26V54M32 44H272')}
        {line('M32 44H230', accent, 5)}
        {line('M230 37V51', accent, 2)}
        {[32, 272].map(x => <circle key={x} cx={x} cy={44} r={5} />)}
        {label(32, 74, '−90')}{label(132, 74, 'lookback')}{label(230, 74, '−1')}{label(272, 74, '0')}
      </>);
    default:
      return null;
  }
}
