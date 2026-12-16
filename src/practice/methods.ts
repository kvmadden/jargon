import type { Evidence, PracticeCase } from './types';

const portalDecision: Evidence = {
  kind: 'flow', caption: 'The pharmacy needs a visible decision by the end of the next business day.',
  steps: ['Portal receives request', 'Team assigns reviewer', 'Reviewer signs decision', 'Overnight upload posts decision'],
};

// Original exercises. All observations, study results and service targets are fictional.
export const methodsCases: PracticeCase[] = [
  // https://asq.org/quality-resources/dmaic
  // https://asq.org/quality-resources/articles/developing-sipoc-diagrams?id=6d0b7d9b494c40efbe3319afaa909d6d
  {
    id: 'methods-dmaic',
    title: 'turn a complaint into a measure',
    topic: 'six sigma',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'DMAIC means Define the problem, Measure the baseline, Analyze causes, Improve the process and Control the gains. During Define, translate the voice of the customer into a measurable critical-to-quality requirement (CTQ). A SIPOC map sets the boundaries by identifying suppliers, inputs, process, outputs and customers.',
    example: '“Did you get my appeal?” suggests a need for confirmation. The plan agrees to confirm receipt within one hour for at least 95% of portal appeals. A receipt and an appeal decision have different finish times.',
    evidence: {
      kind: 'table', caption: 'A SIPOC map for confirming receipt',
      headers: ['Element', 'Portal example'],
      rows: [
        ['Supplier', 'Member'],
        ['Input', 'Submitted appeal'],
        ['Process', 'Log appeal and send receipt'],
        ['Output', 'Time-stamped receipt'],
        ['Customer', 'Member'],
      ],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        evidence: portalDecision,
        prompt: 'Which critical-to-quality measure best captures the pharmacy’s request?',
        hint: 'Check where the customer would observe the finish time.',
        choices: [
          { text: 'Share of decisions the reviewer signs by the end of the next business day', why: 'Signing can happen hours before posting. Even a timely signature could leave the pharmacy waiting for the next upload.' },
          { text: 'Share of decisions visible by the end of the next business day', why: 'Each request has a deadline and an observable finish. The pharmacy can verify both.' },
          { text: 'Share of requests assigned to a reviewer the day they arrive', why: 'Assignment measures one internal step. A request can sit with a reviewer beyond the deadline.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        evidence: portalDecision,
        prompt: 'The team verified that 14% of decisions miss the deadline. Staff suspect the overnight upload. What belongs in the Analyze phase of DMAIC?',
        hint: 'What evidence could disprove the suspected cause?',
        choices: [
          { text: 'Pilot hourly uploads and track changes in on-time posting', why: 'This would test a change in Improve. Late decisions could already be overdue when reviewers sign.' },
          { text: 'Assign an owner to monitor uploads and escalate late batches', why: 'An owner and a response plan help sustain gains during Control. The team still needs to find the delay.' },
          { text: 'Compare time at each step for late and on-time decisions', why: 'Splitting each wait at the signature shows whether upload time explains the missed deadlines.' },
        ],
      },
    ],
    takeaway: 'Start with the event the customer can observe. Use timestamps at each handoff to locate the delay.',
  },
  // https://www.itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm
  {
    id: 'methods-capability',
    title: 'find the tighter margin',
    topic: 'process capability',
    programIds: [],
    termIds: [],
    concept: 'For stable, approximately normal output, Cp divides the width between specification limits by six standard deviations (6σ). Cpk divides the distance from the mean to the nearer limit by 3σ. A shift away from the midpoint lowers Cpk even if spread stays the same.',
    example: 'A printer must place a barcode 4–16 mm from the edge. With σ = 2 mm, Cp = 12 ÷ 12 = 1. At a mean of 13 mm, the nearer limit is just 3 mm away. Cpk = 3 ÷ 6 = 0.5.',
    evidence: {
      kind: 'bars', caption: 'Distance from the mean to each limit', max: 10, unit: ' mm',
      values: [['Lower margin', 9], ['Upper margin', 3], ['Three standard deviations', 6]],
    },
    challenges: [
      {
        kind: 'number', answer: 1.5, unit: 'Cp',
        evidence: {
          kind: 'table', caption: 'A second stable printer · barcode positions in millimeters',
          headers: ['Measurement', 'mm'],
          rows: [['Lower limit', '10'], ['Upper limit', '28'], ['Mean', '22'], ['Standard deviation (σ)', '2']],
        },
        prompt: 'What is Cp for this printer?',
        hint: 'Work in millimeters for both the allowed width and the process spread.',
        why: 'The allowed width is 28 − 10 = 18 mm. Six standard deviations span 12 mm. Cp = 18 ÷ 12 = 1.5.',
      },
      {
        kind: 'choice', correct: 0,
        evidence: {
          kind: 'table', caption: 'Same printer before and after centering · limits remain 10 and 28 mm',
          headers: ['Measurement', 'Before', 'After'],
          rows: [['Mean', '22 mm', '19 mm'], ['Standard deviation', '2 mm', '2 mm']],
        },
        prompt: 'What happens to Cpk when the mean moves to 19 mm?',
        hint: 'Sketch the nearer margin at each mean.',
        choices: [
          { text: 'It rises from 1 to 1.5', why: 'The tighter margin grows from 6 to 9 mm. Dividing each by 6 gives 1 and 1.5. At the midpoint, Cpk equals Cp.' },
          { text: 'It stays at 1.5', why: 'Cp stays at 1.5. The initial mean sits only 6 mm below the upper limit, reducing the initial Cpk.' },
          { text: 'It falls from 2 to 1.5', why: 'The 12 mm lower margin initially gives 2. The smaller upper margin determines Cpk.' },
        ],
      },
    ],
    takeaway: 'If Cp is high and Cpk is low, check centering. If both are low, also investigate spread.',
  },
  // https://support.minitab.com/en-us/workspace/glossary/d/dpmo/
  {
    id: 'methods-dpmo',
    title: 'count the ways a letter can fail',
    topic: 'defects per million opportunities',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'One letter can have several defects. Defects per million opportunities (DPMO) equals defects divided by all applicable chances for a defect, multiplied by 1,000,000. Define each check before comparing teams.',
    example: 'An audit checks three fields on each of 100 benefit letters. Two letters have errors and one of those has two errors. That gives 3 defects in 300 opportunities, or 10,000 DPMO.',
    evidence: {
      kind: 'table', caption: 'The two letters that failed at least one check',
      headers: ['Letter', 'Date', 'Address', 'Amount'],
      rows: [['17', 'Fail', 'Pass', 'Fail'], ['42', 'Pass', 'Fail', 'Pass']],
    },
    challenges: [
      {
        kind: 'number', answer: 4000, unit: 'DPMO',
        evidence: {
          kind: 'table', caption: 'New audit · each required field is one opportunity for a defect',
          headers: ['Audit item', 'Count'],
          rows: [['Letters checked', '500'], ['Required fields per letter', '4'], ['Letters with errors', '5'], ['Failed field checks', '8']],
        },
        prompt: 'How many defects per million opportunities (DPMO) did the audit find?',
        hint: 'Calculate the total number of field checks first.',
        why: 'There were 500 × 4 = 2,000 opportunities. Eight failed checks divided by 2,000 and multiplied by one million gives 4,000 DPMO.',
      },
      {
        kind: 'choice', correct: 2,
        evidence: {
          kind: 'table', caption: 'A batch of 500 letters · auditors check every applicable field once',
          headers: ['Type', 'Letters', 'Required fields each'],
          rows: [['Standard', '400', '3'], ['With extra field', '100', '4']],
        },
        prompt: 'Which denominator should the auditor use for DPMO?',
        hint: 'Could a letter without the extra requirement fail that check?',
        choices: [
          { text: '500', why: 'That counts letters. It works for the share of letters with any defect, a different question.' },
          { text: '2,000', why: 'This counts 400 checks that never applied. Adding them would make the rate look artificially low.' },
          { text: '1,600', why: 'Count 1,500 standard checks and 100 applicable extra checks. Document that rule so another team can reproduce the count.' },
        ],
      },
    ],
    takeaway: 'Report the share of letters affected alongside DPMO when readers need to know how many members experienced an error.',
  },
  // https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/measurement-system-analysis/supporting-topics/gage-r-r-and-wheeler-s-emp-studies/what-are-repeatability-and-reproducibility/
  {
    id: 'methods-measurement',
    title: 'audit the reviewers',
    topic: 'measurement systems',
    programIds: [],
    termIds: [],
    concept: 'In a gage R&R study, repeatability describes variation when the same person measures the same item again under the same conditions. Reproducibility captures differences across people using the same method. Accuracy needs a trusted reference.',
    example: 'Two reviewers time silence in the same call recording. Each gets nearly the same result twice, yet their averages differ by ten seconds. One may be counting the opening greeting as silence.',
    evidence: {
      kind: 'table', caption: 'Repeated timing of a single recording, in seconds',
      headers: ['Reviewer', 'First', 'Second', 'Mean'],
      rows: [['A', '20', '22', '21'], ['B', '30', '32', '31']],
    },
    challenges: [
      {
        kind: 'number', answer: 8, unit: 'seconds',
        evidence: {
          kind: 'bars', caption: 'One reviewer times the same clip three times', max: 30, unit: 'seconds',
          values: [['First', 18], ['Second', 26], ['Third', 21]],
        },
        prompt: 'What is the within-reviewer range?',
        hint: 'The range uses the two most distant readings.',
        why: '26 − 18 = 8 seconds. The clip and reviewer stayed fixed. This flags a repeatability question worth checking across more clips.',
      },
      {
        kind: 'choice', correct: 1,
        evidence: {
          kind: 'table', caption: 'Both reviewers timed the same 20 clips twice.',
          headers: ['Comparison', 'Pattern across clips'],
          rows: [['A vs A', 'Within 1 second'], ['B vs B', 'Within 1 second'], ['B vs A', 'B consistently about 6 seconds longer']],
        },
        prompt: 'Which source of variation should the team investigate first?',
        hint: 'Identify which factor changes when the six-second gap appears.',
        choices: [
          { text: 'Repeatability by having B time each clip three more times', why: 'B already gets consistent repeat readings. More repeats alone leave the gap between people unexplained.' },
          { text: 'Reproducibility by comparing how A and B time a clip', why: 'The difference tracks the reviewer. Compare start and stop rules, agree on examples, then repeat a blinded review.' },
          { text: 'Accuracy by treating A’s shorter readings as the reference', why: 'A shorter time carries no special authority. A validated reference would help determine whether either reviewer is accurate.' },
        ],
      },
    ],
    takeaway: 'Repeat the same items within and across reviewers before attributing differences to the work being measured.',
  },
  // https://itl.nist.gov/div898/handbook/prc/section1/prc131.htm
  // https://online.stat.psu.edu/statprogram/reviews/statistical-concepts/hypothesis-testing
  {
    id: 'methods-testing',
    title: 'read a pilot result',
    topic: 'hypothesis testing',
    programIds: [],
    termIds: [],
    concept: 'Assuming the null hypothesis and test model hold, the p-value is the probability of a test statistic at least as extreme as the one observed. Set a cutoff (α) before testing. Rejecting a true null is a Type I error. Missing a real difference is a Type II error.',
    example: 'A pilot tests whether callback times differ between scripts. At α = 0.05, a two-sided p-value of 0.03 leads the team to reject equal means. The team still needs the size of the savings to judge whether to change scripts.',
    evidence: {
      kind: 'table', caption: 'Decisions for a test of equal means',
      headers: ['Decision', 'Means equal', 'Means differ'],
      rows: [['Reject equality', 'Type I error', 'Correct'], ['Do not reject', 'Correct', 'Type II error']],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'A second two-sided test of equal means gives p = 0.08. The team chose α = 0.05. Which statement is defensible?',
        hint: 'Identify the assumption under which the probability was calculated.',
        choices: [
          { text: 'The probability that both scripts have the same mean callback time is 8%.', why: 'The calculation assumes equality. It does not assign a probability to that assumption.' },
          { text: 'The test establishes that the two scripts give equivalent callback times.', why: 'A small sample can miss an important difference. Equivalence requires a prespecified margin and a suitable analysis.' },
          { text: 'Under the equal-means model, results at least this extreme occur 8% of the time.', why: 'That probability exceeds the chosen cutoff. Keep the estimated difference and its interval in the report.' },
        ],
      },
      {
        kind: 'number', answer: 20, unit: '%',
        prompt: 'In a simulation the new script really saves 30 seconds. The test has 80% power for that effect. What is the Type II error rate for that effect?',
        hint: 'Power is the chance of detecting the stated difference when it exists.',
        why: 'In these simulations the null is false. Detecting the difference 80% of the time leaves 100% − 80% = 20% missed detections.',
      },
    ],
    takeaway: 'Report the estimated effect and uncertainty alongside the test decision. A cutoff alone cannot tell a team what the change is worth.',
  },
  // https://www.ihi.org/library/tools/failure-modes-and-effects-analysis-fmea-tool
  // https://psnet.ahrq.gov/primer/root-cause-analysis
  // https://asq.org/quality-resources/mistake-proofing
  {
    id: 'methods-fmea',
    title: 'stop a mismatch before mailing',
    topic: 'failure analysis',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'Failure modes and effects analysis (FMEA) looks ahead at how each step could fail and who might be affected. Root cause analysis (RCA) reconstructs an event and examines how layers of protection failed. Mistake proofing prevents an error or makes it immediately detectable.',
    example: 'Before a new mailing line opens, the team imagines a jam separating a benefit letter from its envelope. A scanner could compare their identifiers and hold a mismatched pair for review.',
    evidence: {
      kind: 'table', caption: 'Two rows from a prelaunch FMEA',
      headers: ['Step', 'Failure mode', 'Effect'],
      rows: [['Restart line', 'Envelope skips ahead', 'Wrong recipient'], ['Reprint batch', 'Original still queued', 'Duplicate mailing']],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'A test batch actually left the line with a mismatch despite two checks. The team has contained it. What should an RCA examine next?',
        hint: 'Trace the actual item through each safeguard.',
        choices: [
          { text: 'Reconstruct the restart and check both controls for a shared data error', why: 'A shared source could defeat both checks at once. Logs and staff accounts can confirm or rule out that explanation.' },
          { text: 'Rank possible restart failures by severity for the next mailing line', why: 'A useful future FMEA can draw on this incident. First establish what happened on this line.' },
          { text: 'Confirm who ran the restart and close the case after documenting the operator', why: 'Identifying the last person involved leaves the two failed safeguards unexplained.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'A separate trial finds that a reprint can leave two active copies of the same job. Which change directly prevents that failure?',
        hint: 'Walk through what happens if a second request arrives while the first is queued.',
        choices: [
          { text: 'Prompt staff to cancel the old job before submitting a reprint', why: 'A reminder still depends on someone taking a separate action under time pressure.' },
          { text: 'Allow one active job per mailing ID and replace it in one step', why: 'The queue enforces the rule even during competing requests. Test simultaneous reprints and cancellation failures.' },
          { text: 'Review duplicate jobs each Friday and flag them to the team', why: 'A weekly count can reveal a pattern after duplicates have left the line.' },
        ],
      },
    ],
    takeaway: 'Use incident evidence to update the FMEA. Test whether the redesigned process can still produce the same failure.',
  },
  // https://www.cebm.ox.ac.uk/resources/ebm-tools/number-needed-to-treat-nnt
  // https://www.cebm.ox.ac.uk/resources/ebm-tools/glossary
  {
    id: 'methods-nnt',
    title: 'put a reminder benefit in context',
    topic: 'absolute and relative risk',
    programIds: [],
    termIds: [],
    concept: 'For an unwanted event, absolute risk reduction (ARR) is control risk minus intervention risk. Relative risk reduction (RRR) divides ARR by control risk. The number needed to treat (NNT) is 1 divided by ARR as a proportion, rounded up. Keep the outcome and time horizon fixed.',
    example: 'In a randomized reminder trial, missed visits over 30 days fall from 18% to 12%. ARR is 6 percentage points and RRR is 6 ÷ 18 ≈ 33%. NNT is 1 ÷ 0.06 ≈ 16.67, rounded up to 17 people per additional missed visit prevented on average.',
    evidence: {
      kind: 'bars', caption: 'One scheduled visit per person over 30 days', max: 20, unit: '%',
      values: [['Usual missed visits', 18], ['With reminder', 12]],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        evidence: {
          kind: 'bars', caption: 'Missed visits · one visit per person over 30 days', max: 12, unit: '%',
          values: [['Usual scheduling', 8], ['Reminders', 6]],
        },
        prompt: 'Which pair describes the absolute and relative reduction in missed visits?',
        hint: 'Use the usual scheduling group as the baseline.',
        choices: [
          { text: 'ARR 2 points, RRR 33%', why: 'The absolute difference is right. Dividing by 6 uses the reminder group as the baseline.' },
          { text: 'ARR 2 points, RRR 25%', why: '8% − 6% = 2 percentage points. Dividing 2 by the original 8 gives a one-quarter reduction.' },
          { text: 'ARR 2 points, RRR 75%', why: '6 ÷ 8 = 75% is the share of baseline risk remaining. The reduction is its complement.' },
        ],
      },
      {
        kind: 'number', answer: 34, unit: 'people',
        evidence: {
          kind: 'bars', caption: 'Missed visits in a second trial · one visit per person over 30 days', max: 12, unit: '%',
          values: [['Usual scheduling', 11], ['Reminders', 8]],
        },
        prompt: 'What whole-number NNT would you report for preventing one additional missed visit over 30 days?',
        hint: 'Convert the difference in percentage points to a proportion before taking its reciprocal.',
        why: 'ARR = 0.11 − 0.08 = 0.03. The reciprocal is 33.33…, so report 34 people receiving reminders per additional missed visit prevented over 30 days.',
      },
    ],
    takeaway: 'Pair relative benefit with the baseline risk, absolute difference and follow-up window so the audience can estimate the workload.',
  },
  // https://www.cdc.gov/field-epi-manual/php/chapters/analyze-interpret-data.html
  // https://stacks.cdc.gov/view/cdc/6914/cdc_6914_DS1.pdf
  {
    id: 'methods-ratios',
    title: 'compare odds and risks',
    topic: 'effect estimates',
    programIds: [],
    termIds: [],
    concept: 'Risk divides events by everyone at risk. Odds divide events by non-events. Compare groups in the same order for a risk ratio (RR) or odds ratio (OR). Both equal 1 when groups match. A confidence interval shows the precision of the estimate.',
    example: 'Over a week, 40 of 100 new users and 20 of 100 returning users request help. Comparing new to returning users gives RR = 0.40 ÷ 0.20 = 2. The OR is (40 ÷ 60) ÷ (20 ÷ 80) ≈ 2.67. A common event can make those numbers quite different.',
    evidence: {
      kind: 'table', caption: 'First week after enrollment',
      headers: ['Group', 'Asked', 'Did not ask', 'Total'],
      rows: [['New', '40', '60', '100'], ['Returning', '20', '80', '100']],
    },
    challenges: [
      {
        kind: 'number', answer: 3, unit: 'OR',
        evidence: {
          kind: 'table', caption: 'Requests for help in a second cohort · each user appears once',
          headers: ['Users', 'Asked', 'Did not ask'],
          rows: [['New', '50', '50'], ['Returning', '25', '75']],
        },
        prompt: 'What is the odds ratio for requesting help among new users compared with returning users?',
        hint: 'Build two odds using the counts of people who never asked.',
        why: 'New users have odds of 50 ÷ 50 = 1. Returning users have odds of 25 ÷ 75 = 1/3. Dividing gives OR = 3. The corresponding RR would be 2.',
      },
      {
        kind: 'choice', correct: 0,
        evidence: {
          kind: 'forest', caption: 'Observational study · risk of asking for help among new users relative to returning users',
          reference: 1, rows: [['New vs returning', 1.4, 0.8, 2.5]],
        },
        prompt: 'Which headline fits the risk ratio and its 95% confidence interval?',
        hint: 'Translate both ends of the interval into comparisons with the reference group.',
        choices: [
          { text: 'Estimated risk is higher, though a decrease remains plausible', why: 'The estimate is 40% higher. The interval includes equal risk and extends from 20% lower to 150% higher.' },
          { text: 'The interval confirms equivalent risks for both groups', why: 'The interval includes 1 alongside many meaningful differences. Equality remains possible and unproven.' },
          { text: 'Being a new user causes a 40% rise in help requests', why: 'The estimate describes an association. Differences in tasks or training could also explain the pattern.' },
        ],
      },
    ],
    takeaway: 'Name the comparison group and measure. Read the interval before turning a ratio into a headline.',
  },
];
