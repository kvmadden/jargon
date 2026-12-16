import type { PracticeCase } from './types';

// Original, fictional cohorts. Only the two dated Stars lessons teach CMS rules.
export const qualityDepthCases: PracticeCase[] = [
  // https://www.fda.gov/regulatory-information/search-fda-guidance-documents/statistical-guidance-reporting-results-studies-evaluating-diagnostic-tests-guidance-industry-and-fda
  // https://reach.cdc.gov/sites/default/files/job-aids-resources/Sensitivity_and_Specificity_Final_5_23_2022_508_0.pdf
  {
    id: 'depth-screening',
    title: 'check the records that raised no flag',
    topic: 'CPHQ · specificity and predictive value',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'An independent audit establishes which claims contain errors. Specificity asks how often a clean claim passes. Negative predictive value (NPV) asks how often a claim that passed is actually clean. Both count the same true negatives. Their denominators differ.',
    example: 'Of 50 clean claims, 40 passed. Specificity is 40 ÷ 50 = 80%. Ten erroneous claims also passed. Among the 50 that passed, 40 were clean, so NPV also happens to be 80%. The next sample changes that coincidence.',
    evidence: {
      kind: 'table', caption: 'Audit of all 1,000 claims · the columns show the audit finding',
      headers: ['Screen', 'Error', 'Clean'],
      rows: [['Flagged', '160', '80'], ['Passed', '40', '720']],
    },
    challenges: [
      {
        kind: 'number', answer: 90, unit: '%',
        prompt: 'What is the specificity of this screen?',
        hint: 'Start with the clean column. How many of those claims passed?',
        why: '720 of the 800 clean claims passed. The other 80 were false alarms. Specificity is 720 ÷ 800 = 90%.',
      },
      {
        kind: 'number', answer: 94.7, unit: '%', tolerance: 0.05,
        prompt: 'A manager wants to know how much to trust a pass. Calculate NPV to one decimal place.',
        hint: 'Use both cells in the Passed row. The 40 missed errors belong in the denominator.',
        why: '720 of 760 passes were clean. NPV is 94.7%. Auditing only flagged claims would miss those 40 errors.',
      },
      {
        kind: 'choice', correct: 2,
        evidence: {
          kind: 'table', caption: 'Two audits of 1,000 claims each · independent findings by screen result',
          headers: ['Batch', 'Screen', 'Error', 'Clean'],
          rows: [['First', 'Flagged', '160', '80'], ['First', 'Passed', '40', '720'], ['Second', 'Flagged', '40', '95'], ['Second', 'Passed', '10', '855']],
        },
        prompt: 'The team credits a software upgrade for better NPV. Which interpretation fits both audits?',
        hint: 'Check the fraction of errors detected and the fraction of clean claims passed in each batch.',
        choices: [
          { text: 'The screen detects a larger share of errors.', why: 'It detects 40 of 50 here and 160 of 200 before. Sensitivity stays at 80%.' },
          { text: 'A larger share of flags now represent real errors.', why: 'Only 40 of 135 flags identify errors here. Previously 160 of 240 did. Positive predictive value fell.' },
          { text: 'Lower error prevalence explains the rise in NPV.', why: 'Errors drop from 200 to 50 per 1,000. NPV rises from 720 ÷ 760 = 94.7% to 855 ÷ 865 = 98.8%. The screen still catches 80% of errors and passes 90% of clean claims.' },
        ],
      },
    ],
    takeaway: 'Ask who entered the denominator. Before crediting a better predictive value to the screen, check how common the underlying problem was.',
  },
  // https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-10
  // https://www.cdc.gov/field-epi-manual/php/chapters/analyze-interpret-data.html
  {
    id: 'depth-forest',
    title: 'read the uncertainty behind three estimates',
    topic: 'CPHQ · forest plots and study design',
    programIds: [],
    termIds: [],
    concept: 'This forest plot compares the risk of missing a visit with reminders against the risk under usual scheduling. Each point is a risk ratio (RR). Each line is its 95% confidence interval. Equal risk gives a ratio of 1. A lower ratio favors reminders here.',
    example: 'A missed-visit rate of 6% against 8% gives RR = 0.75. A confidence interval from 0.50 to 1.12 includes both a reduction and a possible increase, even with that promising estimate.',
    evidence: {
      kind: 'forest', caption: 'Missed visits by day 30 · reminders vs usual scheduling · RR with 95% intervals',
      reference: 1,
      rows: [['North', 0.70, 0.55, 0.89], ['Central', 0.88, 0.65, 1.19], ['South', 1.24, 1.04, 1.48]],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Which site has an estimate favoring reminders and an interval that includes equal risk?',
        hint: 'Find a point below 1 whose interval reaches or crosses 1.',
        choices: [
          { text: 'North', why: 'North’s entire interval lies below 1, from 0.55 to 0.89.' },
          { text: 'Central', why: 'The estimate is 0.88. Its interval of 0.65 to 1.19 spans equal risk, a benefit and a possible increase in missed visits.' },
          { text: 'South', why: 'Even the lower bound of 1.04 is above 1. More missed visits would be unfavorable.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'Another site has last year’s full roster, reminder records and complete 30-day follow-up. Which design directly estimates missed-visit risk both with and without reminders?',
        hint: 'You need the number at risk in each group before you count missed visits.',
        choices: [
          { text: 'Group the roster by reminder status before the first visit. Compare missed-visit rates.', why: 'A retrospective cohort preserves the number at risk in each group. Compare 30-day risks. Differences in who received reminders could still confound the comparison.' },
          { text: 'Match each missed visit to an attended visit. Compare prior reminder rates.', why: 'A matched case-control sample fixes the number of attendees per missed visit. It loses the original risk denominators.' },
          { text: 'Group patients by reminder status. Compare the number of missed visits per person-day.', why: 'Person-days yield an event rate. The requested risk is the share of people who missed at least one visit in 30 days.' },
        ],
      },
      {
        kind: 'brief',
        prompt: 'A director wants one sentence for the rollout meeting. Summarize the three sites and propose the next check before expansion.',
        hint: 'Say what the event was and where the signal changes direction. Avoid counting votes or averaging the three ratios.',
        followUp: {
          prompt: 'South says it sent reminders only to people with a previous missed visit. What changes in your interpretation? Ask for one comparison before the next meeting.',
          example: 'South may have selected a group already more likely to miss a visit. Compare people with similar prior attendance at South, checking that both reminder and usual scheduling groups exist within each stratum. If they do not, we need a different comparison.',
        },
        criteria: [
          'I described the risk of missed visits and named the comparison.',
          'I identified the lower risk at North, uncertainty at Central and higher risk at South.',
          'I proposed a concrete check and avoided claiming that reminders caused the differences.',
        ],
        example: 'Compared with usual scheduling, reminders were associated with fewer missed visits at North and more at South, with uncertainty at Central, so I would check who received reminders and how each site recorded attendance before expanding.',
      },
    ],
    takeaway: 'Read the event, the direction and the interval together. Check study design and differences between sites before combining their results.',
  },
  // https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15
  {
    id: 'depth-benefit-harm',
    title: 'put benefit and harm on the same clock',
    topic: 'CPHQ · NNT and NNH',
    programIds: [],
    termIds: [],
    concept: 'For each outcome, take the absolute difference in risks over a stated period. Divide 1 by that difference expressed as a proportion and round up. NNTB describes one additional beneficial outcome. NNTH, sometimes called NNH, describes one additional harmful outcome. Report what happened and over how long.',
    example: 'Over 90 days, a service reduces a problem from 10% to 6%. The absolute reduction is 0.04. About 25 people need the service for one additional person to avoid the problem over 90 days.',
    evidence: {
      kind: 'table', caption: 'Randomized reminder trial · 500 people per arm · people with at least one event',
      headers: ['Event', 'Usual', 'Reminders'],
      rows: [['Missed visit by day 90', '75', '45'], ['Unwanted contact by day 30', '5', '10'], ['Unwanted contact by day 90', '10', '20']],
    },
    challenges: [
      {
        kind: 'number', answer: 17, unit: 'people',
        prompt: 'How many people would need reminders for one additional person to avoid a missed visit by day 90? Round up.',
        hint: 'Use 500 as the denominator for each arm. Take the reciprocal of the difference in risk.',
        why: 'The absolute reduction is (75 − 45) ÷ 500 = 0.06. The reciprocal is 16.67, which rounds up to 17 people over 90 days.',
      },
      {
        kind: 'number', answer: 50, unit: 'people',
        prompt: 'Calculate the number needed to harm (NNTH) for unwanted contact by day 90.',
        hint: 'Use the cumulative day-90 counts. People in the day-30 row may appear again at day 90.',
        why: 'The increase is (20 − 10) ÷ 500 = 0.02. One additional person experiences unwanted contact per 50 assigned to reminders over 90 days.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'How should the group describe the effects per 100 people over 90 days?',
        hint: 'Translate both effects to the same number of people without assuming equal severity.',
        choices: [
          { text: 'Report a net benefit for 33 people by subtracting NNT from NNH.', why: 'The numbers are reciprocals of different risk differences. Their subtraction has no useful interpretation.' },
          { text: 'Report six fewer people missing visits and two more with unwanted contact.', why: 'That preserves both absolute effects and the time period. Consider severity, uncertainty and preferences before deciding.' },
          { text: 'Report six fewer people missing visits and one more with unwanted contact.', why: 'One extra person per 100 comes from day 30. The table counts people with events, and day 90 has twice that excess.' },
        ],
      },
    ],
    takeaway: 'Use one comparison, one time period and a common population size. Keep the outcomes separate so people can weigh their importance.',
  },
  // https://www.ahrq.gov/talkingquality/measures/types.html
  // https://psnet.ahrq.gov/primer/culture-safety
  {
    id: 'depth-culture',
    title: 'respond to a missed callback fairly',
    topic: 'CPHQ · Donabedian and Just Culture',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'In the Donabedian model, structure describes resources, process describes what teams do and outcome describes what changes for the person. Just Culture examines both working conditions and individual behavior. The severity of an outcome alone cannot establish how someone acted.',
    example: 'A team can fund an interpreter service, use it on eligible calls and ask members to explain the next step. Those checks measure available support, actual use and member understanding, respectively.',
    evidence: {
      kind: 'flow', caption: 'A member calls again after a promised callback never arrived',
      steps: ['Both shifts have access to the callback queue', 'Morning staff submit the request', 'Evening staff see an empty queue', 'The member still cannot explain how to appeal'],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'Which dashboard puts a structure measure first, a process measure second and an outcome measure third?',
        hint: 'Look for capacity, then a completed activity, then the effect on a member.',
        choices: [
          { text: 'Calls returned on time, staffed hours, member understanding', why: 'A completed callback is an activity. Staffed hours measure capacity. Swap the first two.' },
          { text: 'Staffed hours, member understanding, calls returned on time', why: 'The final two are reversed. A completed call can still leave the member confused.' },
          { text: 'Staffed hours, calls returned on time, member understanding', why: 'This shows the team’s capacity, whether it followed through and what members understood.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'A supervisor believes evening staff ignored the request. What is the best next step after arranging support for this member?',
        hint: 'The timeline records what staff saw. What evidence would explain why?',
        choices: [
          { text: 'Classify the omission as reckless because the member could have missed an appeal deadline.', why: 'Potential harm makes the event urgent. It does not establish that anyone consciously disregarded a substantial risk.' },
          { text: 'Compare the queue logs with both shifts’ accounts and reproduce the handoff using a test record.', why: 'This can distinguish a routing fault, an unintended slip and a deliberate workaround. Ask what staff knew and what alternatives they had.' },
          { text: 'Close the review as a software problem because the evening screen was empty.', why: 'An empty screen could reflect a filter, a role setting or a routing error. The cause remains open.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        evidence: {
          kind: 'table', caption: 'Retest after correcting a hidden filter · the same 20 requests in each row',
          headers: ['Check', 'Count'],
          rows: [['Visible to the next shift', '20'], ['Returned on time', '19'], ['Member could explain next step', '12'], ['Understanding unmeasured', '8']],
        },
        prompt: 'What can the quality lead say with confidence?',
        hint: 'Distinguish a missing observation from a measured failure.',
        choices: [
          { text: 'All 20 tasks arrived. Twelve members showed understanding.', why: 'Visibility was verified for the test set. Missing outcome data still limit conclusions about members.' },
          { text: 'All 20 members understood the next step because every task arrived.', why: 'A visible task is several steps removed from a member’s understanding.' },
          { text: 'Eight members could not explain what to do after the callback.', why: 'No assessment was recorded for those eight. Their understanding is unknown.' },
        ],
      },
    ],
    takeaway: 'Reconstruct the handoff before assigning responsibility. Verify that the fix reached the member as well as the queue.',
  },
  // https://www.ihi.org/sites/default/files/SafetyToolkit_FailureModesandEffectsAnalysis.pdf
  // https://asq.org/quality-resources/dmaic
  {
    id: 'depth-risk',
    title: 'when two failures tie for first',
    topic: 'Six Sigma · FMEA, DMAIC and DMADV',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'A failure modes and effects analysis (FMEA) can rank potential failures using a risk priority number (RPN). Here the team multiplies severity, likelihood and difficulty of detection. Larger values mean greater concern. These local ratings help prioritize discussion and cannot quantify the chance of harm.',
    example: 'One address error scores 4 for severity, 3 for likelihood and 2 for detection difficulty. Its RPN is 24. A validation check that reduces detection difficulty to 1 would bring the rating to 12 if the other assumptions hold.',
    evidence: {
      kind: 'table', caption: 'Appeals team ratings from 1 to 10 · S = severity, L = likelihood, D = difficulty detecting the error',
      headers: ['Failure', 'S', 'L', 'D'],
      rows: [['Lost appeal', '10', '2', '4'], ['Duplicate letter', '2', '8', '5'], ['Late status', '3', '4', '3']],
    },
    challenges: [
      {
        kind: 'number', answer: 80, unit: 'RPN points',
        prompt: 'What is the RPN for a lost appeal?',
        hint: 'Multiply the three ratings in a single row.',
        why: '10 × 2 × 4 = 80. A duplicate letter scores 2 × 8 × 5 = 80 as well.',
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The team agreed to review every severity-10 failure before launch. Which recommendation follows its policy?',
        hint: 'Look at the separate components behind the two identical ratings.',
        choices: [
          { text: 'Match each submitted appeal to a receipt and investigate any gaps.', why: 'The policy resolves the tie. An unmatched submission can reveal a loss. Validate the control with deliberately unmatched test records.' },
          { text: 'Use a single check for both failures because their scores match.', why: 'Equal totals hide different severity and detectability. Preventing duplicate letters would not necessarily catch a lost appeal.' },
          { text: 'Review only duplicate letters because they occur more often.', why: 'Likelihood matters, but the policy requires reviewing the severity-10 failure before launch.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'One team will improve today’s receipt checks. A second will design a new appeals service from scratch. Which method fits each assignment?',
        hint: 'DMAIC ends in Improve and Control. DMADV ends in Design and Verify.',
        choices: [
          { text: 'DMADV for the existing checks and DMAIC for the new service', why: 'The existing checks have a baseline and need improvement. The new service needs a design and a way to verify it.' },
          { text: 'FMEA alone for both assignments', why: 'FMEA helps surface failures in either project. The teams still need to build, test and sustain or verify the work.' },
          { text: 'DMAIC for the existing checks and DMADV for the new service', why: 'Both start with Define, Measure and Analyze. The teams then either improve and sustain an existing process or design and verify a new one.' },
        ],
      },
    ],
    takeaway: 'A ranking can start the conversation. State the decision rule, inspect severity separately and test a control against the failure it should catch.',
  },
  // https://www.itl.nist.gov/div898/handbook/prc/section4/prc422.htm
  // https://online.stat.psu.edu/stat200/Lesson10
  // https://online.stat.psu.edu/stat502/Lesson02
  {
    id: 'depth-anova',
    title: 'compare three ways to route a case',
    topic: 'CPHQ · one-way ANOVA',
    programIds: [],
    termIds: [],
    concept: 'One-way analysis of variance (ANOVA) tests whether all group means are equal for a quantitative outcome. The standard independent-groups model assumes independent observations, normally distributed errors within groups and equal population variances. Review the study design and check the residuals.',
    example: 'If the same ten staff members each try every workflow, their times are linked across groups. Use a method that accounts for repeated measurements. Collecting more times per person does not make those observations independent.',
    evidence: {
      kind: 'table', caption: 'A separate trial · each reviewer is randomly assigned to one workflow and times one standardized task',
      headers: ['Route', 'Reviewers', 'Mean min', 'SD min'],
      rows: [['A', '40', '10', '3'], ['B', '40', '11', '3'], ['C', '40', '12', '3']],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'The reviewers work independently. Residual plots look roughly normal with similar spread. Which analysis directly tests whether all three mean times are equal?',
        hint: 'There is one categorical factor and one continuous response.',
        choices: [
          { text: 'One-way independent-groups ANOVA', why: 'There are three independent groups and a quantitative outcome. The design and residual checks support this model.' },
          { text: 'One-way repeated-measures ANOVA', why: 'A repeated-measures comparison needs linked observations. Each reviewer tried only one workflow.' },
          { text: 'A linear trend test across routes A to C', why: 'A trend test targets a particular pattern. It could miss a difference confined to route B. The team wants to detect any difference among the three means.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'The overall test gives p = 0.014 at α = 0.05. The team wants all three pairwise comparisons with a 5% limit on the chance of any false positive across them. Which plan fits?',
        hint: 'The overall null says every population mean is equal. Rejecting that statement leaves several possibilities.',
        choices: [
          { text: 'Use the overall p-value for each pairwise difference.', why: 'The overall test checks the joint hypothesis. A strong contrast between A and C can drive the result while comparisons involving B remain uncertain.' },
          { text: 'Compare routes B and C separately against route A.', why: 'Comparisons against a common reference leave out B versus C. The team asked about every pair.' },
          { text: 'Use Tukey intervals for all pairs and report minutes saved.', why: 'A procedure such as Tukey’s can compare all pairs while accounting for multiple comparisons. Check practical significance too.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'A follow-up team has 12 reviewers try every route. They plan to enter 36 rows into the same independent-groups test. What needs attention first?',
        hint: 'Count how many independent people produced the data.',
        choices: [
          { text: 'Average the three times for each reviewer before testing.', why: 'Each reviewer’s average blends all routes. The analyst loses the very differences the study set out to compare.' },
          { text: 'Randomize route order and pool the 36 times as independent.', why: 'Randomizing order can balance practice effects. The three times from one reviewer can still be correlated.' },
          { text: 'Account for repeated observations within each reviewer.', why: 'The 36 measurements come from 12 people. A repeated-measures design preserves the links and can account for reviewer differences.' },
        ],
      },
    ],
    takeaway: 'Check who generated the observations first. A significant overall comparison still leaves the size and location of the differences to investigate.',
  },
  // CMS 2027 Part C & D Star Ratings Technical Notes, updated November 4, 2026.
  // D08, printed pp. 101–103. Measurement year 2025. The teaching counts are synthetic.
  // https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf#page=110
  {
    id: 'depth-d08',
    title: 'audit the diabetes adherence denominator',
    topic: 'Medicare Stars · D08 exclusions',
    programIds: ['payer-pbm'],
    termIds: ['pbm-adherence-measures', 'pbm-pdc', 'pbm-star-ratings'],
    concept: 'For 2027 Stars, CMS D08 uses 2025 data. Start with adults with qualifying diabetes medication fills on at least two dates, a treatment period of at least 91 days and no enrollment gaps during that period. Apply exclusions before counting who reached 80% proportion of days covered (PDC). Here we use the CMS notes dated November 4, 2026 and fictional records.',
    example: 'Remove an excluded member from the denominator regardless of PDC. If that member also met the threshold, remove them from the preliminary numerator. A count of 41 out of 50 then becomes 40 out of 49.',
    evidence: {
      kind: 'table', caption: '2027 Stars D08 · 2025 data · the three exclusion groups do not overlap. All members met the initial criteria.',
      headers: ['Group', 'Members', 'PDC ≥80%'],
      rows: [['Before exclusions', '112', '90'], ['Hospice in 2025', '5', '4'], ['End-stage renal disease in 2025', '3', '2'], ['Insulin prescription in treatment period', '4', '3']],
    },
    challenges: [
      {
        kind: 'number', answer: 100, unit: 'members',
        prompt: 'How many members remain in the D08 denominator after these exclusions?',
        hint: 'Use the Members column. The first row includes all three excluded groups.',
        why: '112 − 5 − 3 − 4 = 100. If a member appeared in two exclusion groups, you would remove that person only once.',
      },
      {
        kind: 'number', answer: 81, unit: '%',
        prompt: 'After applying the exclusions to both counts, what percentage of eligible members met the threshold?',
        hint: 'First subtract the excluded members with PDC of at least 80% from 90. Then divide by the eligible count.',
        why: '90 − 4 − 2 − 3 = 81 qualifying members. With 100 eligible, the rate is 81%. Keeping all 90 in the numerator would overstate performance.',
      },
      {
        kind: 'choice', correct: 0,
        evidence: {
          kind: 'table', caption: 'Another 2025 record · otherwise eligible, with no hospice or renal exclusions',
          headers: ['Event', 'Date'],
          rows: [['Only insulin prescription', 'January 7'], ['First qualifying D08 medication', 'April 1'], ['Next qualifying fill', 'May 1'], ['Treatment period ends', 'December 31']],
        },
        prompt: 'CMS specifies that the insulin exclusion applies during the D08 treatment period. How should the analyst handle this record?',
        hint: 'Start the treatment period at the first qualifying D08 fill. Compare the insulin date with that window.',
        choices: [
          { text: 'Keep the member in the denominator and assess PDC.', why: 'The only insulin prescription precedes April 1. It falls outside the treatment period for this record.' },
          { text: 'Exclude the member because both dates are in 2025.', why: 'The insulin rule uses the treatment period, which begins here on April 1. The calendar year alone is too broad.' },
          { text: 'Count the member as meeting the threshold because there are two fills.', why: 'Two qualifying dates help establish eligibility. You still need the PDC calculation to assess the numerator.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'After the data correction, the reported rate rises from about 80.4% to 81%. What can the team claim?',
        hint: 'Which underlying events actually changed?',
        choices: [
          { text: 'Outreach improved adherence by about 0.6 percentage points.', why: 'The same fill histories generated both results. This change cannot show what outreach achieved.' },
          { text: 'Nine members fell below the PDC threshold during the audit.', why: 'Those nine people still had PDC of at least 80%. They left the measure population.' },
          { text: 'The new rate reflects a change in who was counted.', why: 'The numerator and denominator changed together. Link a program evaluation to actual changes in behavior and a suitable comparison.' },
        ],
      },
    ],
    takeaway: 'Use the specification for the correct rating year. Reconcile both counts and distinguish a reporting correction from a change in care.',
  },
  // CMS 2027 Part C & D Star Ratings Technical Notes, updated November 4, 2026.
  // D11, printed pp. 109–110. Measurement year 2025.
  // https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf#page=118
  {
    id: 'depth-supd',
    title: 'spot the wrong rule in a statin report',
    topic: 'Medicare Stars · D11 SUPD',
    programIds: ['payer-pbm'],
    termIds: ['pbm-supd', 'pbm-adherence-measures', 'pbm-star-ratings'],
    concept: 'For 2027 Stars, D11 measures statin use in persons with diabetes (SUPD) using 2025 data. Among otherwise eligible members ages 40–75, look for diabetes medication fills on at least two different dates. The first must be at least 90 days before year-end. A qualifying statin fill during the measurement year meets the numerator.',
    example: 'A qualifying member has one statin fill and no refills in 2025. That fill satisfies the SUPD numerator. Whether the member had enough supply for 80% of days is a separate adherence question.',
    evidence: {
      kind: 'table', caption: 'Four sample records from a larger contract · all age 60, enrolled all year, with no exclusions. Each row has two diabetes fills on distinct dates.',
      headers: ['Member', 'Days from first diabetes fill to year-end', 'Statin fills in 2025'],
      rows: [['A', '90', '1'], ['B', '89', '2'], ['C', '170', '0'], ['D', '220', '1']],
    },
    challenges: [
      {
        kind: 'number', answer: 3, unit: 'members',
        prompt: 'How many of these four records enter the denominator?',
        hint: 'The timing rule includes exactly 90 days. Test eligibility before checking statin use.',
        why: 'A, C and D meet the timing requirement. B falls one day short. C remains eligible despite having no statin fill.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'Which numerator should the analyst report for this subset?',
        hint: 'Start with the members who qualified. One statin fill suffices.',
        choices: [
          { text: 'A, B and D', why: 'B has two statin fills but does not meet the first diabetes fill timing rule.' },
          { text: 'A and D', why: 'Both belong in the denominator and had a qualifying statin fill. The subset contributes two successes among three eligible members.' },
          { text: 'D only', why: 'The timing rule includes exactly 90 days. A qualifies at that boundary and had one statin fill, just like D.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        evidence: {
          kind: 'table', caption: 'Another otherwise eligible 60-year-old member · 2025 coverage history',
          headers: ['Check', 'Record'],
          rows: [['Enrollment gap', 'June 1–30 only'], ['Diabetes fills', 'February 1 and May 1'], ['Statin fill', 'September 1']],
        },
        prompt: 'The 2027 D11 rule allows one enrollment gap of up to one calendar month. A reused D08 filter rejects any gap. How should the analyst correct the D11 report?',
        hint: 'Read the enrollment rule for the measure being reported. June is one calendar month.',
        choices: [
          { text: 'Keep the rejection because every Part D measure uses the same enrollment test.', why: 'The D11 specification explicitly allows this gap. A rule from another measure can remove an eligible member.' },
          { text: 'Restore the denominator only because the statin fill came after the gap.', why: 'The September fill was within the measurement year while the member was enrolled. It qualifies for the numerator.' },
          { text: 'Restore the member to both counts and retest other records using the D11 rule.', why: 'The one-month gap is allowed. The diabetes fills establish eligibility and the September statin fill satisfies the numerator.' },
        ],
      },
    ],
    takeaway: 'Before reconciling two reports, check the rating year, eligible population, time window and event each measure counts.',
  },
];
