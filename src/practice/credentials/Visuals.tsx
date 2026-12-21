import { useId, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CircleDot, ChevronLeft } from 'lucide-react';
import { PronounceButton } from '../../components/pronounce-button';
import { ReadFigure } from './ReadFigure';
import {
  claimReading,
  claims,
  groups,
  views,
  claimWalk,
  percent,
  filterExample,
  filterGroups,
  filterTotals,
} from './claims';
import './lesson-motion.css';
import './visuals.css';
import './claim-walk.css';

type SwitchProps = { name: string; value: number; options: readonly string[]; onChange: (i: number) => void };
export function Switch({ name, value, options, onChange }: SwitchProps) {
  return (
    <div className="jv-switch" role="group" aria-label={name}>
      {options.map((s, i) => (
        <button type="button" key={s} aria-pressed={i === value} onClick={() => onChange(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}

export function ClaimPlot({ errors = false }: { errors?: boolean }) {
  const desc = useId();
  const [step, tell] = useState<number | null>(null);
  const focus = step !== null && step < 3 ? groups[step]?.key : undefined;
  const story = claimReading(errors);
  const { falseAlarms, rows, caught, missed } = claims;
  const selected = views[+errors]!;
  return (
    <figure className="jv jv-cases" aria-describedby={desc}>
      <div className="jv-unit">1 mark = 1 claim. Count inside the box.</div>
      <div className={'jv-plot-title' + (errors ? ' jv-right' : '')} aria-hidden="true">
        {selected.base} {selected.short}
      </div>
      <svg
        viewBox="0 0 312 204"
        data-focus={focus}
        role="img"
        aria-label={selected.count + ' caught in a group of ' + selected.base + ' ' + selected.short}
        className="jv-matrix"
        data-count={errors ? 'errors' : 'flags'}
      >
        {Array.from({ length: falseAlarms + caught + missed }, (_, i) => {
          const type = i < falseAlarms ? 'alarm' : i < falseAlarms + caught ? 'hit' : 'miss';
          return (
            <g key={i} className={'jv-dot jv-' + type}>
              {Array.from({ length: rows }, (_, k) =>
                type === 'miss' ? (
                  <rect key={k} x={25 + i * 48} y={19 + k * 36} width={22} height={22} rx={4} />
                ) : (
                  <circle key={k} cx={36 + i * 48} cy={30 + k * 36} r={11} />
                ),
              )}
            </g>
          );
        })}
        <rect className="jv-window" y={9} x={9} width={246} height={186} rx={16} />
      </svg>
      <figcaption id={desc}>
        {groups.map((g, i) => (
          <button
            type="button"
            key={g.key}
            className={'jv-label-' + g.key}
            onClick={() => tell(step === i ? null : i)}
            aria-pressed={step === i}
            aria-label={'Explain ' + g.count + ' ' + g.label}
          >
            <b>
              <i aria-hidden="true" />
              {g.count}
            </b>{' '}
            {g.label}
          </button>
        ))}
      </figcaption>
      <ReadFigure step={step} change={tell} parts={story} />
    </figure>
  );
}

function MailFacts({ solved }: { solved: boolean }) {
  return (
    <div className={'jv-mail' + (solved ? ' solved' : '')}>
      <dl>
        {filterGroups.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ClaimTally({ screen }: { screen: number }) {
  const [detail, focus] = useState<{ screen: number; part: number | null } | null>(null);
  // Keep the same rows in the DOM for the comparison. A guide only belongs
  // to the current step, even when the learner comes back to it later.
  if (detail && detail.screen !== screen) focus(null);
  const part = detail?.screen === screen ? detail.part : null;
  const change = (next: number | null) => focus({ screen, part: next });
  const recall = screen === 2;
  const count = views[+recall]!;
  const caption = useId();
  const panelId = useId();
  return (
    <ReadFigure step={part} change={change} parts={claimReading(recall, true)} compact panelId={panelId}>
      {(toggle) => (
        <figure className="jv-tally" aria-labelledby={caption}>
          <figcaption id={caption}>
            {screen === 0 ? (
              '1 mark = 1 claim'
            ) : (
              <>
                <span>Count </span>
                {count.base}
                {recall ? ' errors' : ' flags'}
              </>
            )}
          </figcaption>
          {toggle}
          <div className="jv-tally-rows" data-recall={recall}>
            {groups.map(({ key, title, count: total }, i) => {
              const included = recall ? i > 0 : i < 2;
              return (
                <button
                  type="button"
                  key={key}
                  className="jv-tally-row"
                  data-included={included}
                  aria-label={
                    total + ' ' + title.toLowerCase() + (included ? ', counted' : ', excluded') + '. Explain'
                  }
                  aria-expanded={part === i}
                  aria-controls={panelId}
                  onClick={() => change(part === i ? null : i)}
                >
                  <strong>{total}</strong>
                  <span>{title}</span>
                  <svg viewBox="0 0 76 42" aria-hidden="true" focusable="false">
                    {Array.from({ length: total }, (_, n) => {
                      const x = 8 + (n % claims.rows) * 15;
                      const y = 21 + (Math.floor(n / claims.rows) - (total / claims.rows - 1) / 2) * 14;
                      return key === 'miss' ? (
                        <rect key={n} x={x - 4.5} y={y - 4.5} width="9" height="9" rx="1.5" />
                      ) : (
                        <circle
                          key={n}
                          cx={x}
                          cy={y}
                          r="4.7"
                          fill={key === 'hit' ? 'currentColor' : 'none'}
                        />
                      );
                    })}
                  </svg>
                </button>
              );
            })}
          </div>
        </figure>
      )}
    </ReadFigure>
  );
}

export function ClaimWalk({
  wide = false,
  step,
  setStep,
  onFinish,
}: {
  wide?: boolean;
  step: number;
  setStep: (n: number) => void;
  onFinish?: () => void;
}) {
  const s = claimWalk[step]!;
  const last = step === claimWalk.length - 1;
  const trial = step === 3;
  const [pick, select] = useState<number | null>(null);
  // Leaving the result or backing out of the question starts a fresh try.
  const [prior, setPrior] = useState(step);
  if (prior !== step) {
    setPrior(step);
    if (!last) select(null);
  }
  const body = last ? (filterTotals.find((option) => option.total === pick)?.feedback ?? s.body) : s.body;
  const promptId = useId();
  const readTotals = filterGroups.map(([label, count]) => label + ', ' + count + '. ').join('');
  const metric = step === 1 || step === 2 ? views[step - 1] : null;
  const companion = metric ? claimWalk[step === 1 ? 2 : 1] : undefined;
  const result = metric
    ? percent(metric.count, metric.base)
    : last
      ? percent(filterExample.spam, filterExample.blocked)
      : null;
  const heading = useRef<HTMLHeadingElement>(null);
  const move = (n: number) => {
    setStep(n);
    if (!wide) requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  return (
    <div className={'jv jv-walk' + (wide ? ' jv-wide' : '')} data-step={step}>
      <div className="jv-side">
        {!wide && (
          <div className="jv-mini-nav">
            <button type="button" disabled={!step} aria-label="Back" onClick={() => move(step - 1)}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <span>
              AIGP · {step + 1} / {claimWalk.length}
            </span>
          </div>
        )}
        <div className="jv-heading">
          <h3 ref={heading} tabIndex={-1}>
            {s.title}
          </h3>
          <PronounceButton
            key={step}
            className="jv-speak"
            label="Hear this example"
            text={
              s.title +
              '. ' +
              s.sub +
              ' ' +
              (result ? s.caption.replace('÷', 'divided by').replace('=', 'is') + ' ' + result + '. ' : '') +
              (trial ? readTotals + s.caption + ' ' + filterTotals.map((o) => o.total).join(', ') : body)
            }
          />
        </div>
        <p data-fit={last ? claimWalk[step - 1]?.sub : companion?.sub}>
          <span>{s.sub}</span>
        </p>
      </div>
      {step < 3 ? <ClaimTally screen={step} /> : <MailFacts solved={last} />}
      <div className="jv-foot">
        {trial ? (
          <div className="jv-choose" role="group" aria-labelledby={promptId}>
            <p id={promptId}>{s.caption}</p>
            <div>
              {filterTotals.map(({ total }) => (
                <button type="button" key={total} aria-pressed={pick === total} onClick={() => select(total)}>
                  <CircleDot size={15} aria-hidden="true" />
                  {total}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="jv-insight">
            <div className={'jv-equation' + (result ? ' jv-math' : '')}>
              <span>{s.caption}</span>
              {result && <b>{result}</b>}
            </div>
            <p data-fit={companion?.body}>
              <span>{body}</span>
            </p>
          </div>
        )}
        <div className="jv-next">
          <button
            type="button"
            className="jv-action"
            data-reveal={trial && pick === null}
            onClick={() => (last && onFinish ? onFinish() : move((step + 1) % claimWalk.length))}
          >
            {last && onFinish ? 'Finish example' : trial && pick !== null ? 'Check answer' : s.go}
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Denominator() {
  const [i, set] = useState(0);
  const v = views[i]!;
  return (
    <div className="jv">
      <Switch name="count claims by" value={i} options={['flags', 'actual errors']} onChange={set} />
      <ClaimPlot errors={!!i} />
      <div className="jv-equation" role="status">
        <span>
          {v.term} · {v.count}/{v.base}
        </span>
        <b>{percent(v.count, v.base)}</b>
      </div>
      <p>{v.cue}</p>
    </div>
  );
}

const editions = [
  ['22', '989', 'terminology', 'Agree on what the words mean.'],
  ['23', '894', 'risk guidance', 'Then identify and manage the risks.'],
  [
    '42',
    '001',
    'management system',
    'An organization can be audited against these AI management requirements.',
  ],
] as const;
export function EditionCue({ start = 0, embedded = false }: { start?: number; embedded?: boolean }) {
  const [current, set] = useState(start);
  const [covered, hide] = useState<'name' | 'code' | null>(null);
  const [lead, tail, name, explanation] = editions[current]!;
  const end = current === 2 ? '23' : lead;
  const masked = covered === 'code',
    reverse = covered === 'name',
    match = current < 2;
  return (
    <section className="jv jv-edition" aria-label="ISO edition clue">
      <Switch
        name="edition example"
        options={embedded ? ['Terms', 'Risk', 'Exception'] : ['first', 'next', 'exception']}
        value={current}
        onChange={(n) => {
          set(n);
          hide(null);
        }}
      />
      <div role="status">
        <div className="jv-edition-stage">
          <span className="jv-eyebrow">ISO/IEC</span>
          {masked ? (
            <div className="jv-edition-id jv-mask" aria-label="identifier hidden">
              •••••:••••
            </div>
          ) : (
            <div className={'jv-number' + (match ? ' matched' : '')} key={current}>
              <div className="jv-edition-id">
                <em>{lead}</em>
                {tail}
                <span>:</span>20<em>{end}</em>
              </div>
              {match ? (
                <svg className="jv-bridge" aria-hidden="true" viewBox="0 0 100 14">
                  <path d="M10 1 V3 Q10 11 20 11 H80 Q90 11 90 3 V1" />
                  <circle r="1.15" cx="10" cy="1.5" />
                  <circle r="1.15" cx="90" cy="1.5" />
                </svg>
              ) : (
                <div className="jv-no-pair">42 ≠ 23</div>
              )}
            </div>
          )}
        </div>
        {reverse ? (
          <p className="jv-mask">meaning hidden</p>
        ) : (
          <>
            <h4>{name}</h4>
            <p>{explanation}</p>
          </>
        )}
      </div>
      {covered ? (
        <button className="jv-action" type="button" onClick={() => hide(null)}>
          reveal {masked ? 'identifier' : 'meaning'}
        </button>
      ) : (
        <>
          <p className="jv-subtle">
            {match
              ? 'The first two digits match the last two digits of the year by coincidence.'
              : 'The number starts with 42. The edition year is 2023. The memory trick stops here.'}
          </p>
          {!embedded && (
            <div className="jv-actions">
              <button className="jv-quiet" type="button" onClick={() => hide('code')}>
                hide identifier
              </button>
              <button className="jv-quiet" type="button" onClick={() => hide('name')}>
                hide meaning
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

const papers = [
  [
    '42001',
    'requirements',
    'An auditor asks who is accountable.',
    ['policy', 'owners', 'audit'],
    'The organization runs an AI management system. Its certificate cannot establish the accuracy of one model.',
  ],
  [
    '23894',
    'guidance',
    'The team needs a way to handle AI risks.',
    ['identify', 'analyze', 'treat'],
    'Use AI risk management guidance. It explains how risk work fits into an organization’s existing process.',
  ],
  [
    '42005',
    'impact',
    'A claims model affects members and staff.',
    ['system', 'people', 'effects'],
    'Trace how one system affects people, groups and society. This document guides the impact assessment.',
  ],
] as const;
export function StandardsView({ start = 0 }: { start?: number }) {
  const [i, set] = useState(start);
  const [num, term, scene, path, answer] = papers[i]!;
  return (
    <section className="jv">
      <Switch name="review task" options={['audit', 'risk', 'impact']} value={i} onChange={set} />
      <div role="status" className="jv-stack">
        <p>{scene}</p>
        <div className="jv-paper" key={num}>
          <div className="jv-eyebrow">ISO/IEC</div>
          <div className="jv-glyph">{num}</div>
          <h4>{term}</h4>
          <div className="jv-ticks">
            {path.map((x, j) => (
              <span key={x}>
                <small>0{j + 1}</small>
                {x}
              </span>
            ))}
          </div>
        </div>
        <p>{answer}</p>
      </div>
    </section>
  );
}

function Range({
  name,
  n,
  change,
  sub,
  skip = false,
  step = 10,
  focus,
}: {
  name: string;
  n: number;
  change: (n: number) => void;
  sub: string;
  step?: number;
  skip?: boolean;
  focus?: boolean;
}) {
  const dollars = '$' + n.toLocaleString('en-US') + (n ? 'k' : '');
  return (
    <label className="jv-range" data-omit={skip} data-point={!!focus}>
      <span>
        <b>{name}</b> · {sub}
      </span>
      <output>{dollars}</output>
      <input
        type="range"
        min={0}
        max={120}
        step={step}
        value={n}
        aria-label={name}
        aria-valuetext={'$' + (n * 1000).toLocaleString('en-US') + ' · ' + sub}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}
export function EarnedValue({ focusPair = false }: { focusPair?: boolean } = {}) {
  const [ev, setEv] = useState(60),
    [ac, setAc] = useState(75),
    [pv, setPv] = useState(80);
  const [measure, set] = useState(0);
  const [step, read] = useState<number | null>(null);
  const showAll = !focusPair || step !== null;
  const source = measure ? pv : ac;
  const result = source > 0 ? ev / source : null;
  const n = ev / 10,
    planned = pv / 10;
  const caption =
    result === null
      ? 'No ratio yet.'
      : result === 1
        ? measure
          ? 'On schedule.'
          : 'On budget.'
        : measure
          ? result < 1
            ? 'Behind schedule.'
            : 'Ahead of schedule.'
          : result < 1
            ? 'Over budget.'
            : 'Under budget.';
  const detail =
    result === null
      ? 'The bottom number is zero. Raise ' + (measure ? 'planned value' : 'actual cost') + ' to compare.'
      : measure
        ? 'You finished ' + n + ' upgrades. The plan called for ' + planned + ' by now.'
        : 'Each $1 spent bought $' + result.toFixed(2) + ' of work at budget prices.';
  const name = measure ? 'Schedule performance index' : 'Cost performance index';
  const steps = [
    {
      title: 'Start with work done',
      body:
        'Each finished upgrade was budgeted at $10,000. ' +
        n +
        ' × $10,000 gives $' +
        (ev * 1000).toLocaleString('en-US') +
        ' of earned value (EV). This goes on top.',
    },
    {
      title: measure ? 'How much was due?' : 'What did it cost?',
      body: measure
        ? 'You planned to finish ' +
          planned +
          ' by now. Their combined budget of $' +
          (pv * 1000).toLocaleString('en-US') +
          ' is planned value (PV). It goes underneath.'
        : 'Your actual cost (AC) is the $' +
          (ac * 1000).toLocaleString('en-US') +
          ' you paid. This goes underneath when you compare cost.',
    },
    {
      title: 'The line means divide',
      body:
        result === null
          ? detail
          : ev +
            ' divided by ' +
            source +
            ' gives ' +
            result.toFixed(2) +
            ' to two decimal places. Both amounts use thousands of dollars. A score of 1 means the amounts match.',
    },
    {
      title: measure ? 'The schedule test' : 'The cost test',
      body: measure
        ? 'Slide actual cost. The schedule index stays put. It compares work done with work planned. It cannot tell you how many days you are behind.'
        : 'Slide actual cost until it matches earned value. When both amounts are positive and equal, you get exactly $1 of work per dollar spent.',
    },
  ];
  return (
    <section className="jv jv-earned">
      <Switch name="index to calculate" value={measure} options={['CPI · cost', 'SPI · schedule']} onChange={set} />
      <p className="jv-name">
        {name} ({measure ? 'SPI' : 'CPI'})
      </p>
      <div role="status" aria-atomic="true">
        <div className="jv-formula" aria-hidden="true" data-reading={step}>
          <span className="jv-fraction">
            <b>EV</b>
            <b>{measure ? 'PV' : 'AC'}</b>
          </span>
          <span>=</span>
          <span className="jv-fraction">
            <b>{ev}</b>
            <b>{source}</b>
          </span>
          <span className="jv-result">
            <span>=</span>
            <strong>{result === null ? 'n/a' : result.toFixed(2)}</strong>
          </span>
        </div>
        <span className="jv-sr">
          {name}. {ev} divided by {source}. {result === null ? 'Undefined.' : result.toFixed(2) + '.'}
        </span>
        <p className="jv-meaning">
          <b>{caption}</b> {detail}
        </p>
      </div>
      <ReadFigure step={step} change={read} parts={steps} name="formula" />
      <div className="jv-money">
        <Range name="EV · Earned value" sub={n + ' done'} n={ev} change={setEv} focus={step === 0} />
        {(showAll || !measure) && <Range
          name="AC · Actual cost"
          sub="spent"
          n={ac}
          change={setAc}
          step={5}
          skip={!!measure}
          focus={(step === 1 && !measure) || step === 3}
        />}
        {(showAll || !!measure) && <Range
          name="PV · Planned value"
          sub={planned + ' due'}
          n={pv}
          change={setPv}
          skip={!measure}
          focus={step === 1 && !!measure}
        />}
      </div>
      <div className="jv-actions">
        <p className="jv-subtle">k = thousand</p>
        <button
          className="jv-quiet"
          type="button"
          onClick={() => {
            setEv(60);
            setAc(75);
            setPv(80);
            read(null);
          }}
        >
          reset
        </button>
      </div>
    </section>
  );
}
export function PathLine({ children, back = false }: { children: ReactNode; back?: boolean }) {
  return <div className={'jv-path' + (back ? ' jv-back' : '')}>{children}</div>;
}
export function CauseView() {
  const [i, set] = useState(0);
  const [step, read] = useState<number | null>(null);
  const points = [
    {
      title: 'Start at the design',
      body: 'A clinic sends a referral. The new workflow sends it to a shared inbox. Nobody has missed a referral yet.',
    },
    {
      title: 'Find a possible failure',
      body: 'What if nobody owns that inbox? The referral could sit unread. This is a failure mode, one way the process could break.',
    },
    {
      title: 'Anticipate the effect',
      body: 'Someone could wait longer for care. Assign a backup and test the handoff before launch.',
    },
  ];
  const reverse = [
    {
      title: 'Start with a real delay',
      body: 'The referral sat unread for two days. Start with that event and reconstruct what happened.',
    },
    {
      title: 'Trace the handoff',
      body: 'The referral reached the shared inbox. The usual reviewer was away. How does the system cover absences?',
    },
    {
      title: 'Check the system',
      body: 'The queue had no backup owner. Verify that finding, look for other causes and test a safer handoff.',
    },
  ];
  return (
    <section className="jv">
      <Switch name="timing" value={i} options={['before rollout', 'after a miss']} onChange={set} />
      <div className="jv-stack" role="status">
        <p>
          {i
            ? 'A referral was delayed. Trace it backward.'
            : 'A clinic is designing a referral process. Look ahead.'}
        </p>
        <div className="jv-direction">
          {i ? 'Start on the right. Read toward the left.' : 'Start on the left. Read toward the right.'}
        </div>
        <PathLine key={i} back={!!i}>
          {['design', 'handoff', 'delay'].map((label, j) => (
            <span key={label} data-stop={step === (i ? 2 - j : j)}>
              {label}
            </span>
          ))}
        </PathLine>
        <div className="jv-equation">
          <span>{i ? 'look backward' : 'look ahead'}</span>
          <b>{i ? 'RCA' : 'FMEA'}</b>
        </div>
        <p>
          {i ? (
            <>
              <b>Root cause analysis.</b> What let the delay happen?
            </>
          ) : (
            <>
              <b>Failure mode and effects analysis.</b> Where could a referral get lost?
            </>
          )}
        </p>
      </div>
      <ReadFigure step={step} change={read} parts={i ? reverse : points} label="Trace one referral" />
    </section>
  );
}

const faxes = [
  [
    'fax tracker',
    'fax delivered',
    'no page count',
    'Delivery confirms the fax arrived. The member still can’t tell which pages to send again.',
  ],
  [
    'receipt',
    'fax delivered',
    'missing page 2',
    'Now the member can send page 2 on its own. Check whether that saves a second full submission.',
  ],
] as const;
export function FaxView() {
  const [i, set] = useState(0);
  const [name, message, record, why] = faxes[i]!;
  return (
    <section className="jv">
      <Switch name="what to build" value={i} options={['tracker', 'receipt']} onChange={set} />
      <div role="status" className="jv-stack">
        <div key={i} className="jv-slip">
          <div className="jv-eyebrow jv-stable" data-fit={faxes[1 - i]![0] + ' · request 07'}><span>{name} · request 07</span></div>
          <p>delivery status</p>
          <strong>{message}</strong>
          <p>page check</p>
          <strong className="jv-stable" data-fit={faxes[1 - i]![2]}><span>{record}</span></strong>
        </div>
        <p className="jv-stable" data-fit={faxes[1 - i]![3]}><span>{why}</span></p>
      </div>
    </section>
  );
}

// One fixed event log. The learner controls which timestamp starts the report.
export function WaitView({ initial = 0 }: { initial?: 0 | 20 } = {}) {
  const [start, set] = useState<number>(initial);
  const [step, read] = useState<number | null>(null);
  const final = 15;
  const span = 30,
    recorded = span - start;
  const timeline = (n: number) => '9:' + String(n).padStart(2, '0');
  return (
    <div className="jv jv-wait" data-reading={step}>
      <div className="jv-endpoints">
        <div>
          Request<b>9:00</b>
        </div>
        <div>
          Pickup<b>9:30</b>
        </div>
      </div>
      <div className="jv-waitplot" aria-hidden="true">
        <div>
          <strong>Actual wait</strong>
          <span>30 min</span>
        </div>
        <div className="jv-bar">
          <i />
        </div>
        <div>
          <strong>Reported wait</strong>
          <span>{recorded} min</span>
        </div>
        <div className="jv-bar">
          <i style={{ width: (100 * recorded) / span + '%' }} />
        </div>
      </div>
      <label className="jv-range">
        <span>Start the clock at</span>
        <b>{timeline(start)}</b>
        <input
          type="range"
          aria-label="Start the clock at"
          aria-valuetext={timeline(start)}
          min={0}
          max={25}
          step={5}
          value={start}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
      <p className="jv-subtle">
        The bars end at pickup.{' '}
        {start ? 'The gap on the left is uncounted time.' : 'Drag right to start counting later.'}
      </p>
      <ReadFigure
        step={step}
        change={read}
        parts={[
          {
            title: 'The whole wait',
            body: 'The request came in at 9:00. Pickup was at 9:30. The full bar always spans those 30 minutes.',
          },
          {
            title: 'What the report sees',
            body:
              'The lower bar starts at ' +
              timeline(start) +
              '. From there to pickup is ' +
              recorded +
              ' minutes. The report drops ' +
              start +
              ' minutes.',
          },
          {
            title: 'A fair comparison',
            body: 'Try 9:20, then 9:00. A report can hit a 15-minute target just by starting later. Compare stores only when their start and end rules match.',
          },
        ]}
      />
      <div role="status" aria-atomic="true" className="jv-verdict">
        <h4>
          Report {recorded <= final ? 'meets' : 'misses'} the {final}-minute target
        </h4>
        <p>
          {start === 0
            ? 'The report includes all 30 minutes the customer waited.'
            : 'It leaves out ' + start + ' minutes. The person waited 30 minutes.'}
        </p>
      </div>
      <div className="jv-actions">
        <button className="jv-quiet" type="button" onClick={() => set(start === 0 ? 20 : 0)}>
          {start === 0 ? 'Start at 9:20' : 'Start at 9:00'}
        </button>
      </div>
    </div>
  );
}
