const motion = 'motion-safe:transition-transform motion-safe:duration-300';
const accent = 'text-accent-jargon-hi';
const frame = 'block w-full rounded-xl bg-bg-base tabular-nums';

export function BiScene({ id, a, b }: { id: string; a: number; b: number }) {
  if (id === 'bi-read') {
    const shown = a && !b ? 30 : 100;
    const focus = a ? '30 north visits selected' : 'no selection';
    return <svg viewBox="0 0 320 162" className={frame} role="img" fill="currentColor" fontSize="14"
      aria-label={focus + ', ' + (b ? 'highlight' : 'filter') + ', ' + shown + ' visits in the column'}>
      <g textAnchor="middle" fontWeight="600">
        <text x="67" y="19">100 visits</text>
        <text x="242" y="19">network</text>
      </g>
      {Array.from({ length: 100 }, (_, i) => <circle key={i}
        cx={22 + i % 10 * 10} cy={35 + Math.floor(i / 10) * 10} r="3.7"
        className={a && i >= 70 ? accent : undefined} opacity={a ? (i >= 70 ? 1 : .24) : .65} />)}
      <path d="M130 80h25m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="2" fill="none" />
      {[0, 30, 100].map(n => <g key={n}>
        <path d={'M202 ' + (130 - n) + 'h98'} stroke="currentColor" opacity={n ? .22 : .6} />
        <text x="196" y={135 - n} textAnchor="end">{n}</text>
      </g>)}
      <rect x="212" y="30" width="60" height="100" opacity={a ? .21 : .65} className={motion}
        style={{ transformOrigin: '0 130px', transform: 'scaleY(' + shown / 100 + ')' }} />
      <rect x="212" y="100" width="60" height="30" className={motion + ' ' + accent}
        style={{ transformOrigin: '0 130px', transform: 'scaleY(' + a + ')' }} />
      <text x="67" y="152" textAnchor="middle" className={a ? accent : undefined}>{a ? 'north · 30' : 'all clinics'}</text>
      <text x="242" y="152" textAnchor="middle" fontWeight="600">{shown} shown</text>
    </svg>;
  }

  const local = 8 + b * 4;
  const other = (1 - a) * (5 + b * 2);
  return <svg viewBox="0 0 320 156" className={frame} role="img" fill="currentColor" fontSize="14"
    aria-label={local + ' orders in my region, ' + (a ? 'other region hidden' : other + ' in other region') +
      ', ' + (b ? 'including new orders' : 'before new orders')}>
    <text x="14" y="23" fontWeight="600">visible orders</text>
    <text x="306" y="23" textAnchor="end" fontSize="18" fontWeight="700">{local + other}</text>
    {['my region', 'other region'].map((name, i) => {
      const visible = i ? 1 - a : 1;
      const oldWidth = (i ? 5 : 8) * 14;
      const start = 104 + oldWidth;
      const y = 39 + i * 40;
      return <g key={name}>
        <text x="14" y={y + 16}>{name}</text>
        <path d={'M104 ' + (y + 24) + 'h168'} stroke="currentColor" opacity=".18" />
        <rect x="104" y={y} width={oldWidth} height="23" opacity=".6" className={motion}
          style={{ transformOrigin: '104px 0', transform: 'scaleX(' + visible + ')' }} />
        <rect x={start} y={y} width={(i ? 2 : 4) * 14} height="23" className={motion + ' ' + accent}
          style={{ transformOrigin: start + 'px 0', transform: 'scaleX(' + b * visible + ')' }} />
        <text x="306" y={y + 16} fontWeight="600" textAnchor="end">{visible ? (i ? other : local) : 'hidden'}</text>
      </g>;
    })}
    <rect x="46" y="128" width="12" height="12" opacity=".6" />
    <text x="65" y="139">earlier</text>
    <rect x="164" y="128" width="12" height="12" className={accent} />
    <text x="183" y="139">new today</text>
  </svg>;
}
