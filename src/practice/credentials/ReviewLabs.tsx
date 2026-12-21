import { useRef, useState } from 'react';
import { Check, RotateCcw, ChevronDown } from 'lucide-react';
import { showDecision } from '../Decision';
import { primary, quiet } from '../challenge';
import { iso } from './course-sources';
import { prefixExplanation, shortName, iecRole } from './publishers';
import { metric } from './references';

const small = 'text-sm text-text-secondary';
const source = 'inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi';
const card = 'rounded-lg border border-border-default bg-bg-base p-3';

const standards = [
  [
    '42001',
    'AI management system requirements',
    'A hospital has studied the effects of its triage tool. The auditor now asks for evidence of who approves AI use and how the hospital reviews its controls. Which standard sets those requirements?',
    'Check how an organization governs AI. In a hospital, that includes who can approve a tool and who reviews the controls.',
  ],
  [
    '42005',
    'AI system impact assessment',
    'A company has rules for approving AI projects. Its dispatch team must now document how one route planner could affect drivers and neighborhoods. Which guide fits?',
    'Trace the effects of one system. A route planner affects drivers and residents along the route, even if the residents never use it.',
  ],
  [
    '22989',
    'AI terminology and concepts',
    'An auditor says the contract covers the entire AI system. The vendor says it covers only the model. Which publication helps them agree on what those words mean?',
    'Start with a shared vocabulary. For example, a vendor and a buyer need to agree on what “AI system” means before they define the scope of a contract.',
  ],
  [
    '23894',
    'AI risk management guidance',
    'A bank has listed who could be harmed by a lending model. It now needs a way to rank, treat and monitor possible failures across its AI portfolio. Which guide fits?',
    'Decide which risks to address and how to manage them. A bank might rank failures across several models and check whether its controls work.',
  ],
  [
    '27001',
    'Information security management',
    'The audit covers AI tools and ordinary payroll software. Its scope is how the firm protects the confidentiality, integrity and availability of information. Which standard fits?',
    'Protecting information across all software points to 27001. For oversight of the AI program itself, use 42001.',
  ],
] as const;
const sessions = [
  [3, 2, 1, 0, 4],
  [1, 0, 3, 4, 2],
];
// Change the positions as well as the direction. A learner should not
// be able to match the two lists by remembering where an answer sat.
const byNumber = [2, 3, 4, 0, 1];
const byPurpose = [1, 0, 3, 2, 4];

function Standards() {
  const [reverse, setReverse] = useState(false);
  const [picks, setPicks] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const front = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLElement>(null);
  const sequence = sessions[Number(reverse)]!;
  const target = sequence[index];
  const current = target === undefined ? null : standards[target];
  const selected = picks[index];
  function reset(mode: boolean) {
    if (mode === reverse) return;
    setPicks([]);
    setIndex(0);
    setReverse(mode);
  }
  function advance() {
    setIndex(index + 1);
    requestAnimationFrame(() => showDecision(front.current));
  }
  return (
    <div className="jd-drill">
      <div className="jd-modes" role="group" aria-label="Drill direction">
        <button className={quiet} aria-pressed={!reverse} onClick={() => reset(false)}>
          Pick a number
        </button>
        <button className={quiet} aria-pressed={reverse} onClick={() => reset(true)}>
          Pick a purpose
        </button>
      </div>
      <p className={small}>Switching restarts the drill. Your exam score stays the same.</p>
      <div className={card + ' jd-file'} ref={front} tabIndex={-1}>
        {current ? (
          <>
            <p className="jd-position font-mono">
              ISO/IEC · {index + 1} of {sequence.length}
            </p>
            <p className="font-medium">{reverse ? 'What is ISO/IEC ' + current[0] + ' for?' : current[2]}</p>
            <div className={reverse ? 'jd-purposes' : 'jd-numbers'}>
              {(reverse ? byPurpose : byNumber).map((k) => (
                <button
                  key={k}
                  className={quiet}
                  data-result={
                    selected === undefined
                      ? undefined
                      : k === target
                        ? 'right'
                        : k === selected
                          ? 'miss'
                          : undefined
                  }
                  disabled={selected !== undefined}
                  onClick={() => {
                    setPicks([...picks, k]);
                    requestAnimationFrame(() => showDecision(result.current));
                  }}
                >
                  {standards[k]![reverse ? 1 : 0]}
                </button>
              ))}
            </div>
            {selected !== undefined && (
              <section ref={result} tabIndex={-1} className="jd-why" role="status">
                <p className="jd-outcome">
                  {selected === target ? (
                    <Check size={18} aria-hidden="true" />
                  ) : (
                    <RotateCcw size={16} aria-hidden="true" />
                  )}
                  {selected === target ? 'Correct' : 'Review this pair'}
                </p>
                {selected !== target && (
                  <p className={small}>
                    You chose {standards[selected]![0]} · {standards[selected]![1]}.
                  </p>
                )}
                <p className="font-semibold">
                  {current[0]} · {current[1]}
                </p>
                <p>{current[3]}</p>
                <button className={primary + ' w-full'} onClick={advance}>
                  {index === sequence.length - 1 ? 'see recap' : 'next standard'} →
                </button>
                <details>
                  <summary>Reference</summary>
                  <a className={source} href={iso(current[0])[1]} target="_blank" rel="noreferrer">
                    ISO reference ↗
                  </a>
                </details>
              </section>
            )}
          </>
        ) : (
          <>
            <p className="font-semibold">
              {sequence.filter((v, i) => v === picks[i]).length} of {sequence.length} correct
            </p>
            {sequence.map(
              (v, i) =>
                v !== picks[i] && (
                  <p key={v}>
                    {standards[v]![0]} · {standards[v]![1]}
                  </p>
                ),
            )}
            <button
              className={quiet}
              onClick={() => {
                reset(!reverse);
                requestAnimationFrame(() => showDecision(front.current));
              }}
            >
              try the other direction
            </button>
          </>
        )}
      </div>
      <details className="jd-names">
        <summary>What do ISO and IEC mean?</summary>
        <p>{prefixExplanation}</p>
        <p className={small}>
          {shortName} {iecRole}
        </p>
      </details>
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
        Two sites review 1,000 claims each. Both flag 90% of real billing errors and 10% of clean claims. That
        gives both sites 90% accuracy.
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
        For precision, start with alerts. For sensitivity, start with real errors. To assess fairness, ask who
        bears the cost of false alarms and missed errors. No single percentage settles that question.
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
    <section
      aria-label="focused practice"
      className="jd-labs rounded-xl border border-border-default bg-surface-card px-4"
    >
      <details>
        <summary className="jd-disclosure font-semibold">
          <span>ISO/IEC practice</span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <Standards />
      </details>
      <details className="border-t border-border-default">
        <summary className="jd-disclosure font-semibold">
          <span>Same accuracy, more false alarms</span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <Fairness />
      </details>
    </section>
  );
}
