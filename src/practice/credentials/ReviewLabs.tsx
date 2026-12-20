import { useState } from 'react';
import { primary, quiet } from '../challenge';
import { aigpSources } from '../aigp/sources';
import { metric } from './references';

const small = 'text-sm text-text-secondary';
const source = 'inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi';
const card = 'rounded-lg border border-border-default bg-bg-base p-3';

const standards = [
  [
    '42001',
    'AI management system requirements',
    'An auditor asks how the company sets AI objectives, assigns owners and improves its AI program. Which standard supplies requirements for the audit?',
    'Look at the organization and its system of management. A certificate alone cannot tell you if a particular model performs well here.',
  ],
  [
    '42005',
    'AI system impact assessment',
    'Before the dispatch team rolls out a new route optimizer, a council wants to assess its effects on drivers, customers and communities. Which publication focuses on that task?',
    'Follow the impact of one system through its lifecycle. People outside the organization may also be affected.',
  ],
  [
    '22989',
    'AI terminology and concepts',
    'The purchase agreement uses “AI system” and “model” interchangeably. Where can both teams start to align on definitions?',
    'A shared vocabulary settles the scope of a term. It cannot certify an organization’s controls.',
  ],
  [
    '23894',
    'AI risk management guidance',
    'The risk lead wants practical guidance on incorporating AI-specific risk into the existing risk process. Which reference is the closest fit?',
    'Follow the risk process. This is guidance for managing AI risks, including how they are identified, analyzed and treated.',
  ],
  [
    '27001',
    'information security management',
    'The security team is auditing how the company manages the confidentiality, integrity and availability of its information. Which management-system standard fits?',
    'The management system here covers information security. Its scope is different from governing an AI program.',
  ],
] as const;
const sessions = [
  [3, 2, 1, 0, 4],
  [1, 0, 3, 4, 2],
];
const choices = [2, 3, 0, 4, 1];

