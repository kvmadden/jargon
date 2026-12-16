import type { PracticeCase } from './types';

// Foundations and worked examples use simplified synthetic records. Recheck annual specifications before operational use.
// https://www.cms.gov/files/document/2026-star-ratings-technical-notes.pdf (Part D adherence measures, summary ratings, Attachment L)
// https://www.ihi.org/library/tools/flowchart
// https://www.ihi.org/library/model-for-improvement/testing-changes
// https://psnet.ahrq.gov/primer/root-cause-analysis
// https://asq.org/quality-resources/control-chart
// https://www.cms.gov/medicare/health-safety-standards/conditions-coverage-participation

export const qualityCases: PracticeCase[] = [
  {
    id: 'coverage',
    title: 'find the refill gap',
    topic: 'adherence analytics',
    week: 1,
    programIds: ['payer-pbm'],
    termIds: ['pbm-pdc', 'pbm-adherence-measures'],
    concept: 'Proportion of days covered (PDC) divides covered days by days from the first fill through the end of the window. For these simplified records, carry an early refill of the same medicine forward until prior supply runs out. Count each day once and stop at the end of the window.',
    example: 'A 10-day fill on day 1 lasts through day 10. A second 10-day fill on day 8 covers days 11–20. In a 25-day practice window, 20 covered days give 80% PDC.',
    evidence: {
      kind: 'timeline', days: 25, fills: [[1, 10], [8, 10]],
      caption: 'Worked example · same medicine, one dose per day',
    },
    challenges: [
      {
        kind: 'number', answer: 61, unit: 'day',
        evidence: { kind: 'timeline', caption: 'Member A · 100 days, one medicine', days: 100, fills: [[1, 30], [21, 30], [71, 30]] },
        prompt: 'Using the three fills above, which day starts the first gap after carrying early supply forward?',
        hint: 'Write down the last covered day for each fill before starting the next one.',
        why: 'The first supply lasts through day 30. The early refill covers days 31–60, leaving days 61–70 uncovered before the third fill.',
      },
      {
        kind: 'number', answer: 85, unit: '%',
        evidence: { kind: 'timeline', caption: 'Member B · 100 days, one medicine', days: 100, fills: [[1, 30], [24, 30], [76, 30]] },
        prompt: 'Use this second member’s refill history. What is PDC through day 100?',
        hint: 'Only supply available inside the measurement window can count.',
        why: 'The first two fills cover days 1–60. The last adds 25 days from 76 through 100. That gives 85 covered days in 100. Five more days of supply fall outside the window.',
      },
      {
        kind: 'choice', correct: 1,
        evidence: { kind: 'table', caption: 'Illustrative eligibility rules · all other criteria met', headers: ['Requirement', 'Minimum'], rows: [['Distinct fill dates', '2'], ['First fill through day 120, inclusive', '91 days']] },
        prompt: 'Which record qualifies under both rules?',
        hint: 'Test the number of distinct dates and the length of the window separately.',
        choices: [
          { text: 'Two claims on day 1 only', why: 'Both share a date. This record fails the distinct-date rule.' },
          { text: 'Fills on days 30 and 90', why: 'Two distinct dates and 120 − 30 + 1 = 91 days. Both tests pass exactly at the window boundary.' },
          { text: 'Fills on days 31, 61 and 91', why: 'Three dates qualify, but the window spans only 90 days.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        evidence: { kind: 'bars', caption: 'Covered days so far · 100-day window', max: 100, unit: 'days', values: [['Member C', 66], ['Member D', 82], ['Member E', 74]] },
        prompt: 'Ten days remain. Which eligible member could newly reach 80% with timely access support? All three have exhausted supply. Clinical needs receive attention regardless of the metric.',
        hint: 'Check both the current covered days and the maximum possible by the end.',
        choices: [
          { text: '66 days covered', why: 'The highest possible total is 76. Investigate the barrier even though this measure cannot reach 80% this period.' },
          { text: '82 days covered', why: 'This member already meets the final threshold. The refill gap still merits attention.' },
          { text: '74 days covered', why: 'Six more covered days would reach 80. Ask about the gap and confirm whether help is needed.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        evidence: { kind: 'table', caption: 'A fictional pilot excludes members who leave the plan before day 120.', headers: ['Record', 'Claims', 'Enrolled through'], rows: [['F', 'No first fill', 'Day 120'], ['G', 'Days 1, 30, 60', 'Day 75'], ['H', 'Days 1, 30, 60', 'Day 120']] },
        prompt: 'Count at least two distinct fill dates and 91 days from the first fill through day 120. Which action keeps the outreach list useful and the denominator accurate?',
        hint: 'Which records show an initiated therapy? Which also meet the enrollment rule?',
        choices: [
          { text: 'Assign F a PDC of zero and include all three.', why: 'There is no first fill for F to start the window. G also left the plan early.' },
          { text: 'Check F for barriers. Count only H for PDC.', why: 'Only H meets both the fill and enrollment rules. The missing first fill is still a separate access concern worth checking.' },
          { text: 'Count both G and H because they have the same fills.', why: 'The membership dates differ. G fails the stated eligibility rule even with three fills.' },
        ],
      },
    ],
    takeaway: 'Check eligibility, count covered days, then investigate the gap. Claims show supply availability. A conversation can reveal what happened.',
  },
  {
    id: 'stars',
    title: 'follow a measure to the contract',
    topic: 'medicare stars',
    week: 1,
    programIds: ['payer-pbm'],
    termIds: ['pbm-star-ratings', 'pbm-cutpoints', 'pbm-adherence-measures'],
    concept: 'A member meets an adherence threshold. A contract earns a measure rate across eligible members. Cut points convert the rate into measure stars. A weighted average combines measures before further adjustments. Use only the fictional cut points and weights in this exercise.',
    example: 'In a sample of 50 eligible members, 39 meet the threshold. That gives 78%. With a practice cut point of 80% for four stars, one more qualifying member would move this measure from three to four.',
    evidence: {
      kind: 'flow', caption: 'Worked example · unchanged denominator',
      steps: ['39 of 50', '78% · 3 stars', '40 of 50', '80% · 4 stars'],
    },
    challenges: [
      {
        kind: 'number', answer: 6, unit: 'members',
        evidence: { kind: 'table', caption: 'Practice cut point · fixed denominator', headers: ['Eligible', 'At threshold', 'Target rate'], rows: [['200', '154', '80%']] },
        prompt: 'How many additional members need to meet the threshold to reach the target rate?',
        hint: 'Translate the cut point into a target count before finding the difference.',
        why: '80% of 200 is 160 members. The gap is 160 − 154 = 6. Six successful calls alone would not establish six newly qualifying members.',
      },
      {
        kind: 'number', answer: 0.1, unit: 'stars', tolerance: 0.001,
        prompt: 'The measure rises from three stars to four. How much does the unrounded weighted contract average increase? Hold all other measures fixed.',
        evidence: {
          kind: 'table', caption: 'Practice contract · before adjustments',
          headers: ['Measure', 'Weight', 'Change'],
          rows: [['Adherence', '3', '+1 star'], ['All others', '27', 'None']],
        },
        hint: 'Divide the change in weighted points by the sum of all weights.',
        why: 'The extra star adds 3 weighted points. Across 30 total weight units that is 3 ÷ 30 = 0.10. The final published rating could stay the same.',
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'A separate outreach pilot used two comparable but nonrandom groups. Which claim is defensible?',
        evidence: {
          kind: 'table', caption: 'Eligible members meeting the threshold',
          headers: ['Group', 'Before', 'After'],
          rows: [['Outreach', '72%', '80%'], ['Comparison', '71%', '76%']],
        },
        hint: 'Compare the changes in both groups. Consider how participants entered the pilot.',
        choices: [
          { text: 'A 3-point gap in gains. Check selection bias.', why: 'The changes were 8 and 5 percentage points. The 3-point difference is promising, but the groups could have differed in other ways.' },
          { text: 'The outreach team can take credit for an 8-point gain.', why: 'Eight points is the within-group change. The comparison group improved as well, and selection may influence the result.' },
          { text: 'Outreach improved the contract rating by 4 points.', why: 'Four points is the final gap between groups. The pilot gives no contract denominator or rating calculation.' },
        ],
      },
    ],
    takeaway: 'Report the member count, measure rate and contract impact separately. State the comparison behind any impact claim.',
  },
  {
    id: 'improvement',
    title: 'trace a missed handoff',
    topic: 'quality improvement',
    week: 2,
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'A process map follows the actual work. Root cause analysis (RCA) investigates how a failure occurred. Plan–Do–Study–Act (PDSA) tests a proposed change on a small scale against a prediction. A control chart compares observations with expected process variation over time.',
    example: 'A team maps referrals and finds a queue with no assigned reviewer. For one shift it predicts a named reviewer will clear 9 of 10 referrals. Eight clear. The team studies the two delays and adds backup coverage for the next test.',
    evidence: {
      kind: 'flow', caption: 'Worked example · referral handoff',
      steps: ['Referral sent', 'Shared queue', 'Reviewer accepts', 'Visit arranged'],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'A serious missed follow-up has been addressed and immediate safety steps are complete. The review team needs to explain how the failure happened. Where should it start?',
        evidence: {
          kind: 'flow', caption: 'Observed route · Friday handoff',
          steps: ['Call logged', 'Task routed', 'Shift changes', 'Task expires'],
        },
        hint: 'Which approach would reveal the conditions and decisions at the handoff?',
        choices: [
          { text: 'Launch a reminder across every team.', why: 'A reminder assumes the cause was forgetfulness. Check routing, ownership and visibility first.' },
          { text: 'Test a second alert for one shift.', why: 'This could become a PDSA test once the team understands why the first alert failed.' },
          { text: 'Trace the route with the team.', why: 'RCA can compare what staff saw with what the system recorded and identify missing safeguards across shifts.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'A one-shift routing test meets its target for accepted tasks. Duplicate callbacks rise from 1 to 6 per shift. What should the team do next?',
        hint: 'Which result might reveal a cost of the change?',
        choices: [
          { text: 'Expand to every site because acceptance improved.', why: 'The primary result is encouraging, but the extra calls may burden patients and staff.' },
          { text: 'Review duplicate calls, adjust the handoff and retest.', why: 'Duplicate calls are a balancing measure. Study why they rose, then adapt the change before expanding.' },
          { text: 'Drop acceptance tracking and count only duplicate calls.', why: 'That could hide a return of missed tasks. Keep the primary measure and the balancing measure together.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The established control chart has a center of 6 minutes and limits of 2 and 10. The service goal is 5 minutes. Which observation warrants a special-cause investigation under the single-point rule?',
        evidence: {
          kind: 'control', caption: 'Shift averages in minutes · dashed lines mark the control limits', max: 14, lines: [2, 6, 10],
          values: [['Mon', 5], ['Tue', 8], ['Wed', 6], ['Thu', 12], ['Fri', 7]],
        },
        hint: 'The service goal and statistical limits answer different questions.',
        choices: [
          { text: 'Thursday only', why: 'Twelve exceeds the upper control limit. Check the observation and investigate what changed that shift.' },
          { text: 'Every shift above 5 minutes', why: 'A missed target warrants attention, but a result can miss the goal and still fall within expected variation.' },
          { text: 'No shifts until the weekly average exceeds 10', why: 'These limits apply to individual shift averages. Weekly averaging can hide the signal.' },
        ],
      },
    ],
    takeaway: 'Map the work, investigate the failure, test a fix and watch both the intended result and unintended consequences.',
  },
  {
    id: 'governance',
    title: 'decide when to close a finding',
    topic: 'quality governance',
    week: 2,
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'Regulators set applicable legal requirements. Accreditors assess organizations against their standards. Internal policy may add safeguards. A quality lead documents each source, names an accountable owner and verifies the corrective action in practice. All rules below are fictional.',
    example: 'A fictional regulator requires a log within five days. An accreditor asks for evidence of monthly audits. A timely log satisfies the first check. The reviewer also needs audit records for the second.',
    evidence: {
      kind: 'table', caption: 'Worked example · two evidence requests',
      headers: ['Source', 'Evidence'],
      rows: [['Regulator', 'Dated log'], ['Accreditor', 'Monthly audit record']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'A review was signed on day 9 with no independent check. Which finding does the record support?',
        evidence: {
          kind: 'table', caption: 'New case · all days measured from receipt',
          headers: ['Source', 'Rule'],
          rows: [['Regulator', 'Sign by day 10'], ['Accreditor', 'Independent check before signing'], ['Local policy', 'Sign by day 7']],
        },
        hint: 'Check each source separately before describing the finding.',
        choices: [
          { text: 'All three requirements were missed.', why: 'The day-9 signature was within the regulatory deadline. The internal deadline was earlier.' },
          { text: 'Accreditation and local checks failed.', why: 'The independent check is absent and the signature came after day 7. The regulatory timing requirement was met.' },
          { text: 'Only the internal signing deadline was missed.', why: 'Timely regulatory signing leaves the independent verification requirement unresolved.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'The team has corrected the affected records. Which plan provides the strongest evidence that the new safeguard works?',
        hint: 'Consider how the reviewer will know whether later cases follow the new process.',
        choices: [
          { text: 'The supervisor confirms everyone read the revised policy.', why: 'Acknowledgment documents communication. The team still needs to observe compliance in new cases.' },
          { text: 'An analyst rechecks only the original corrected records.', why: 'Rechecking validates the repair of those records, leaving recurrence in future cases unknown.' },
          { text: 'Audit both checks weekly on new cases. Escalate misses.', why: 'A named owner, repeat sampling and a response to exceptions let the team verify performance over time.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'Closure requires three consecutive weekly samples with every case passing both checks. A miss restarts the sequence. What happens after week 4?',
        evidence: {
          kind: 'table', caption: 'Cases meeting both requirements',
          headers: ['Week', 'Passed', 'Audited'],
          rows: [['1', '20', '20'], ['2', '19', '20'], ['3', '20', '20'], ['4', '20', '20']],
        },
        hint: 'Identify the most recent miss, then apply the closure rule.',
        choices: [
          { text: 'Wait for one more clean week.', why: 'Weeks 3 and 4 are the first two consecutive clean samples after the miss. Week 5 could complete the run.' },
          { text: 'Close because three samples were perfect.', why: 'Weeks 1, 3 and 4 were perfect, but the sequence broke in week 2.' },
          { text: 'Close because the combined pass rate exceeds 98%.', why: '79 of 80 is 98.75%. The team agreed to a consecutive-sample rule, so the aggregate cannot authorize closure.' },
        ],
      },
    ],
    takeaway: 'Trace each finding to its source, document the repair, and verify that the fix holds before closing it.',
  },
];
