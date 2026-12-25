import { useState } from 'react';
import { careIds } from './study-path';
import { Link } from 'react-router-dom';

// The seven-week course is applied practice, not a coverage claim for the CPHQ exam.
// Counts come from the NAHQ 2026 U.S. candidate handbook, detailed content outline.
export const cphqDomains = [
  { name: 'Quality Leadership and Integration', items: 19, weeks: [7], practice: 'committee recommendation and accountable owner', remaining: 'study lesson cphq-leadership covers culture and stakeholder engagement' },
  { name: 'Performance and Process Improvement', items: 27, weeks: [4, 5, 6], practice: 'PDSA, run-chart decisions and FMEA', remaining: 'study lesson cphq-methods covers Lean, Six Sigma, teams and change' },
  { name: 'Population Health and Care Transitions', items: 11, weeks: [4], practice: 'discharge access and transportation stratification', remaining: 'study lesson cphq-population covers prevention and disease management' },
  { name: 'Health Data Analytics', items: 26, weeks: [1, 3, 5, 7], practice: 'denominators, PDC, variation and comparisons', remaining: 'study lesson cphq-analytics covers sampling, validation and inference' },
  { name: 'Patient Safety', items: 18, weeks: [6], practice: 'a near miss, just culture, RCA² and FMEA', remaining: 'study lesson cphq-safety covers reporting, human factors and HRO' },
  { name: 'Quality Review and Accountability', items: 16, weeks: [2, 3], practice: 'access conditions and a Part D quality measure', remaining: 'study lesson cphq-review covers documentation and patient experience' },
  { name: 'Regulatory and Accreditation', items: 8, weeks: [], practice: 'study lesson cphq-regulatory', remaining: 'no seven-week case; study lesson covers accreditation and survey readiness' },
] as const;

export const cphqScoredItems = cphqDomains.reduce((sum, domain) => sum + domain.items, 0);

// one fictional day. the middle receipt exists only in the receiving team's log.
const unlisted = { sent: '13:20', receipt: '13:31', inReport: false };
const referrals = [
  { sent: '08:00', receipt: '08:12', inReport: true },
  unlisted,
  { sent: '19:00', receipt: '19:08', inReport: true },
];
type TraceStep = 'trace' | 'missed' | 'verify' | 'reset';

function matchSummary(verified: boolean) {
  const count = referrals.filter(row => row.inReport || verified).length;
  return `${count} of ${referrals.length} matched`;
}

function ReferralSample({ decision, setDecision }: { decision: TraceStep; setDecision: (step: TraceStep) => void }) {
  const verified = decision === 'verify';
  const rows = referrals.map(row => ({ sent: row.sent, receipt: row.inReport || verified ? row.receipt : null }));
  return <section aria-label="referral sample" className="max-w-md space-y-3 rounded-lg bg-bg-base p-3">
    <table className="w-full text-left">
      <caption className="pb-2 text-left">
        <span className="block text-text-secondary">{verified ? 'report + receiving log' : 'outgoing report'} · one day</span>
        <strong className="text-lg tabular-nums">{matchSummary(verified)}</strong>
      </caption>
      <thead className="text-text-secondary">
        <tr><th scope="col">sent</th><th scope="col"><span className="sr-only">match</span></th>
          <th scope="col" className="text-right">receipt</th></tr>
      </thead>
      <tbody className="font-mono tabular-nums">
        {rows.map(({ sent, receipt }) =>
          <tr key={sent}>
            <th scope="row" className="py-2 font-normal">{sent}</th>
            <td className="w-full px-2">
              <span className="sr-only">{receipt ? 'matched' : 'unconfirmed'}</span>
              <span aria-hidden="true" className="flex items-center text-accent-jargon-hi">
                <span className="h-2 w-2 rounded-full bg-current" />
                <span className={receipt ? 'flex-1 border-t-2 border-current' : 'flex-1 border-t-2 border-current border-dashed'} />
                <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="10" cy="10" r="9" />
                  <path strokeLinecap="round" strokeLinejoin="round" d={receipt
                    ? 'M5.5 10l3 3 6-6' : 'M7 7a3 3 0 1 1 4 3q-1 .5-1 1.5M10 15h.01'} />
                </svg>
              </span>
            </td>
            <td className="min-w-[7ch] py-2 text-right">{receipt ?? 'missing'}</td>
          </tr>)}
      </tbody>
    </table>
    <p className="font-semibold">{verified ? 'What can you say about care now?' : `What would you do about the ${unlisted.sent} referral?`}</p>
    <div>
      {decision === 'missed' && <p>The report has a gap. You cannot tell whether care took place. Check the other team’s record.</p>}
      {verified && <p>The receiving team logged the receipt at {unlisted.receipt}. Every referral in this sample has an acknowledgment. That doesn’t prove a visit happened. Ask the report owner to check the omission, then review a fresh sample.</p>}
    </div>
    <div className="flex flex-wrap gap-2">
      {!verified && <button type="button" aria-pressed={decision === 'missed'} onClick={() => setDecision('missed')}
        className="min-h-[44px] rounded-lg border border-border-default px-3 font-semibold aria-pressed:underline underline-offset-4">
        report missed care
      </button>}
      <button type="button" onClick={() => setDecision(verified ? 'reset' : 'verify')}
        className="min-h-[44px] rounded-lg border border-border-default px-3 font-semibold text-accent-jargon-hi">
        {verified ? 'show the original report' : 'check the receiving log'}
      </button>
    </div>
  </section>;
}