function Standards() {
  const [reverse, setReverse] = useState(false);
  const [picks, setPicks] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const sequence = sessions[Number(reverse)]!;
  const target = sequence[index];
  const current = target === undefined ? null : standards[target];
  const selected = picks[index];
  function reset(mode: boolean) {
    setPicks([]);
    setIndex(0);
    setReverse(mode);
  }
  const code = current?.[0];
  const href =
    code === '27001' ? 'https://www.iso.org/standard/27001' : aigpSources.find((s) => s.id === 'iso-' + code)?.url;
  return (
    <div className="space-y-3 pb-3">
      <div className="flex flex-wrap gap-2">
        <button
          className={quiet}
          aria-pressed={!reverse}
          onClick={() => {
            if (reverse) reset(false);
          }}
        >
          case → number
        </button>
        <button
          className={quiet}
          aria-pressed={reverse}
          onClick={() => {
            if (!reverse) reset(true);
          }}
        >
          number → purpose
        </button>
      </div>
      <p className={small}>Five calls. Switching directions starts a new drill. Your exam score stays fixed.</p>
      {current ? (
        <div className={card + ' space-y-3'}>
          <p className={small}>{index + 1} of 5 · ISO/IEC</p>
          <p className="font-medium">{reverse ? 'What is ISO/IEC ' + code + ' for?' : current[2]}</p>
          <div className="flex flex-wrap gap-2">
            {choices.map((k) => (
              <button
                key={k}
                className={quiet + (selected !== undefined && k === target ? ' border-accent-jargon-hi' : '')}
                disabled={selected !== undefined}
                onClick={() => setPicks([...picks, k])}
              >
                {reverse ? standards[k]![1] : standards[k]![0]}
                {selected !== undefined && k === target ? ' ✓' : ''}
              </button>
            ))}
          </div>
          {selected !== undefined && (
            <section className="space-y-2" role="status">
              {selected !== target && (
                <p className={small}>
                  You chose {standards[selected]![0]} · {standards[selected]![1]}.
                </p>
              )}
              <p className="font-semibold">
                {code} · {current[1]}
              </p>
              <p>{current[3]}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <details>
                  <summary>Reference</summary>
                  <a className={source} href={href} target="_blank" rel="noreferrer">
                    ISO reference ↗
                  </a>
                </details>
                <button className={primary} onClick={() => setIndex(index + 1)}>
                  {index === 4 ? 'see recap' : 'next standard'} →
                </button>
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className={card + ' space-y-3'}>
          <p className="font-semibold">{sequence.filter((v, i) => v === picks[i]).length} of 5 correct</p>
          {sequence.map(
            (v, i) =>
              v !== picks[i] && (
                <p key={v}>
                  {standards[v]![0]} · {standards[v]![1]}
                </p>
              ),
          )}
          <button className={quiet} onClick={() => reset(!reverse)}>
            try the other direction
          </button>
        </div>
      )}
    </div>
  );
}

export function counts(rate: number) {
  const events = rate * 10;
  const trueAlerts = events * 0.9;
  const falseAlerts = (1000 - events) * 0.1;
  return {
    events,
    trueAlerts,
    falseAlerts,
    misses: events - trueAlerts,
    alerts: trueAlerts + falseAlerts,
    precision: trueAlerts / (trueAlerts + falseAlerts),
  };
}
const percent = (v: number) => (v * 100).toFixed(1) + '%';
function Fairness() {
  const [rate, setRate] = useState(5);
  const a = counts(30);
  const b = counts(rate);
  return (
    <div className="space-y-4 pb-3">
      <p>
        Two sites review 1,000 claims each. Both flag 90% of real billing errors and 10% of clean claims. That gives
        both sites 90% accuracy.
      </p>
      <p className="font-semibold">Of the alerts someone has to review, how many are real errors?</p>
      <label className="block">
        site B · claims with real errors <b>{rate}%</b>
        <input
          type="range"
          min="5"
          max="50"
          step="5"
          value={rate}
          aria-label="site B error prevalence"
          aria-valuetext={rate + ' percent'}
          className="block min-h-[44px] w-full"
          onChange={(event) => setRate(Number(event.target.value))}
        />
      </label>
      <div aria-live="polite" className="space-y-3">
        {[a, b].map((site, i) => (
          <div className={card + ' space-y-2'} key={i}>
            <div className="flex flex-wrap justify-between gap-2 font-semibold">
              <span>
                site {'AB'[i]} · {site.events} errors
              </span>
              <span>{percent(site.precision)} precision</span>
            </div>
            <progress max={1} value={site.precision} aria-label={'site ' + 'AB'[i] + ' precision'} />
            <p>
              {site.trueAlerts} real errors ÷ {site.alerts} alerts
            </p>
            <p className={small}>
              {site.falseAlerts} false alarms · {site.misses} errors missed
            </p>
          </div>
        ))}
        <p>
          {rate === 30
            ? 'Now both sites have the same base rate. With sensitivity and false-positive rate fixed, their precision matches.'
            : rate < 30
              ? 'Site B has fewer errors and more clean claims. False alarms take up a larger share of its review queue.'
              : 'Site B now has more real errors. A larger share of alerts identify a real problem.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={quiet} onClick={() => setRate(30)}>
          match site A
        </button>
        <button className={quiet} onClick={() => setRate(5)}>
          reset to 5%
        </button>
      </div>
      <p className={small}>
        For precision, start with alerts. For sensitivity, start with real errors. To assess fairness, ask who bears
        the cost of false alarms and missed errors. No single percentage settles that question.
      </p>
      <details>
        <summary>Reference</summary>
        <a className={source} href={metric} target="_blank" rel="noreferrer">
          definitions and formulas ↗
        </a>
      </details>
    </div>
  );
}

export function ReviewLabs() {
  return (
    <section aria-label="focused practice" className="rounded-xl border border-border-default bg-surface-card px-4">
      <details>
        <summary className="font-semibold">ISO standards · a five-question drill</summary>
        <Standards />
      </details>
      <details className="border-t border-border-default">
        <summary className="font-semibold">fairness · same accuracy, different burden</summary>
        <Fairness />
      </details>
    </section>
  );
}
