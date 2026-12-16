const hi = 'var(--accent-jargon-hi)';
const ink = 'currentColor';

export function CodeClues({ topic }: { topic: string }) {
  let label;
  let scene;
  switch (topic) {
    case 'code-branch':
      label = 'initially main and pilot share A. commits B and C follow on pilot.';
      scene = <>
        <text x="68" y="20">main + pilot</text>
        <text x="68" y="80">at start</text>
        <text x="218" y="20" fill={hi}>on pilot</text>
        <path d="M85 48 H161 m-6 -5 6 5 -6 5 M195 48 H241 m-6 -5 6 5 -6 5" stroke={hi} fill="none" strokeWidth="2" />
        {[68, 178, 258].map((x, i) => <g key={x} fill={i ? hi : ink}>
          <circle cx={x} cy="48" r="16" stroke={i ? hi : ink} strokeWidth="2" fillOpacity=".11" />
          <text x={x} y="53" fontWeight="bold">{'ABC'[i]}</text>
        </g>)}
      </>;
      break;
    case 'code-review':
      label = 'the fix on the feature branch targets main. release is the intended first destination.';
      scene = <>
        <g strokeWidth="2" fill="none">
          <path d="M29 43 H99 C122 43 124 21 145 21 H207 m-6 -5 6 5 -6 5" stroke={ink} />
          <path d="M99 43 C122 43 124 65 145 65 H207" stroke={hi} strokeDasharray="5 3" />
          <path d="M201 60 l6 5 -6 5" stroke={hi} />
        </g>
        {[29, 60, 91].map(x => <circle key={x} cx={x} cy="43" r="5" />)}
        <text x="60" y="26">feature</text>
        <text x="60" y="69">fix</text>
        <text x="169" y="15">PR</text>
        <text x="250" y="26">main</text>
        <text x="169" y="57" fill={hi}>wanted</text>
        <text x="250" y="70" fill={hi}>release</text>
      </>;
      break;
    case 'code-api':
      label = 'reservation POST, timeout, then a decision five seconds later. same-key window is 24 hours.';
      scene = <>
        <path d="M35 39 H265" stroke={ink} strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="35" cy="39" r="6" />
        <g fill="none" stroke={ink} strokeWidth="2">
          <circle cx="131" cy="39" r="13" />
          <path d="M131 30 V39 l6 4" />
          <circle cx="71" cy="71" r="6" />
          <path d="M77 71 h14 v5 m-6 -5 v4" />
        </g>
        <text x="35" y="20">POST</text>
        <text x="131" y="20">timeout</text>
        <text x="258" y="20" fill={hi}>+5 sec</text>
        <circle cx="265" cy="39" r="12" fill={hi} />
        <text x="265" y="44" className="fill-bg-base" fontWeight="bold">?</text>
        <text x="167" y="76">key window · 24 h</text>
      </>;
      break;
    case 'code-data':
      label = 'three stores have two, one and zero matching sales rows respectively.';
      scene = <>
        <text x="43" y="23">store</text>
        <text x="43" y="66">sales</text>
        {[2, 1, 0].map((n, i) => <g key={i} transform={'translate(' + (106 + i * 74) + ' 0)'}>
          <path d="M-16 9 H16 L20 18 Q15 24 10 18 Q5 24 0 18 Q-5 24 -10 18 Q-15 24 -20 18 Z M-16 21 V36 H16 V21 M-5 36 V26 H5 V36"
            fill={ink} fillOpacity=".09" stroke={ink} strokeWidth="1.8" />
          {n ? Array.from({ length: n }, (_, j) => <g key={j} transform={'translate(' + ((2 * j - n + 1) * 12) + ' 60)'}>
            <path d="M-8 -12 H8 V11 L4 8 0 11 -4 8 -8 11 Z M-4 -6 H4 M-4 -1 H4" fill="none" stroke={hi} strokeWidth="1.8" />
          </g>) : <text x="0" y="66" fill={hi}>0</text>}
        </g>)}
      </>;
      break;
    case 'code-cache':
      label = 'cache at 9:00, source update at 9:02, customer at 9:06. lifetime ten minutes.';
      scene = <>
        <path d="M35 34 H275 M73 30 V38 M149 30 V38 M187 30 V38 M225 30 V38" fill="none" stroke={ink} opacity=".55" strokeWidth="1.75" />
        {['9:00', '9:02', '9:06'].map((time, i) => <g key={time} transform={'translate(' + [35, 111, 263][i] + ' 0)'} fill={i === 2 ? hi : ink}>
          <text x="0" y="21">{time}</text>
          <circle cy="34" r="5" />
          <text x="0" y="57">{['saved', 'changed', 'view'][i]}</text>
        </g>)}
        <text x="150" y="79">cache lifetime · 10 min</text>
      </>;
      break;
    case 'code-reliability':
      label = 'success target 99.9% across 200,000 eligible requests.';
      scene = <>
        <circle cx="55" cy="43" r="34" stroke={ink} strokeWidth="6" strokeOpacity=".13" fill="none" />
        <circle cx="55" cy="43" r="34" pathLength="100" strokeDasharray="99.9 0.1" transform="rotate(-90 55 43)" stroke={hi} strokeWidth="6" fill="none" />
        <text x="55" y="48" fontWeight="bold">99.9%</text>
        <text x="199" y="24" fill={hi}>success target</text>
        <text x="199" y="51" fontSize="22" fontWeight="bold">200,000</text>
        <text x="199" y="73">eligible requests</text>
      </>;
      break;
    case 'code-async':
      label = 'ninety queued jobs, twelve arriving and fifteen completed per minute.';
      scene = <>
        <text x="45" y="25">arrive</text>
        <text x="255" y="25">finish</text>
        <path d="M15 42 H78 l-7 -6 m7 6 -7 6 M222 42 H285 l-7 -6 m7 6 -7 6" stroke={ink} strokeWidth="2" fill="none" />
        <text x="45" y="68">12/min</text>
        <text x="255" y="68">15/min</text>
        {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={94 + (i % 15) * 8} cy={12 + Math.floor(i / 15) * 8} r="2.75" fill={hi} />)}
        <text x="150" y="76">90 queued</text>
      </>;
      break;
    case 'code-sprint':
      label = 'sprint goal of rescheduling a pickup competes with an optional color picker.';
      scene = <>
        <g stroke={ink} strokeWidth="2" fill="none">
          <path d="M44 32 H84 V59 H44 Z M44 40 H84 M53 28 V36 M75 28 V36 M51 50 H76 m-5 -5 5 5 -5 5" />
          <path d="M139 30 H161 M139 59 H161 M141 30 C141 43 159 46 159 59 M159 30 C159 43 141 46 141 59" />
          <path d="M226 58 C207 53 210 29 232 29 C249 29 258 41 251 49 C247 54 236 46 237 54 Q238 61 226 58 Z" />
        </g>
        {[[221,44], [227,37], [236,36], [244,41]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="3" fill={hi} />)}
        <text x="64" y="20" fill={hi}>sprint goal</text>
        <text x="235" y="20" fill={hi}>optional</text>
        <text x="66" y="79">move pickup</text>
        <text x="235" y="79">color picker</text>
      </>;
      break;
    default:
      return null;
  }
  return <svg viewBox="0 0 300 86" role="img" aria-label={label} fontSize="15" textAnchor="middle"
    className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base" fill={ink}>
    {scene}
  </svg>;
}