function SurveyDecision() {
  const [choice, setChoice] = useState<'policy' | TraceStep>();
  const tracing = choice !== undefined && choice !== 'policy';
  return <fieldset className="mt-3 min-w-0 space-y-2">
    <legend className="font-semibold">Try a survey decision · fictional, unscored</legend>
    <p>A discharge policy requires the receiving team to acknowledge each referral. What would show whether the process works?</p>
    <div className="flex flex-wrap gap-2">
      {(['policy', 'trace'] as const).map(option =>
        <button key={option} type="button" aria-pressed={option === 'trace' ? tracing : choice === option} onClick={() => setChoice(option)}
          className="min-h-[44px] rounded-lg border border-border-default px-3 font-semibold aria-pressed:bg-accent-jargon-lo aria-pressed:underline underline-offset-4">
          {option === 'policy' ? 'send the signed policy' : 'trace recent handoffs'}
        </button>)}
    </div>
    <p role="status" aria-live="polite" aria-atomic="true" className={tracing && choice !== 'trace' ? 'sr-only' : undefined}>
      {choice === 'policy' && 'A signature shows approval. It tells you little about actual handoffs. Try a sample across shifts.'}
      {choice === 'trace' && 'Match each referral to an acknowledgment. Look for the missing receipt.'}
      {choice === 'missed' && 'A missing receipt leaves the visit unconfirmed. Check the receiving log.'}
      {choice === 'verify' && `Receipt found at ${unlisted.receipt}. ${matchSummary(true)}. Acknowledgment alone cannot confirm a visit.`}
      {choice === 'reset' && `Original report restored. ${matchSummary(false)}.`}
    </p>
    {tracing && <ReferralSample decision={choice} setDecision={setChoice} />}
  </fieldset>;
}

export function CphqOutline() {
  return <details className="mt-6 rounded-xl border border-border-default bg-surface-card px-4 sm:px-6">
    <summary className="min-h-[52px] cursor-pointer py-4 text-sm font-semibold text-accent-jargon-hi">
      CPHQ exam scope · what these seven weeks do and do not cover
    </summary>
    <div className="space-y-4 pb-4 text-sm leading-relaxed">
      <p className="text-text-secondary">
        The seven-week cases are targeted pharmacy practice. They are not a 140-question exam.
        The NAHQ outline contains {cphqScoredItems} scored items across seven domains, plus 15 unscored pretest items.
        Each week below practices one part of a domain. Timed CPHQ study lessons cover the outline tasks those weeks leave thin.
        The existing 56-question diagnostics stay.
      </p>
      <p className="text-text-secondary">NAHQ’s broader competency framework has eight domains, including Professional Engagement.
        The bars compare counts on the exam, from 0 to 30 scored items. They do not measure your progress.</p>
      <div className="divide-y divide-border-default border-y border-border-default">
        {cphqDomains.map(domain => <div key={domain.name} className="py-4">
          <h3 className="font-semibold">{domain.name}</h3>
          <div className="my-2 flex items-center gap-3">
            <svg viewBox="0 0 30 2" className="h-4 w-full min-w-0 max-w-xs bg-bg-base" preserveAspectRatio="none"
              role="img" aria-label={domain.name + ', ' + domain.items + ' scored items out of ' + cphqScoredItems}>
              <rect width={domain.items} height="2" fill="currentColor" className="text-accent-jargon-hi" />
              <path d="M10 0v2 M20 0v2" className="text-surface-card" stroke="currentColor" strokeWidth=".2" />
            </svg>
            <span aria-hidden="true" className="shrink-0 tabular-nums">{domain.items} items</span>
          </div>
          {domain.weeks.length ? <>
            <p>Practice · {domain.practice}</p>
            <div className="flex flex-wrap gap-x-4">
              {domain.weeks.map(week => <Link key={week} to={'/practice/' + careIds[week - 1]}
                className="inline-flex min-h-[44px] min-w-[44px] items-center font-semibold text-accent-jargon-hi underline underline-offset-4">
                week {week}
              </Link>)}
            </div>
          </> : <p className="font-semibold">No dedicated case in this seven-week path.</p>}
          <p className="text-text-secondary">Coverage note · {domain.remaining}</p>
          <Link to="/practice?q=AIGP" className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi">open timed CPHQ study →</Link>
          {!domain.weeks.length && <SurveyDecision />}
        </div>)}
      </div>
      <p className="text-text-secondary">A practice case in jargon does not confer a CPHQ credential. For more practice, try these cases.</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <Link to="/practice/governance" className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi">practice quality governance →</Link>
        <Link to="/practice/exam-biostats" className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi">practice biostatistics →</Link>
        <a href="https://cdn.nahq.org/wp-content/uploads/2022/01/2026-US-handbook_V.2026.7.pdf#page=26"
          rel="noopener noreferrer" target="_blank" className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi">
          NAHQ · 2026 detailed exam outline (PDF) ↗
        </a>
        <a href="https://www.nahq.org/why-nahq/healthcare-quality-competency-framework/"
          rel="noopener noreferrer" target="_blank" className="inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi">
          NAHQ · competency framework ↗
        </a>
      </div>
    </div>
  </details>;
}
