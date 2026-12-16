import type { PracticeCase } from './types';

// Fictional records. Each question can be retried on its own using the exhibit.
export const qualityVariants: PracticeCase[] = [
  // https://support.minitab.com/en-us/workspace/glossary/d/dpmo/
  // https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/capability-analysis/supporting-topics/capability-metrics/z-bench-as-an-estimate-of-sigma-capability/
  {
    id: 'variant-sigma',
    title: 'reconcile two sigma reports',
    topic: 'Six Sigma · DPMO and the 1.5 shift',
    programIds: [],
    termIds: [],
    concept: 'Convert defects per million opportunities (DPMO) to a benchmark Z by looking up the same defect rate in one tail of a normal distribution. This team reports sigma as Z plus 1.5. That shift is a reporting convention. Other teams report Z directly.',
    example: 'One defect in a million opportunities is rarer than 32 in a million. It earns a higher Z. At 32 per million, Z is about 4 and the shifted score is 5.5.',
    evidence: {
      kind: 'table', caption: 'One-sided normal lookup · rounded rates',
      headers: ['DPMO', 'Benchmark Z'],
      rows: [['22,750', '2.0'], ['6,210', '2.5'], ['1,350', '3.0'], ['32', '4.0'], ['3.4', '4.5']],
    },
    challenges: [
      {
        kind: 'number', answer: 4, unit: 'sigma',
        prompt: 'An audit finds 621 defects in 100,000 opportunities. Using the lookup and adding 1.5 to Z, what sigma score goes on the dashboard?',
        hint: 'Scale the defect count to a million opportunities before looking up Z.',
        why: '621 × 10 gives 6,210 DPMO. The lookup gives Z = 2.5. The dashboard reports 2.5 + 1.5 = 4.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'A vendor reports Z = 3 for 1,350 DPMO. Your dashboard shows 4.5 sigma for that same file. What should you tell the team?',
        hint: 'Check how each report translates the observed defects into a score.',
        choices: [
          { text: 'Our process performed better by 1.5 sigma.', why: 'Both scores describe the same observed defect rate. There is no second process to compare.' },
          { text: 'Note the 1.5 shift and compare DPMO.', why: 'The vendor reports the benchmark directly. Adding the dashboard shift to 3 gives 4.5.' },
          { text: 'Correct our defect rate to 3.4 DPMO.', why: 'That row corresponds to an unshifted Z of 4.5. The dashboard has already applied the shift.' },
        ],
      },
    ],
    takeaway: 'Keep the observed defect rate beside the score. Agree on the conversion before comparing performance.',
  },
  // https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm
  // https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc332.htm
  {
    id: 'variant-individuals',
    title: 'pick a chart for each portal signal',
    topic: 'Six Sigma · I-MR and p-charts',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'An individuals and moving range chart (I-MR) tracks one continuous observation at a time and the size of each change from the previous observation. A p-chart tracks the fraction of items that fail a binary check. Its limits depend on the sample size.',
    example: 'A test response drops from 12 to 9 seconds. The moving range is the absolute change, 3 seconds. A separate audit finds 9 failed submissions in 300 attempts, a failure fraction of 3%.',
    evidence: {
      kind: 'table', caption: 'One timed test each hour plus an audit of independent submissions. Each submission passes or fails once.',
      headers: ['Hour', 'Test time', 'Failed', 'Audited'],
      rows: [['9 am', '7.5 s', '15', '300'], ['10 am', '8.0 s', '20', '400'], ['11 am', '10.5 s', '10', '200'], ['Noon', '7.0 s', '30', '600']],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'With a longer series of comparable hours, how should the team monitor test time and the fraction failing?',
        hint: 'Which series gives you a duration, and which gives you a count out of a sample?',
        choices: [
          { text: 'Use a p-chart for time and I-MR for the failure count.', why: 'A duration has no pass/fail denominator. The count alone also discards the changing audit volume.' },
          { text: 'Use I-MR for both because each hour gives one value per series.', why: 'A failure fraction based on 200 records is less precise than one based on 600. The p-chart accounts for that change.' },
          { text: 'Use I-MR for test time and a p-chart for the failure fraction.', why: 'Each test supplies one continuous value. The failure fraction stays at 5% in all four hours despite large changes in counts.' },
        ],
      },
      {
        kind: 'number', answer: 3.5, unit: 'seconds',
        prompt: 'Using consecutive test times, what moving range belongs at noon?',
        hint: 'Use only the final two observations. Measure the size of the change.',
        why: 'The test took 10.5 seconds at 11 am and 7.0 at noon. The absolute difference is 3.5 seconds, even though the time fell.',
      },
    ],
    takeaway: 'Choose a chart from how the observation was produced. Keep the audit denominator with every proportion.',
  },
  // https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/measurement-system-analysis/supporting-topics/gage-r-r-and-wheeler-s-emp-studies/is-my-measurement-system-acceptable/
  {
    id: 'variant-gage',
    title: 'decide which scale needs work',
    topic: 'Six Sigma · Gage R&R thresholds',
    programIds: [],
    termIds: [],
    concept: 'Gage repeatability and reproducibility (R&R) captures variation from the measurement system. This audit uses common guidelines for total R&R as a percentage of study variation. Below 10% is acceptable, 10% through 30% requires judgment and above 30% calls for improvement.',
    example: 'If the R&R standard deviation is 0.3 g and the total standard deviation is 2 g, the study variation percentage is 100 × 0.3 ÷ 2 = 15%. The decision depends on the intended use and the consequences of a wrong reading.',
    evidence: {
      kind: 'bars', caption: 'Parcel scales · total Gage R&R as a percentage of study variation',
      max: 40, unit: '%', values: [['Packing', 8], ['Returns', 20], ['Dispatch', 34]],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'Using the 10% and 30% study variation boundaries, which recommendation fits all three scales?',
        hint: 'Separate the middle band from both clear decisions.',
        choices: [
          { text: 'Accept Packing, assess the use of Returns and improve Dispatch.', why: 'Packing is below 10%. Returns needs a risk and cost review at 20%. Dispatch exceeds 30%.' },
          { text: 'Accept Packing and Returns, then review Dispatch case by case.', why: 'Only Packing clears the automatic acceptance threshold. Dispatch has already exceeded the conditional band.' },
          { text: 'Require repairs to both Returns and Dispatch.', why: 'Returns is in the middle band. Repair may be appropriate if a wrong reading is costly, but this guideline alone leaves that decision open.' },
        ],
      },
      {
        kind: 'number', answer: 8, unit: '%',
        prompt: 'After a repair, Dispatch has an R&R standard deviation of 0.16 g and a total standard deviation of 2 g. What percentage of study variation comes from R&R?',
        hint: 'Use the ratio of standard deviations, then express it as a percentage.',
        why: '100 × 0.16 ÷ 2 = 8%. The repaired scale clears this variation check. Accuracy against a known weight is a separate question.',
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'Returns shows 20% of study variation and 4% contribution to variance in the same run. Can the analyst apply the under-10% study variation rule to the 4% figure?',
        hint: 'Variance is the square of the standard deviation. Compare the two figures as fractions.',
        choices: [
          { text: 'Yes, because the lower percentage is more precise.', why: 'The columns describe different quantities. A smaller number does not establish greater precision.' },
          { text: 'No, because one of the figures must be a transcription error.', why: 'The two values are consistent. Squaring 0.20 gives 0.04.' },
          { text: 'No, apply that rule to 20% and review the intended use.', why: 'The rule uses standard deviations. A 4% share of variance corresponds to a 20% ratio of standard deviations.' },
        ],
      },
    ],
    takeaway: 'Read the column heading before applying a threshold. A conditional result calls for a decision about the cost of a measurement error.',
  },
  // https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15
  {
    id: 'variant-null',
    title: 'test two claims about late decisions',
    topic: 'CPHQ · confidence intervals for differences and ratios',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'When two groups have equal risk, subtracting gives a risk difference of 0 and dividing gives a risk ratio of 1. Check the appropriate value against the confidence interval. Then check the smallest effect that would justify a change.',
    example: 'If both workflows have an 8% late rate, the difference is 8% − 8% = 0 percentage points. The ratio is 8% ÷ 8% = 1.',
    evidence: {
      kind: 'table', caption: 'Two separate trials of late decisions · new workflow compared with usual practice. Lower risk is better.',
      headers: ['Trial', 'Measure', 'Estimate', '95% interval'],
      rows: [['A', 'Risk difference', '−3 points', '−5 to −1 points'], ['B', 'Risk ratio', '0.86', '0.69 to 1.07']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Which trial’s interval excludes equal risk?',
        hint: 'Check zero on the subtraction scale and one on the division scale.',
        choices: [
          { text: 'Both trials, because both intervals exclude zero.', why: 'Trial B is a ratio. Its interval includes 1, so equal risk remains compatible with those data.' },
          { text: 'Only A, because every value in its interval is below zero.', why: 'Trial A is consistent with a reduction of 1 to 5 percentage points. Trial B allows both a reduction and an increase.' },
          { text: 'Only B, because its estimate is less than one.', why: 'The estimate favors the new workflow. Its upper limit of 1.07 still allows a 7% relative increase.' },
        ],
      },
      {
        kind: 'number', answer: 1, unit: 'percentage points',
        prompt: 'Funding requires at least a 2-point reduction. What is the smallest reduction compatible with trial A’s displayed interval? Enter a positive magnitude.',
        hint: 'Look for the end closest to equal risk.',
        why: 'The upper end of −1 point corresponds to a 1-point reduction. The interval excludes zero but still allows a benefit below the funding threshold.',
      },
    ],
    takeaway: 'An interval can exclude equal risk and still leave a meaningful operational decision unresolved.',
  },
  // https://www.cdc.gov/field-epi-manual/php/chapters/analyze-interpret-data.html
  {
    id: 'variant-case-control',
    title: 'investigate a cluster of duplicate claims',
    topic: 'CPHQ · unmatched case-control studies',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'A case-control study starts by sampling people or records according to the outcome. In an unmatched study, compare the odds of prior exposure in cases with those in controls. The sampling design usually leaves the population at risk unknown.',
    example: 'If 12 cases used an old form and 6 used a new one, the cases’ odds of old-form use are 12 ÷ 6 = 2. If controls have odds of 1, the odds ratio (OR) is 2.',
    evidence: {
      kind: 'table', caption: 'Investigators sampled 50 duplicate claims and 72 controls without duplicates from the same period. Form version preceded submission.',
      headers: ['Sample', 'Old form', 'New form'],
      rows: [['Cases', '30', '20'], ['Controls', '24', '48']],
    },
    challenges: [
      {
        kind: 'number', answer: 3, unit: 'OR',
        prompt: 'What is the odds ratio for old-form use among cases compared with controls?',
        hint: 'Within each row, divide old-form by new-form counts. Then divide the two odds.',
        why: 'Cases have odds of 30 ÷ 20 = 1.5. Controls have odds of 24 ÷ 48 = 0.5. The ratio is 1.5 ÷ 0.5 = 3.',
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'A manager reports that 30 of 54 old-form submissions became duplicates. What would you change before publishing?',
        hint: 'Who chose how many controls appear in the table?',
        choices: [
          { text: 'Report the OR and seek full cohort data to estimate risk.', why: 'The investigators chose the case and control sample sizes. The 54 sampled old forms do not supply the full population denominator.' },
          { text: 'Use 30 of 50 instead, since all 50 are known duplicates.', why: 'That gives the proportion of cases using the old form. It answers a different question from the risk of duplication among old forms.' },
          { text: 'Report that switching forms will cut the risk by two thirds.', why: 'The odds ratio alone establishes neither the risk reduction nor a causal effect. Team experience could also differ by form.' },
        ],
      },
    ],
    takeaway: 'Identify how records entered the sample before choosing the denominator. Selection by outcome changes which risks you can estimate.',
  },
  // CMS 2027 Part C & D Star Ratings Technical Notes, November 4, 2026, printed pp. 101–110.
  // https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf#page=110
  {
    id: 'variant-stars-classes',
    title: 'untangle four Part D measures',
    topic: 'Medicare Stars · D08, D09, D10 and D11',
    programIds: ['payer-pbm'],
    termIds: ['pbm-adherence-measures', 'pbm-pdc', 'pbm-supd', 'pbm-star-ratings'],
    concept: 'For 2027 Stars, use 2025 data. Among eligible members, D08 tests diabetes medication adherence, D09 tests renin-angiotensin system (RAS) antagonist adherence and D10 tests statin adherence. Each requires at least 80% proportion of days covered (PDC) for its own medications. D11 tests for a statin fill among eligible people with diabetes.',
    example: 'A member can reach 90% statin PDC and 72% diabetes medication PDC. If eligible for both measures, that member meets D10 and misses D08.',
    evidence: {
      kind: 'table', caption: 'Three members aged 60 from a larger contract. All qualify for D08 and D11. Each PDC shown has at least two qualifying fill dates and 91 or more treatment days with continuous enrollment. B has a sacubitril/valsartan fill during the RAS treatment period. No other exclusions apply.',
      headers: ['Member', 'Diabetes PDC', 'RAS PDC', 'Statin history'],
      rows: [['A', '85%', '78%', 'One fill'], ['B', '76%', '95%', '80% PDC'], ['C', '90%', '80%', '77% PDC']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'D09 excludes members with a sacubitril/valsartan prescription during the treatment period. Which fraction does this sample contribute to D09?',
        hint: 'Remove exclusions first. Then use only the RAS column and include exactly 80%.',
        choices: [
          { text: '2 of 3', why: 'B and C reach the threshold, but B must leave both counts under the D09 exclusion.' },
          { text: '1 of 2', why: 'A and C remain eligible. Only C reaches 80% for RAS antagonists. A’s diabetes coverage counts toward D08.' },
          { text: '2 of 2', why: 'Both remaining members reach 80% on diabetes medications. Applying that column would answer the wrong question.' },
        ],
      },
      {
        kind: 'number', answer: 1, unit: 'members',
        prompt: 'D10 requires statin fills on at least two distinct dates and statin PDC of at least 80% for success. How many members enter its numerator?',
        hint: 'The sacubitril/valsartan exclusion is specific to D09 here. Review each statin history independently.',
        why: 'B alone reaches 80%. C enters the denominator but misses the threshold. A’s single fill leaves A outside D10.',
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'A report lists only B as meeting D11. All three members qualify for this measure. Which correction should the analyst make?',
        hint: 'D11 asks whether the eligible member received a statin during the measurement year.',
        choices: [
          { text: 'Add C only, since two fill dates are required for statin use.', why: 'The two-date requirement for D11 concerns the diabetes fills used for eligibility. A’s one statin fill qualifies.' },
          { text: 'Replace B with A and C because only those two met D08.', why: 'Meeting the diabetes PDC threshold is a separate outcome. B remains eligible for D11.' },
          { text: 'Count A, B and C because each had a statin fill.', why: 'All three satisfy the D11 numerator. Using the D10 adherence test would wrongly discard A and C.' },
        ],
      },
    ],
    takeaway: 'Apply exclusions to the correct measure, then match each numerator to the right drug class and event.',
  },
];
