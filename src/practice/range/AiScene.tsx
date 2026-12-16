import { aiModels } from './aiModels';

const ink = 'currentColor';
const hi = 'var(--accent-jargon-hi)';
const move = 'motion-safe:transition-transform motion-safe:duration-300';
type Switches = { a: number; b: number };

// Dashed routes are possible paths. A moving solid marker shows where the evidence went.
function Fare({ a, b }: Switches) {
  return <>
    <path d="M176 12H294L306 24V138H176V12M294 12V24H306" stroke={ink} fill="none" />
    <text x="240" y="35" fontWeight="bold">fare summary</text>
    <path d="M182 86H300" stroke={ink} opacity=".3" strokeDasharray="4 3" />
    {[a, 1 - b].map((on, i) => <g key={i} transform={`translate(0 ${61 + i * 52})`}>
      <text x="12" y="5" textAnchor="start">{i ? 'live call' : 'guide'}</text>
      <path d="M78 0H171" stroke={on ? hi : ink} strokeDasharray={on ? undefined : '3 4'} opacity={on ? 1 : .4} />
      <g className={move} style={{ transform: 'translateX(' + (on ? 169 : 80) + 'px)' }}>
        <circle r="5" fill={on ? hi : ink} />
      </g>
      {on ? <text x="240" y="5" fill={hi} fontWeight="bold">{i ? '$84' : 'refundable'}</text>
        : <rect x="199" y="-13" width="82" height="26" rx="4" fill="none" stroke={ink} strokeDasharray="4 4" />}
    </g>)}
  </>;
}

function Branch({ a, b }: Switches) {
  const second = a === 1 && b === 1;
  return <>
    <path d="M26 24V115H49M26 63H49" fill="none" stroke={ink} opacity=".35" strokeWidth="2" />
    <text x="46" y="25" textAnchor="start">{b ? 'intact item' : 'damaged item'}</text>
    <path d={second ? 'M26 24V115H49' : 'M26 24V63H49'} stroke={hi} fill="none" strokeWidth="3" />
    <circle cx="26" cy="20" r="6" fill={hi} />
    <rect x="47" y="44" width="257" height="38" rx="9" fill={hi} opacity=".14" className={move}
      style={{ transform: 'translateY(' + (second ? 52 : 0) + 'px)' }} />
    {[a, 1 - a].map((n, i) => <g key={n} className={move} style={{ transform: 'translateY(' + (63 + i * 52) + 'px)' }}>
      <text x="60" y="5" textAnchor="start">{n ? 'damaged?' : 'any return?'}</text>
      <path d="M154 0H198M192 -5L198 0L192 5" stroke={i === +second ? hi : ink} opacity={i === +second ? 1 : .3} strokeWidth="2" fill="none" />
      <text x="250" y="5" fontWeight={i === +second ? 700 : 400}>{n ? 'specialist' : 'intake'}</text>
    </g>)}
  </>;
}

function Review({ a, b }: Switches) {
  return <>
    <text x="71" y="25">reviewer</text>
    <text x="229" y="25">author edits</text>
    <path d="M142 12V138M19 49Q39 25 59 49Q39 73 19 49Z" fill="none" stroke={ink} strokeWidth="1.7" />
    <circle cx="39" cy="49" r="6" fill={hi} />
    <g transform="translate(102 49)" stroke={ink} strokeWidth="2" fill="none">
      <path d="M-14 15L-11 6L10 -15L16 -9L-5 12ZM6 -11L12 -5" opacity={a ? .35 : 1} />
      <path d="M-15 -15L16 16" stroke={hi} strokeWidth="3" className={move}
        style={{ transform: 'scale(' + a + ')' }} />
    </g>
    <text x="71" y="98" fontWeight="bold">{a ? 'view only' : 'view + edit'}</text>
    <path d="M171 49H287" stroke={ink} opacity=".4" />
    {[171,229,287].map(x => <g key={x} transform={`translate(${x} 49)`}>
      <rect x="-6" y="-6" width="12" height="12" fill={ink} />
      <path d="M0 9V43" stroke={hi} strokeWidth="2" strokeDasharray={b ? undefined : '3 4'} opacity={b ? 1 : .3} />
      <circle cy="49" r="7" stroke={hi} fill="none" />
      <circle r="5" fill={hi} className={move} style={{ transform: 'translateY(' + (b ? 49 : 0) + 'px)' }} />
    </g>)}
    <text x="229" y="132">{b ? 'automatic checks' : 'manual reminders'}</text>
  </>;
}

function Language({ a, b }: Switches) {
  return <>
    <path d="M14 56V15H306V56" fill="none" stroke={ink} strokeDasharray="5 4" opacity=".55" />
    <text x="160" y="35">one chat session</text>
    <path d="M59 65V51H261V65" fill="none" stroke={a ? hi : ink} opacity={a ? 1 : .23} strokeWidth="2" />
    <circle r="5" fill={hi} className={move} style={{ transform: 'translate(' + (a ? 261 : 59) + 'px,51px)' }} />
    <path d="M59 117V132H261V117" fill="none" stroke={b ? hi : ink} opacity={b ? 1 : .23} strokeWidth="2" strokeDasharray="5 3" />
    <circle r="5" fill={hi} className={move} style={{ transform: 'translate(' + (b ? 261 : 59) + 'px,132px)' }} />
    <text x="160" y="71">shared value</text>
    <text x="160" y="120">passed copy</text>
    {[59,261].map((x,i) => <g transform={`translate(${x} 91)`} key={x}>
      <rect x="-45" y="-26" width="90" height="52" rx="12" fill="none" stroke={ink} />
      <text y="-5">{i ? 'booking' : 'welcome'}</text>
      <text y="15" fill={hi} fontWeight="bold">{i && !a && !b ? '?' : 'French'}</text>
    </g>)}
  </>;
}

