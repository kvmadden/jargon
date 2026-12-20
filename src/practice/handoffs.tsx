import { useId, useState } from 'react';

const frame = 'min-w-0 space-y-3 rounded-lg bg-bg-base p-3 text-sm leading-relaxed sm:p-4';
const toggle = 'flex min-h-[44px] cursor-pointer items-center gap-2';
const box = 'h-[20px] w-[20px] shrink-0 accent-accent-jargon-hi';

// One scale for all runs, including pickups beyond the 72-hour measurement window.
const x = (hours: number) => 10 + hours * 3;

export function AccessModel() {
  const [review, setReview] = useState(24);
  const [pickup, setPickup] = useState(false);
  const stripe = useId();
  const approved = 4 + review;
  const paid = approved + 2;
  const end = pickup ? paid + 12 : 72;
  const within = pickup && end <= 72;
  const result = pickup ? 'Pickup at hour ' + end : 'Still waiting at hour 72';
  const intervals = [
    { label: 'Prepare request', from: 0, to: 4, fill: 'currentColor' },
    { label: 'Plan review', from: 4, to: approved, fill: 'var(--accent-jargon-hi)' },
    { label: 'Rebill', from: approved, to: paid, fill: 'currentColor' },
    { label: 'Wait after payment', from: paid, to: end, fill: 'url(#' + stripe + ')' },
  ];
  return <section className={frame} aria-label="inhaler access model">
    <h3 className="text-lg font-semibold">can faster approval solve a $96 copay?</h3>
    <p>Shorten the review. Then try a pickup and find the longest review that still meets the 72-hour target.</p>
    <label className="block font-semibold tabular-nums">
      Plan review · {review} h
      <input className="block min-h-[44px] w-full accent-accent-jargon-hi" type="range"
        aria-label="Plan review in hours" aria-valuetext={review + ' hours'} min={2} max={66} step={2}
        value={review} onChange={event => setReview(Number(event.target.value))} />
    </label>
    <label className={toggle}>
      <input type="checkbox" className={box} checked={pickup} onChange={event => setPickup(event.target.checked)} />
      Confirm pickup 12 hours after payment
    </label>
    <p className="text-xs text-text-secondary">Illustration only. Assume the patient either resolves the cost barrier and picks up 12 hours after the claim pays, or is still waiting at hour 72.</p>
    <figure>
      <figcaption className="font-semibold">hours since rejection</figcaption>
      <svg viewBox="0 0 272 61" role="img" className="block w-full"
        aria-label={intervals.map(i => i.label + ' from hour ' + i.from + ' to ' + i.to).join('. ') +
          '. Dashed cutoff at hour 72. ' + result + '.'}>
        <defs>
          <pattern id={stripe} width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M-1 1L1 -1M0 5L5 0M4 6L6 4" stroke="currentColor" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect x="10" y="10" width="252" height="20" rx="2" fill="currentColor" opacity=".08" />
        {intervals.map(i => <rect key={i.label} x={x(i.from)} width={x(i.to) - x(i.from)} y="10" height="20"
          fill={i.fill} stroke="var(--bg-base)" strokeWidth="1" />)}
        <path d={'M' + x(72) + ' 1v36'} stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
        {[0, 24, 48, 72, 84].map(n => <g key={n}>
          <path d={'M' + x(n) + ' 31v5'} stroke="currentColor" />
          <text x={x(n)} y="53" textAnchor="middle" fontSize="16" fontWeight={n === 72 ? 700 : 400} fill="currentColor">{n}</text>
        </g>)}
      </svg>
      <dl className="space-y-1 tabular-nums">
        {intervals.map(i => <div key={i.label} className="flex justify-between gap-2">
          <dt>{i.label}</dt><dd className="shrink-0">{i.from}–{i.to} h</dd>
        </div>)}
      </dl>
    </figure>
    <output aria-live="polite" className="block space-y-1 border-t border-border-default pt-2 tabular-nums">
      <strong className="block">{result} · {end - paid} h after payment</strong>
      <span className="block">Approval · 1 of 1 at hour {approved}</span>
      <span className="block">Pickup by 72 h · {within ? 1 : 0} of 1</span>
      <span className="block">{!pickup ? 'The claim paid. Keep the case open and follow up on cost.' :
        end > 72 ? 'Pickup came ' + (end - 72) + ' h late. It falls outside the measure.' :
        end === 72 ? 'Exactly on time. Four hours to submit, two to rebill and twelve to pickup leave 54 hours for review.' :
        'Pickup beat the deadline by ' + (72 - end) + ' h. Only verified pickup counts toward access.'}</span>
    </output>
  </section>;
}

