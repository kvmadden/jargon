const accent = 'var(--accent-jargon-hi)';

function Book({ x }: { x: number }) {
  return <g transform={'translate(' + x + ' 28)'}>
    <path d="M0 -12Q-9 -18 -23 -15V13Q-10 10 0 16Q10 10 23 13V-15Q9 -18 0 -12V16" />
    <path d="M-17 -7l11 2m-11 5 11 2m12 -7 11 -2M6 2l11 -2" stroke={accent} />
  </g>;
}

function Person({ x, y }: { x: number; y: number }) {
  return <g transform={'translate(' + x + ' ' + y + ')'}>
    <circle cy="-6" r="5" />
    <path d="M-10 10Q-9 -1 0 -1T10 10" />
  </g>;
}

function clue(topic: string) {
  switch (topic) {
    case 'exam-mcp':
      return ['attach a particular audit handbook edition by URI', <>
        <Book x={72} />
        <path d="M107 28h30m38 0h34" strokeDasharray="3 5" />
        <path d="M146 32l12 -13a7 7 0 0 1 10 10l-14 14a10 10 0 0 1 -14 -14l16 -16m-10 19a3 3 0 0 0 4 4l13 -13" stroke={accent} />
        <path d="M214 45h60m-54 -5V12h48v28zm0 -21h48" />
        <text fill="currentColor" stroke="none" x="72" y="69">audit handbook</text><text fill="currentColor" stroke="none" x="155" y="69">URI</text><text fill="currentColor" stroke="none" x="244" y="69">app</text>
      </>] as const;
    case 'exam-copilot':
      return ['first test over 10 days for a reminder, then over 20 for escalation. case at 21 days.', <>
        <path d="M27 38H269M27 34v8m110 -8v8m110 -8v8" />
        <path d="M258 25v18" stroke={accent} strokeWidth="3" />
        <text fill={accent} stroke="none" x="258" y="18">day 21</text>
        <text fill="currentColor" stroke="none" x="95" y="20">test order</text><path d="M137 15h39l-5 -5m5 5 -5 5" />
        <text fill="currentColor" stroke="none" x="137" y="61">1 · over 10</text>
        <text fill="currentColor" stroke="none" x="137" y="78">reminder</text>
        <text fill="currentColor" stroke="none" x="247" y="61">2 · over 20</text>
        <text fill="currentColor" stroke="none" x="247" y="78">escalation</text>
      </>] as const;
    case 'tech-mcp-connections':
      return ['one desktop host simultaneously connected to calendar, catalog and map servers', <>
        <path d="M31 13h54v32H31zm27 32v9m-13 0h26" />
        <path d="M85 30h39l31 -15h32m-63 15 31 12h32m-63 -12 31 39h32" stroke={accent} />
        <text fill="currentColor" stroke="none" x="58" y="73">host</text>
        {['calendar','catalog','map'].map((name, i) => <g key={name} transform={'translate(195 ' + (15 + 27*i) + ')'}>
          <path d="M-6 -6H7V6H-6ZM-5 0H6" /><text fill="currentColor" stroke="none" x="17" y="5" textAnchor="start">{name}</text>
        </g>)}
      </>] as const;
    case 'tech-review-scope':
      return ['different reviewers, one repository, plain language for each review', <>
        {[26,54,82].map(x => <Person key={x} x={x} y={26} />)}
        <path d="M101 26h44m26 0h31" strokeDasharray="3 4" stroke={accent} />
        <path d="M147 15h11l5 5h9v17h-25zM210 13h71v24h-46l-8 7v-7h-17z" />
        <path d="M220 21h48m-48 8h30" stroke={accent} />
        <text fill="currentColor" stroke="none" x="54" y="65">reviewers</text><text fill="currentColor" stroke="none" x="157" y="65">one repo</text><text fill="currentColor" stroke="none" x="245" y="65">plain words</text>
      </>] as const;
    case 'tech-tool-loop':
      return ['model asks the client to count open tickets. no query has run.', <>
        <path d="M26 12h43v26H46l-9 6v-6H26zm8 9h23m-23 8h14M79 26h51l-6 -6m6 6 -6 6" />
        <path d="M141 13h30v22h-30zm-5 28h40" />
        <path d="M192 26h33" strokeDasharray="3 4" />
        <g stroke={accent}><circle cx="250" cy="26" r="15"/><path d="M250 18v9l6 3"/></g>
        <text fill="currentColor" stroke="none" x="47" y="64">count request</text><text fill="currentColor" stroke="none" x="156" y="64">client</text><text fill="currentColor" stroke="none" x="247" y="64">query idle</text>
      </>] as const;
    case 'tech-session-scope':
      return ['one chat. one pickup branch choice is needed across unrelated topics.', <>
        <path d="M11 26V10h94m90 0h94v16" strokeDasharray="4 4" />
        <text fill="currentColor" stroke="none" x="150" y="16">one chat</text>
        <path d="M71 52Q48 26 71 24Q94 26 71 52Z" stroke={accent} />
        <circle cx="71" cy="34" r="4" stroke={accent} />
        <path d="M103 39h52" strokeDasharray="3 4" />
        {[182,220,258].map(x => <path key={x} transform={'translate(' + x + ' 38)'} d="M-13 -10h26V7H0l-6 5V7h-7z" />)}
        <text fill="currentColor" stroke="none" x="71" y="73">pickup branch</text><text fill="currentColor" stroke="none" x="220" y="73">other topics</text>
      </>] as const;
    case 'tech-release':
      return ['cancellation guide, user confirmation and the booking to be changed', <>
        <Book x={43} />
        <g stroke={accent}><circle cx="149" cy="28" r="17" /><path d="M141 28l6 6 11 -13" /></g>
        <path d="M79 28h42m55 0h42" strokeDasharray="3 5" />
        <path d="M231 14h39v30h-39zm0 10h39m-31 -15v10m23 -10v10m-23 13h6m6 0h6" />
        <text fill="currentColor" stroke="none" x="43" y="68">guide</text><text fill="currentColor" stroke="none" x="149" y="68">user confirms</text><text fill="currentColor" stroke="none" x="250" y="68">booking</text>
      </>] as const;
    case 'applied-mcp-transport':
      return ['stdout carries the startup banner first and a valid JSON-RPC response second', <>
        <text fill="currentColor" stroke="none" x="45" y="48">stdout</text>
        <path d="M78 42h204l-7 -7m7 7 -7 7" />
        <path d="M123 31v17m103 -12v17" stroke={accent} strokeWidth="4" />
        <text fill="currentColor" stroke="none" x="123" y="22">startup banner</text><text fill="currentColor" stroke="none" x="221" y="71">JSON-RPC reply</text>
      </>] as const;
    case 'applied-instruction-scope':
      return ['currency example for one developer in one project, outside version control', <>
        <Person x={44} y={28} />
        <path d="M69 28h52m55 0h49" strokeDasharray="3 5" />
        <path d="M132 15h14l5 6h16v22h-35z" />
        <g stroke={accent}><ellipse cx="249" cy="19" rx="17" ry="6" /><path d="M232 19v18a17 6 0 0 0 34 0V19m-34 9a17 6 0 0 0 34 0" /></g>
        <text fill="currentColor" stroke="none" x="48" y="66">one person</text><text fill="currentColor" stroke="none" x="149" y="66">one project</text><text fill="currentColor" stroke="none" x="250" y="66">currency</text>
      </>] as const;
    case 'applied-holdout':
      return ['same 200 requests. first model 180 correct, second model 186 correct.', <>
        <text fill="currentColor" stroke="none" x="150" y="17">same 200 requests</text>
        {[180,186].map((n,i) => <g key={n} transform={'translate(0 ' + (38 + 28*i) + ')'}>
          <text fill="currentColor" stroke="none" x="53" y="5" textAnchor="end">{i ? 'after' : 'before'}</text>
          <path d="M61 0h150" opacity=".2" strokeWidth="10" strokeLinecap="butt" />
          <path d={'M61 0h' + n*.75} stroke={accent} strokeWidth="10" strokeLinecap="butt" />
          <text fill="currentColor" stroke="none" x="216" y="5" textAnchor="start">{n} correct</text>
        </g>)}
      </>] as const;
    case 'applied-parallel-results':
      return ['one request for room availability and price. both lookups completed.', <>
        <path d="M22 14h45v25H47l-8 7v-7H22zm9 9h28m-28 8h19" />
        <path d="M74 29h23l21 -11h14m-35 11 21 34h14" />
        <text fill="currentColor" stroke="none" x="44" y="66">request</text>
        {['availability','price'].map((label,i) => <g key={label} transform={'translate(0 ' + (18 + i*45) + ')'}>
          <text fill="currentColor" stroke="none" x="144" y="5" textAnchor="start">{label}</text>
          <circle cx="267" r="11" stroke={accent} /><path d="M261 0l5 5 7 -10" stroke={accent} />
        </g>)}
      </>] as const;
    case 'applied-policy-sources':
      return ['the approved handbook omits the deadline. the public website gives it.', <>
        <Book x={75} />
        <path d="M150 10v64" opacity=".3" />
        <g stroke={accent}><circle cx="226" cy="28" r="17" /><ellipse cx="226" cy="28" rx="8" ry="17" /><path d="M209 28h34" /></g>
        <text fill="currentColor" stroke="none" x="75" y="61">handbook</text><text fill="currentColor" stroke="none" x="75" y="78">no deadline</text>
        <text fill="currentColor" stroke="none" x="226" y="61">public website</text><text fill="currentColor" stroke="none" x="226" y="78">deadline listed</text>
      </>] as const;
    default:
      return null;
  }
}

export function AiClues({ topic }: { topic: string }) {
  const scene = clue(topic);
  if (!scene) return null;
  return <svg className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base" viewBox="0 0 300 86"
    role="img" aria-label={scene[0]} textAnchor="middle" fontSize="14" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    {scene[1]}
  </svg>;
}
