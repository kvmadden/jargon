const move = 'motion-safe:transition-transform motion-safe:duration-300';
const ink = 'currentColor';
const violet = 'var(--accent-jargon-hi)';
const sheet = 'w-full rounded-xl bg-bg-base';

function Ticket({ y, visible, issued }: { y: number; visible: boolean; issued: boolean }) {
  return <g className={move} style={{ transform: 'translateY(' + y + 'px) scale(' + (visible ? 1 : 0) + ')' }}>
    <path d="M-32 -17 H32 V-6 A6 6 0 0 0 32 6 V17 H-32 V6 A6 6 0 0 0 -32 -6 Z"
      stroke={ink} strokeWidth="1.8" fill={ink} fillOpacity={issued ? .18 : .035} strokeDasharray={issued ? undefined : '4 2'} />
    <path d="M13 -16 V16 M-19 -4 H3 M-19 4 H-4" fill="none" stroke={ink} strokeWidth="2" />
    <path d="M19 -9 V9 M23 -9 V9" stroke={ink} />
  </g>;
}

export function CodeScene({ id, a, b }: { id: string; a: number; b: number }) {
  if (id === 'code-branch') {
    const main = a ? 'fix' : 'A';
    const pilot = b ? 'A' : 'chart';
    return <svg viewBox="0 0 320 164" className={sheet} fill={ink} fontSize="15" textAnchor="middle" role="img"
      aria-label={'shared commit A. main points to ' + main + ', pilot points to ' + pilot + '.'}>
      <path d="M13 82 H73" stroke={ink} strokeWidth="3" opacity=".4" />
      <circle cx="30" cy="82" r="7" fill={ink} />
      <circle cx="90" cy="82" r="17" fill={ink} fillOpacity=".09" stroke={ink} strokeWidth="2" />
      <text x="90" y="87" fontWeight="bold">A</text>
      {[a, 1 - b].map((added, i) => {
        const dir = i === 0 ? -1 : 1;
        const y = 82 + dir * 32;
        const color = i ? violet : ink;
        return <g key={i} fill={color}>
          {added === 1 && <>
            <path d={'M107 82 C150 82 144 ' + y + ' 188 ' + y + ' H221'} stroke={color} fill="none" strokeWidth="3" />
            <circle cx="221" cy={y} r="8" />
            <text x="240" y={y + 5} textAnchor="start">{i ? 'chart' : 'fix'}</text>
          </>}
          <g className={move} style={{ transform: added ? 'translate(221px,' + y + 'px)' : 'translate(90px,82px)' }}>
            <text y={i ? 45 : -34} fontWeight="bold">{i ? 'pilot' : 'main'}</text>
            <path d={'M0 ' + dir * 30 + ' V' + dir * 20 + ' m-5 ' + dir * 5 + ' l5 ' + -dir * 5 + ' 5 ' + dir * 5}
              stroke={color} strokeWidth="2" fill="none" />
          </g>
        </g>;
      })}
    </svg>;
  }
  if (id === 'code-review') {
    return <svg viewBox="0 0 320 152" className={sheet} fill={ink} fontSize="15" role="img"
      aria-label={'revision 12 is current. approval covers ' + (11 + a) + ', tests cover ' + (12 - b) + '.'}>
      <path d="M229 8 V144" stroke={violet} strokeWidth="54" strokeOpacity=".1" />
      <path d="M129 76 H211 M247 76 H258 l-7 -5 m7 5 l-7 5" stroke={ink} opacity=".45" strokeWidth="2" fill="none" />
      <text x="12" y="81">revision</text>
      <text x="284" y="81" fontSize="13" textAnchor="middle" fill={violet}>now</text>
      {[111, 229].map((x, i) => <g key={x} fill={i ? violet : ink}>
        <circle cx={x} cy="76" r="17" stroke={i ? violet : ink} strokeWidth="1.5" fillOpacity=".08" />
        <text x={x} y="81" fontWeight="bold" textAnchor="middle">{11 + i}</text>
      </g>)}
      {[a, 1 - b].map((active, i) => <g key={i} transform={'translate(0 ' + (i ? 123 : 29) + ')'}>
        <text x="12" y="5">{i ? 'test' : 'review'}</text>
        <path d="M85 0 H254" stroke={ink} opacity=".22" strokeWidth="2" strokeDasharray="4 4" />
        <g className={move} style={{ transform: 'translateX(' + (active ? 229 : 111) + 'px)' }} fill={active ? violet : ink}>
          <path d={i ? 'M0 -13 V-28' : 'M0 13 V28'} stroke={active ? violet : ink} strokeWidth="2" />
          <circle r="13" fillOpacity=".18" stroke={active ? violet : ink} strokeWidth="1.5" />
          <path d="M-6 0 l4 4 8 -9" fill="none" stroke={active ? violet : ink} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>)}
    </svg>;
  }
  if (id !== 'code-api') return null;
  const wanted = 1 + a;
  const issued = 2 - b;
  return <svg viewBox="0 0 320 154" className={sheet} fill={ink} textAnchor="middle" fontSize="15" role="img"
    aria-label={'tickets requested ' + wanted + '. operation keys A and ' + (b ? 'A' : 'B') + '. tickets issued ' + issued + '.'}>
    <text x="50" y="22">wanted · {wanted}</text>
    <text x="144" y="22">keys</text>
    <text x="267" y="22" fill={violet}>issued · {issued}</text>
    <path d="M101 36 V143" stroke={ink} opacity=".26" strokeDasharray="3 4" />
    <g transform="translate(50 0)">
      <Ticket y={a ? 62 : 91} visible issued={false} />
      <Ticket y={120} visible={a === 1} issued={false} />
    </g>
    {[62, 120].map((y, i) => {
      const destination = b ? 91 : y;
      return <g key={i}>
        <circle cx="144" cy={y} r="16" fill={ink} fillOpacity=".08" stroke={ink} />
        <text x="144" y={y + 5} fontWeight="bold">{i && !b ? 'B' : 'A'}</text>
        <path d={'M160 ' + y + ' C198 ' + y + ' 187 ' + destination + ' 224 ' + destination + ' l-6 -5 m6 5 l-6 5'}
          stroke={violet} strokeWidth="2" fill="none" />
      </g>;
    })}
    <g transform="translate(267 0)" color={violet}>
      <Ticket y={b ? 91 : 62} visible issued />
      <Ticket y={120} visible={!b} issued />
    </g>
  </svg>;
}
