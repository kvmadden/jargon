import { useState } from 'react';
import { Check } from './shared';

const accent = 'var(--accent-jargon-hi)';
const urban = [{ name: 'west', hours: 7, visits: 80 }, { name: 'east', hours: 5, visits: 58 }];
const rural = [{ name: 'lake', hours: 5, visits: 42 }, { name: 'hill', hours: 3, visits: 15 }];

function Sites({ label, list, choice, select }: {
  label: string; list: typeof urban; choice: number; select: (i: number) => void;
}) {
  return <fieldset className="min-w-0">
    <legend className="sr-only">{label}</legend>
    <div className="grid grid-cols-2 gap-2">
      {list.map(({ name, hours, visits }, i) =>
        <button type="button" key={name} aria-label={name + ' clinic'}
          aria-description={`${label}, ${hours} coach hours for ${visits} visits`}
          aria-pressed={choice === i} onClick={() => select(i)}
          className={'rounded-xl border p-2 text-center motion-safe:transition-colors ' +
            (choice === i ? 'border-accent-jargon-hi bg-accent-jargon/[0.14]' : 'border-border-default')}>
          <span className="block text-sm">{name} · {label}</span>
          <strong className="block tabular-nums">{visits} visits</strong>
          <span className="text-sm">{hours} hours</span>
        </button>)}
    </div>
  </fieldset>;
}

export function Charter() {
  const [city, setCity] = useState(0);
  const [country, setCountry] = useState(1);
  const hours = urban[city].hours + rural[country].hours;
  const visits = urban[city].visits + rural[country].visits;
  const remaining = 10 - hours;
  const message = remaining < 0 ? 'the coach needs two extra hours. which other pairing would fit?'
    : remaining > 0 ? 'two hours sit unused. can you reach more visits by changing one clinic?'
    : city === 0 ? 'the busiest urban clinic leaves just three hours for a rural partner.'
    : 'moving two coaching hours to the rural team gives up 22 urban visits and adds 27 rural visits.';
  return <>
    <p>one coach, ten hours. the board wants to test a new check-in process at one urban clinic and one rural clinic.
      tap a pair to see how many visits the pilot could reach this week.</p>
    <div className="rounded-xl bg-bg-base p-2">
      <Sites label="urban" list={urban} choice={city} select={setCity} />
      <svg className="block w-full" viewBox="0 0 264 104" fill="currentColor" fontSize="15" textAnchor="middle"
        role="img" aria-label={`${urban[city].name} and ${rural[country].name}, ${hours} of 10 hours for ${visits} visits`}>
        {[city, country].map((choice, i) => (
          <g key={i} transform={i ? 'translate(0 104) scale(1 -1)' : undefined} fill="none" stroke="currentColor">
            <path d="M64 0 V12 H200 V0 M132 12 V24" strokeDasharray="3 3" opacity=".4" />
            <path d="M64 0 V12 H132 V24" stroke={accent} strokeWidth="3" strokeLinejoin="round"
              className="motion-safe:transition-transform motion-safe:duration-300"
              style={{ transformOrigin: '132px 0', transform: choice ? 'scaleX(-1)' : 'scaleX(1)' }} />
          </g>
        ))}
        <rect x="49" y="24" width="166" height="56" rx="12" fill={accent} opacity=".13" />
        <text x="132" y="47" fontWeight="bold" fontSize="18">{visits} visits</text>
        <text x="132" y="68">{hours} / 10 hours</text>
      </svg>
      <Sites label="rural" list={rural} choice={country} select={setCountry} />
    </div>
    <p aria-live="polite"><strong>{visits} visits · {remaining < 0 ? 'over budget' : 'within budget'}.</strong> {message}</p>
    <Check question="which pair reaches the most visits while meeting the charter?" pass={city === 1 && country === 0}
      hint="try both pairs that use exactly ten hours. where do two extra hours buy more reach?"
      why="east and lake reach 100 visits. west and hill reach 95 with the same hours. the charter requires both settings. visits measure potential reach, so the board still needs evidence of better check-ins." />
  </>;
}
