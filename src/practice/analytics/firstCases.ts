// New scenarios for applying a chart insight away from the controls.
export const firstCases = {
  voice: [
    'callers leave a queue unsure when someone will get back to them. a new script gives a time estimate. which measure best tests whether callers leave with a clear expectation?',
    ['share called back within the window', 'share who can state the window at call end', 'share of agents documenting an estimate', 'share who call twice about the same issue'],
    1, 'ask a consistent sample of callers to state the window before disconnecting. documentation tests use of the script and punctuality tests delivery. repeat calls can reflect a new concern.',
  ],
  timeliness: [
    'a team closes the oldest cases first. its average time to closure rises this week. which analysis best distinguishes clearing a backlog from a new slowdown?',
    ['compare mean times by closure week and site', 'compare the oldest cases still pending', 'compare intake cohorts at equal follow-up', 'compare median times by closure week'],
    2, 'check the share completed by a fixed day after intake for comparable new cohorts. closing more old cases can inflate closure-week statistics even while new requests move on time. track the remaining backlog separately.',
  ],
  mailing: [
    'two systems can assign the same identifier to different people. a transfer rule must hold conflicts and let valid matches pass. which test gives the strongest evidence that both requirements hold?',
    ['replay collisions and true matches, checking destinations', 'send a batch of known conflicts and inspect the hold list', 'audit accepted transfers for incorrect links', 'compare hold and release totals to a reference run'],
    0, 'challenge the control with a predictable failure and with valid work. verify it stops the mismatch, routes the exception safely and lets the correct transfer through.',
  ],
  "orders": [
    "a monthly reconciliation audit counts every omitted medication. the number of charts changes, with comparable opportunities per chart. which chart tracks omissions per chart?",
    ["p", "np", "c", "u"],
    3, "u divides all omissions by charts reviewed. p would count charts with any omission once. a c chart needs constant opportunity, and np counts affected units.",
  ],
  "limits": [
    "two sites use three-sigma p charts with a common 10% baseline. going from 100 to 400 independent orders per audit, how does the gap between the centerline and upper limit change?",
    ["it falls to one quarter", "it falls by half", "it stays the same", "it doubles"],
    1, "the distance is three standard errors. the standard error varies with 1 ÷ √n. quadrupling n halves the distance, while the centerline stays put.",
  ],
  "signals": [
    "28 of 30 days miss the wait target. no point or sequence signals on the control chart. routine morning batches leave the queue idle at first, then overloaded. what should the team test first?",
    ["increase staffing on the busiest weekday", "adjust staffing after each above-average wait", "stagger releases and monitor rework", "move work to the two days that met target"],
    2, "the repeated idle time and surge suggest a system-wide cause. test smoother arrivals and monitor for side effects. choosing a few extreme days can mistake normal variation for an assignable cause.",
  ],
  "runs": [
    "the fixed median is 20. waits are 18, 17, 19, 16, 20 and 18. if the next wait is 19, what is the shift count below the median under the six-point rule?",
    ["6, completing a shift", "2, starting a new run", "7, extending a shift", "5, one short of a shift"],
    0, "skip the point on the median. it neither counts toward the six nor breaks the sequence. all six usable values are below 20, even though they zigzag.",
  ],
  "waits": [
    "the median wait stays flat across two months of 2,000 visits each. families say the longest waits worsened. which measure would detect a change near the upper tail while resisting an isolated extreme?",
    ["maximum wait", "interquartile range", "90th percentile wait", "range of recorded waits"],
    2, "the 90th percentile tracks the cutoff near the longest tenth of waits. the range and maximum depend on a single high value, and the middle half can stay unchanged.",
  ],
  "95% CI": [
    "a process saves an estimated 1.4 minutes per visit. the 95% confidence interval is 0.4 to 2.4 minutes. which conclusion follows if two minutes is the break-even point?",
    ["expected saving exceeds break-even", "some saving, break-even unresolved", "some saving, break-even ruled out", "zero savings and break-even both plausible"],
    1, "the interval excludes zero and spans the two-minute threshold. evidence of a time saving and evidence that the saving covers the cost are separate questions.",
  ],
  "tests": [
    "120 people answer the same yes/no item twice. 18 switch to yes, 6 switch to no and 96 stay the same. which contrast tests whether the paired responses changed directionally?",
    ["24 changes versus 96 ties", "18 gains versus 102 others", "6 losses versus 114 others", "18 gains versus 6 losses"],
    3, "McNemar’s test compares the discordant pairs. the unchanged pairs do not favor either direction. independent-sample methods lose the matching.",
  ],
  "studies": [
    "in 2026 an analyst takes all 2024 discharges, groups them by prior consult documentation and checks complete records for 30-day returns. which design and measure fit the sampling plan?",
    ["retrospective cohort · return risk ratio", "case-control study · prior consult odds ratio", "cross-sectional study · prevalence ratio", "prospective cohort · return risk ratio"],
    0, "the full exposure groups supply denominators and the follow-up supplies outcomes. historical records can support a cohort design. selection by outcome would change what you can estimate directly.",
  ],
  "alerts": [
    "a team audits all 90 flagged orders. 72 contain an error. no unflagged orders are reviewed. which result can be calculated directly?",
    ["sensitivity of 80%", "positive predictive value of 80%", "false-positive rate of 20%", "specificity of 80%"],
    1, "72 of 90 flagged orders truly contain errors. without reviewing unflagged orders, the team lacks the missed errors and true negatives needed for sensitivity and specificity.",
  ],
  "risk": [
    "two randomized pilots each cut 30-day risk by half. A falls from 12% to 6%. B falls from 4% to 2%. what are their numbers needed to treat?",
    ["A 6 and B 2", "both 2", "A 17 and B 50", "A 16 and B 50"],
    2, "use the absolute risk reduction. 1 ÷ 0.06 is 16.67, rounded up to 17. 1 ÷ 0.02 is 50. the same relative benefit can mean very different absolute benefits.",
  ],
  "speed": [
    "a shorter pickup script improves throughput. patients may now leave unsure about next steps. which balancing measure most directly tests that concern?",
    ["share unable to describe the plan next day", "share asking questions during pickup", "share offered written instructions", "share calling back for clarification"],
    0, "asking patients to explain the plan checks understanding directly. questions at pickup and later calls both depend on willingness to ask. written instructions measure delivery.",
  ],
  "mix": [
    "volumes shifted toward the faster site. a director wants to compare district rates under one reference population. how should the analyst combine site-level results?",
    ["weight each site by its share of timely visits", "apply each month’s actual volume mix", "weight each site by its estimate’s precision", "apply the same baseline visit shares to both months"],
    3, "fixed weights hold the volume mix constant. using each month’s own volumes simply reproduces the observed district rates. show the site results too, so no site disappears in the average.",
  ],
  tracer: [
    'every completed consult report in a mock survey has a signature. policy requires a report for every consult ordered. which sample best tests for missing reports?',
    ['completed consults sorted by unit', 'signed reports traced to orders', 'orders due by cutoff traced to reports', 'reports received by clinicians'],
    2, 'start with eligible orders. a report that was never created cannot turn up in a sample of existing reports. verify exemptions and investigate unmatched orders.',
  ],
  charter: [
    'a charter commits the pilot to evening clinics. the project lead can move staff hours but cannot change funding or scope. moving hours failed. who should receive the proposal to drop evenings or raise the budget?',
    ['the pilot’s executive sponsor', 'the finance analyst', 'the evening operations manager', 'the improvement facilitator'],
    0, 'the team should bring options, costs and access consequences to the sponsor. dropping an agreed population changes scope and could distort the result.',
  ],
  reach: [
    'the clinic books 40 of 80 eligible people and sees 32. next month it books 60 of 80 and sees 42. how do reach among eligible people and attendance among bookings change, in percentage points?',
    ['reach +25, attendance −10', 'reach +12.5, attendance −10', 'reach +10, attendance −12.5', 'reach +12.5, attendance +25'],
    1, '32/80 to 42/80 takes reach from 40% to 52.5%. among booked patients, 32/40 to 42/60 takes attendance from 80% to 70%. the clinic saw ten more people.',
  ],
  fairness: [
    'two teams deliberately bypass the same check. only one incident delays care. which interview question best distinguishes at-risk from reckless behavior?',
    ['what had happened on earlier attempts?', 'what did your training say about the check?', 'how serious did the risk seem at the time?', 'how common is this shortcut here?'],
    2, 'intent to skip a step alone cannot settle the question. investigate whether each team recognized and consciously disregarded a substantial, unjustifiable risk. also review alternatives and workplace incentives.',
  ],
  forest: [
    'two sites report a risk ratio of 0.80 for delays with a new system. their usual risks are 15% and 5%. what are the estimated absolute reductions per 100 visits?',
    ['20 and 20', '3 and 1', '12 and 4', '2 and 2'],
    1, 'multiply each baseline by 1 − 0.80. a 20% relative reduction prevents an estimated 3 and 1 delays per 100. 12 and 4 are the remaining risks.',
  ],
  agreement: [
    'two reviewers agree on 88% of records. their category frequencies predict 70% agreement by chance. what is Cohen’s kappa?',
    ['0.18', '0.26', '0.60', '0.88'],
    2, 'the reviewers gained 18 of the 30 possible points beyond chance. (0.88 − 0.70) ÷ (1 − 0.70) = 0.60. you still need an independent reference to assess accuracy.',
  ],
} as const;
