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

function SurveyDecision() {
  const [choice, setChoice] = useState<'policy' | 'trace'>();
  return <fieldset className="mt-3 min-w-0 space-y-2">
    <legend className="font-semibold">Try a survey decision · fictional, unscored</legend>
    <p>A discharge policy requires the receiving team to acknowledge each referral. What would show whether the process works?</p>
    <div className="flex flex-wrap gap-2">
      {(['policy', 'trace'] as const).map(option =>
        <button key={option} type="button" aria-pressed={choice === option} onClick={() => setChoice(option)}
          className="min-h-[44px] rounded-lg border border-border-default px-3 font-semibold aria-pressed:bg-accent-jargon-lo aria-pressed:underline underline-offset-4">
          {option === 'policy' ? 'send the signed policy' : 'trace recent handoffs'}
        </button>)}
    </div>
    <p role="status" aria-live="polite">
      {choice === 'policy' && 'A signature shows approval. It tells you little about actual handoffs. Try a sample across shifts.'}
      {choice === 'trace' && 'Compare each referral with a dated acknowledgment. For a missing receipt, check with the receiving team before concluding that care was missed. Assign an owner and recheck after the fix.'}
    </p>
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