export function SafetyModel() {
  const [scenario, setScenario] = useState('lost');
  const [verify, setVerify] = useState(false);
  const [absent, setAbsent] = useState(false);
  const delivered = scenario !== 'lost';
  const receipt = scenario === 'confirmed';
  const owner = absent ? 'backup coordinator' : 'on-duty coordinator';
  const steps = [
    ['Sent', true],
    [delivered ? 'Arrived' : 'Lost', delivered],
    [receipt ? 'Receipt' : 'No receipt', receipt],
  ] as const;
  return <section className={frame} aria-label="referral handoff model">
    <h3 className="text-lg font-semibold">who catches a missing referral?</h3>
    <p>Lose the referral. Add a receipt check, then take the coordinator off duty. Who still sees the task?</p>
    <label className="block font-semibold">Test event
      <select value={scenario} onChange={e => setScenario(e.target.value)}
        className="mt-1 block min-h-[44px] w-full min-w-0 rounded-lg border border-border-default bg-surface-card px-2 text-base text-text-primary">
        <option value="lost">Referral lost</option>
        <option value="missing">Receipt lost</option>
        <option value="confirmed">Receipt confirmed</option>
      </select>
    </label>
    <div>
      <label className={toggle}>
        <input type="checkbox" className={box} checked={verify} onChange={e => setVerify(e.target.checked)} />
        Require receipt to close
      </label>
      <label className={toggle}>
        <input type="checkbox" className={box} checked={absent} onChange={e => setAbsent(e.target.checked)} />
        Coordinator absent
      </label>
    </div>
    <figure>
      <figcaption className="mb-2 font-semibold">what actually happened</figcaption>
      <ol className="grid grid-cols-3 text-center">
        {steps.map(([name, ok], i) => <li key={i} className="relative min-w-0">
          {i > 0 && <span aria-hidden="true" className={'absolute top-4 border-t-2 ' +
            (ok ? 'border-accent-jargon-hi' : 'border-current border-dashed')}
            style={{ left: 'calc(-50% + 16px)', right: 'calc(50% + 16px)' }} />}
          <span aria-hidden="true" className={'mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full border-2 text-lg font-bold ' +
            (ok ? 'border-accent-jargon-hi bg-accent-jargon-lo' : 'border-current border-dashed')}>{ok ? '✓' : '×'}</span>
          {name}
        </li>)}
      </ol>
    </figure>
    <p className="text-xs text-text-secondary">Illustration only. The sender sees sent and receipt events. A backup covers absences. The team escalates open referrals at 30 minutes.</p>
    <output aria-live="polite" className="block space-y-1 border-t border-border-default pt-2">
      <strong className="block">{!verify ? 'Closed when sent' : receipt ? 'Closed on receipt' : 'Open at 30 minutes'}</strong>
      <span className="block">{receipt
        ? (verify ? 'The pharmacy confirms receipt and owns follow-up. Verify patient access separately.' :
          'The receipt came through this time. Try losing it to see what this rule hides.')
        : !verify
          ? 'No task reaches the ' + owner + '. The sender has no proof of delivery. Require receipt and try again.'
          : 'The ' + owner + ' escalates now and calls the pharmacy. ' + (delivered
            ? 'It has the referral. Document confirmation and avoid a duplicate.'
            : 'It has no referral. Arrange a new handoff and confirm receipt.')}</span>
    </output>
  </section>;
}