function Release({ a, b }: Switches) {
  return <>
    <text x="160" y="20">revision stage</text>
    <path d="M65 47H255M65 112H255" fill="none" stroke={ink} opacity=".32" strokeWidth="2" />
    {[65,255].map((x,i) => <g key={x}>
      <path d={`M${x} 47v65`} stroke={ink} opacity=".4" strokeDasharray="4 4" />
      <text x={x} y="37">{i ? 'published' : 'draft'}</text>
      <text x={x} y="131">{i ? 'channel' : 'test pane'}</text>
    </g>)}
    <path d={`M${65 + 190*a} 47L${255 - 190*b} 112`} stroke={hi} strokeWidth="2" strokeDasharray="5 3" />
    <g className={move} style={{ transform: 'translateX(' + (65 + 190*a) + 'px)' }}>
      <rect x="-7" y="40" width="14" height="14" rx="2" fill={hi} />
    </g>
    <g className={move} style={{ transform: 'translateX(' + (255 - 190*b) + 'px)' }}>
      <circle cy="112" r="7" fill={hi} />
    </g>
    <text x="160" y="148">reply observed</text>
  </>;
}

function Channels({ a, b }: Switches) {
  return <>
    <text x="200" y="22">one block per line</text>
    {['stdout','stderr'].map((name,i) => <g key={name} transform={`translate(0 ${52 + i * 57})`}>
      <text x="12" y="5" textAnchor="start">{name}</text>
      <path d="M77 -20H308M77 20H308" stroke={ink} opacity=".32" />
    </g>)}
    <g className={move} style={{ transform: 'translateY(' + 57*a + 'px)' }}>
      <rect x="82" y="37" width="65" height="30" rx="5" fill="none" stroke={ink} strokeDasharray="4 2" />
      <text x="114" y="57">note</text>
    </g>
    <rect x="154" y="37" width="149" height="30" rx="5" fill={hi} opacity=".18" />
    {b ? <>
      <path d="M187 37V67 M271 37V67" stroke={hi} strokeWidth="3" />
      <text x="171" y="57">{'{'}</text><text x="229" y="57">fields</text><text x="287" y="57">{'}'}</text>
    </> : <text x="228" y="57" fontWeight="bold">JSON-RPC</text>}
  </>;
}

function Instructions({ a, b }: Switches) {
  return <>
    <path d="M160 12V138" stroke={ink} strokeDasharray="4 4" opacity=".35" />
    {[a,b].map((on,i) => <g key={i} transform={`translate(${80 + 160*i} 0)`}>
      <text y="23">{i ? 'system message' : 'project file'}</text>
      <path d="M-22 33H11L22 44V68H-22ZM11 33V44H22" fill="none" stroke={ink} opacity=".6" />
      {on ? <path d="M-14 43H4 M-14 51H13 M-14 59H4" stroke={hi} strokeWidth="3" />
        : <text y="57">?</text>}
      <path d="M0 69V109" stroke={on ? hi : ink} opacity={on ? 1 : .32} strokeDasharray={on ? undefined : '4 4'} />
      <g className={move} style={{ transform: 'translateY(' + (on ? 106 : 73) + 'px)' }}>
        <circle r="5" fill={on ? hi : ink} />
      </g>
      <text y="133" fontWeight={on ? 700 : 400}>{i ? 'API app' : 'Claude Code'}</text>
    </g>)}
  </>;
}

function Policy({ a, b }: Switches) {
  return <>
    <rect x="13" y="12" width="294" height="37" rx="7" fill={hi} opacity=".13" />
    <text x="160" y="36" fontWeight="bold">“returns are free”</text>
    <path d="M160 49V59H78V76M160 59H242V76" fill="none" stroke={ink} opacity=".6" />
    <text x="78" y="91">source</text><text x="242" y="91">passage</text>
    {['blog','guide','allowed','free'].map((word,i) =>
      <text key={word} x={40 + i*80} y="130" fontWeight={i === a || i === 2+b ? 700 : 400}>{word}</text>)}
    <path d="M160 77V140" stroke={ink} opacity=".25" />
    {[a,b].map((on,i) => <g key={i} transform={`translate(${40+i*160} 0)`}>
      <rect x="-35" y="106" width="70" height="34" rx="8" fill="none" stroke={hi} strokeWidth="2"
        className={move} style={{ transform: 'translateX(' + (on * 80) + 'px)' }} />
    </g>)}
  </>;
}

const scenes: Record<string, (p: Switches) => React.JSX.Element> = {
  'exam-mcp': Fare, 'exam-copilot': Branch, 'tech-review-scope': Review,
  'tech-session-scope': Language, 'tech-release': Release, 'applied-mcp-transport': Channels,
  'applied-instruction-scope': Instructions, 'applied-policy-sources': Policy,
};

export function AiScene({ id, a, b }: { id: string; a: number; b: number }) {
  const Scene = scenes[id];
  const model = aiModels[id];
  if (!Scene || model?.kind !== 'gate') return null;
  return <svg className="w-full rounded-xl bg-bg-base" viewBox="0 0 320 156" fill={ink} fontSize="14"
    textAnchor="middle" role="img" aria-label={model.a[1 + a] + ' · ' + model.b[1 + b] + ' · ' + model.results[a * 2 + b][0]}>
    <Scene a={a} b={b} />
  </svg>;
}
