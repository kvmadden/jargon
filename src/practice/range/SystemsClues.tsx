import type { ReactNode } from 'react';

const ink = 'currentColor';
const color = 'var(--accent-jargon-hi)';
const shell = (label: string, plot: ReactNode) => <svg className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base"
  role="img" aria-label={label} viewBox="0 0 300 88" fontSize="14" textAnchor="middle" fill={ink}>{plot}</svg>;

function sequence(top: string[], bottom: string[]) {
  return shell(top.map((t,i) => t + ' ' + bottom[i]).join(', '), <>
    <path d="M44 42H255 M92 38l5 4-5 4M198 38l5 4-5 4" fill="none" stroke={ink}/>
    {top.map((t,i) => <g key={i} transform={'translate(' + (44 + 106*i) + ' 42)'}>
      <circle r="5" fill={color} />
      <text y="-15">{t}</text><text y="26" fontWeight="600">{bottom[i]}</text>
    </g>)}
  </>);
}

function fork(source: string, top: string, bottom: string, join = false) {
  return shell([source,top,bottom].join(' · '), <>
    <text x="63" y="49">{source}</text>
    <path d="M118 44 C144 44 122 20 155 20 M118 44 C144 44 122 68 155 68" fill="none" stroke={color} strokeWidth="2"/>
    {join ? <path d="M125 39L118 44L125 49" stroke={ink} fill="none"/> : <circle cx="118" cy="44" r="4" fill={ink}/>}
    {[top, bottom].map((t,i) => <g key={i} transform={'translate(155 ' + (20+i*48) + ')'}>
      <circle r="4" fill={color}/><text x="11" y="5" textAnchor="start">{t}</text>
    </g>)}
  </>);
}

export function SystemsClues({topic}: {topic: string}) {
  switch (topic) {
    case 'exam-health-it':
      return shell('Last record at 08:42, stop at 09:00, service resumes at 09:24.', <>
        <path d="M34 43H133" stroke={color} strokeWidth="5" strokeDasharray="4 3" />
        <path d="M133 43H265" stroke={ink} strokeWidth="5"/>
        {['08:42','09:00','09:24'].map((t,i) => <g key={t} transform={'translate(' + [34,133,265][i] + ' 43)'}>
          <text y="-17">{t}</text><circle r="5"/><text y="27">{['record','stop','back'][i]}</text>
        </g>)}
      </>);
    case 'systems-delivery': return fork('file layout', 'intake A', 'intake B');
    case 'systems-cutover':
      return shell('A scores 95 with one lost flag. B scores 87 with all mandatory checks passed.', <>
        {[95,87].map((n,i) => <g key={n} transform={'translate(0 ' + (24+i*40) + ')'}>
          <text x="15" y="5">{i ? 'B' : 'A'}</text>
          <path d={'M31 0h' + n * 1.08} stroke={color} strokeWidth="12" />
          <text x="154" y="5">{n}</text>
          <text x="181" y="5" textAnchor="start">{i ? 'all checks pass' : 'one flag lost'}</text>
        </g>)}
      </>);
    case 'systems-access': return fork('reviewer', 'read assigned', 'add a finding');
    case 'systems-sign-in': return fork('one login', 'A · schedule', 'B · view only');
    case 'systems-authorization': return sequence(['clinic','payer','approval'],['order','rule?','needed?']);
    case 'interop-site-pilot':
      return shell('Site A uses one line. Site B divides work by language.', <>
        <path d="M62 23H277M62 61H141Q151 61 161 48H277M141 61Q151 61 161 74H277" stroke={ink} fill="none" opacity=".6"/>
        <text x="32" y="28">one</text><text x="32" y="66">split</text>
        {[23,48,74].map(y => <g key={y}>{[182,202,222,242,262].map(x =>
          <circle key={x} cx={x} cy={y} r="5" fill={y===74?ink:color}/>)}</g>)}
      </>);
    case 'interop-access-review': return fork('one person', 'staff · prepare', 'manager · sign');
    case 'interop-decision-clock': return sequence(['created','sent','received'],['08:00','09:10','09:25']);
    case 'delivery': return sequence(['due','missing','rehearsal'],['12:00','12:10','evening']);
    case 'decision':
      return shell('A five-minute meeting can authorize just one more week.', <>
        <circle cx="42" cy="42" r="27" fill="none" stroke={ink}/>
        <path d="M42 15A27 27 0 0 1 55.5 18.6L42 42Z" fill={color} />
        <text x="42" y="55">5 min</text>
        <text x="190" y="26">one more week</text>
        {Array.from({length:7},(_,i) => <rect x={102+i*26} key={i} y="40" width="20" height="23" rx="3" stroke={color} fill="none"/>)}
      </>);
    case 'fairness': return fork('same skip', 'A · no delay', 'B · delay');
    case 'speed': return fork('shorter script', 'throughput ↑', 'clarity ?');
    case 'tracer': return sequence(['ordered','completed','signed'],['consult','report?','if present']);
    case 'charter': return fork('pilot', 'evening clinics', 'fixed budget', true);
    case 'timeliness': return sequence(['oldest','this week','average'],['cases','closed','time ↑']);
    case 'voice': return sequence(['join','hang up','call back'],['queue','waiting','when?']);
    case 'mailing': return fork('same ID', 'system A · Jo', 'system B · Sam');
    case 'mix': return shell('Illustration of the shift toward the faster site. No rates supplied.', <>
      <text x="150" y="19">faster site’s share · illustration</text>
      {['before','after'].map((s,i) => <g key={s} transform={'translate(0 ' + (40+i*28) + ')'}>
        <text x="41" y="5">{s}</text>
        <path d="M80 0H283" strokeWidth="10" opacity=".22" stroke={ink}/>
        <path d={'M80 0h' + (55+94*i)} strokeWidth="10" stroke={color}/>
      </g>)}
    </>);
    default: return null;
  }
}
