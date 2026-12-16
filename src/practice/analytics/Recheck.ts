// Independent scenarios. Each tuple holds the prompt, options, zero-based key and rationale.
export const rechecks = {
  voice: [
    '“the interpreter arrived after we’d already made the decision.” which measure best captures that experience across visits requiring an interpreter for a decision?',
    [
      'requests filled within the service standard (%)',
      'visits with interpreter use documented (%)',
      'patients reporting support before choosing (%)',
      'decisions charted after interpreter check-in (%)',
    ],
    2, 'the question is whether patients had language support when they chose. a clinician can write the note long after the conversation. include visits where the interpreter never arrived.',
  ],
  timeliness: [
    'the lab logs 50 critical results. of those due by now, 30 have timely acknowledgments, 4 have late ones and 6 are overdue. the remaining 10 are due tomorrow. what share of results due by now met the deadline?',
    ['75%', '60%', '85%', '88%'],
    0, '40 deadlines have passed. 30 ÷ (30 + 4 + 6) = 75%. counting all 50 penalizes work still in time. counting only 34 replies hides the six overdue results.',
  ],
  mailing: [
    'a printer still drops a page twice a week. a new page counter catches nearly every incomplete packet before it leaves. in this FMEA, higher scores mean greater risk. which score should fall first?',
    [
      'severity if a deficient packet arrives',
      'frequency of the initial printing failure',
      'occurrence and detection difficulty',
      'difficulty of detecting a missing page',
    ],
    3, 'the counter catches a failure after it happens. the printer still drops pages just as often, and a packet that escapes could cause the same harm. this control improves detection.',
  ],
  orders: [
    'one week, 9 of 120 consent forms contain 14 omissions. weekly audit sizes vary. the board wants the chance a form needs any correction. which chart and first point fit?',
    ['u at 14 ÷ 120', 'p at 9 ÷ 120', 'np at 9', 'p at 14 ÷ 120'],
    1, 'each form either needs correction or passes. nine forms fail, giving 7.5%. a u chart would track the number of omissions per form. np would compare counts with a fixed audit size.',
  ],
  limits: [
    'a p chart pools two blocks of baseline audits from one stable process. the first has 4 late reports out of 50 and the second has 6 out of 150. where does the centerline go?',
    ['4%', '6%', '8%', '5%'],
    3, 'pool the counts. 10 late reports out of 200 give 5%. averaging 8% and 4% gives 6% because it weights both blocks equally despite their different sizes.',
  ],
  signals: [
    'one day’s scan turnaround falls below the lower control limit. faster is desirable. the timestamps check out. what is the strongest next step?',
    [
      'compare the steps and completeness by day',
      'adopt the shift’s staffing pattern for a week',
      'recalculate limits with the new observation',
      'wait for a second low point before reviewing',
    ],
    0, 'an unusually good result can signal a useful change or a shortcut. look for what differed while people remember. one point beyond a limit warrants investigation but cannot establish a new baseline.',
  ],
  runs: [
    'a unit uses a five-point trend rule, counting adjacent ties once, and a six-point shift rule. the fixed median is 12. the latest values are 15, 14, 14, 12, 11, 10. which pattern do these six values show?',
    ['a downward shift only', 'both a trend and a shift', 'a falling trend only', 'neither a trend nor a shift'],
    2, 'collapse the repeated 14. the five distinct points fall from 15 to 10. the 12 counts toward direction. the sequence crosses the median, so it cannot form a shift on one side.',
  ],
  waits: [
    'a clock error added exactly six minutes to every recorded wait. the dashboard shows a mean of 24 minutes, median of 21 and standard deviation of 8. after correction, what should it show, in that order?',
    ['18, 15, 2', '18, 15, 8', '18, 21, 8', '18, 15, 6'],
    1, 'subtract six from every wait and both measures of location move by six. the distances from the new mean stay identical. standard deviation measures that spread, so it stays at eight.',
  ],
  '95% CI': [
    'two clinics’ 95% intervals for mean wait overlap slightly. the valid 95% interval for the difference, east minus west, is −4.2 to −0.6 minutes. what can the director say?',
    [
      'east has a shorter mean wait at the 5% significance level',
      'the overlap rules out a significant difference in means',
      'west has a shorter mean wait at the 5% significance level',
      'at least 95% of east patients wait less than west patients',
    ],
    0, 'read the interval for the comparison itself. every value for east minus west is negative, and zero is outside. separate intervals can overlap even with a significant difference. the result describes group means.',
  ],
  tests: [
    'two clinics each sample 60 different people. visit durations are roughly normal, with standard deviations of 4 and 15 minutes. observations are independent. which test directly compares mean durations without assuming equal variances?',
    ['paired t test', 'pooled two-sample t test', 'Welch’s t test', 'Mann–Whitney U test'],
    2, 'equal group sizes do not create pairs. Welch’s test allows each group its own variance. the pooled test assumes a common variance. Mann–Whitney compares ranks.',
  ],
  studies: [
    'an analyst selects 50 fallers and 100 nonfallers at random within outcome groups on one ward. 20 in each group had previously moved rooms. without matching, which association of moving with falls can this sample estimate directly?',
    ['risk ratio · 2.00', 'odds ratio · 2.00', 'risk ratio · 2.67', 'odds ratio · 2.67'],
    3, 'selection started with the outcome, making this a case-control study. the odds of a prior move are 20/30 versus 20/80. their ratio is 2.67. dividing 40% by 20% compares exposure proportions. the sample cannot give fall risks directly.',
  ],
  alerts: [
    'a screen flags 90% of true cases and is negative in 95% of people without the condition. in 1,000 people, 20 have the condition. about what percentage of positive screens are true cases?',
    ['90%', '95%', '37%', '27%'],
    3, 'expect 18 true positives and 49 false positives from the other 980 people. the positive predictive value is 18 ÷ (18 + 49), about 27%. dividing 18 by 49 gives odds instead of a probability.',
  ],
  risk: [
    'in a randomized pilot, 12 of 200 patients on the new pathway and 8 of 200 on usual care made an avoidable return within 30 days. what is the point estimate for one additional return?',
    ['one per 25 patients', 'one per 50 patients', 'one per 100 patients', 'one per 17 patients'],
    1, 'the rates are 6% and 4%. the absolute increase is two percentage points. 1 ÷ 0.02 gives 50 people over 30 days. dividing the four excess returns by both groups combined would double that estimate.',
  ],
  speed: [
    'a clinic reserves morning appointments to cut urgent waits. it tracks urgent wait time and routine wait time to detect displaced demand. which third measure best shows whether staff actually implemented the change?',
    [
      'urgent requests seen the same day (%)',
      'reserved slots eventually taken by urgent patients (%)',
      'mornings opening with the agreed capacity held (%)',
      'routine bookings displaced by urgent requests (%)',
    ],
    2, 'the change is protecting capacity each morning. check that behavior at opening. filling the slots depends on demand, same-day access reflects results, and moving routine visits tracks a possible trade-off.',
  ],
  mix: [
    'routine referrals meet the deadline 90% of the time and complex referrals 60%. routine cases grew from 40% to 70% of volume. what is today’s rate using the original mix, and what is the observed rate today?',
    ['72% and 81%', '81% and 72%', '75% and 81%', '72% and 75%'],
    0, 'the original mix gives 0.40 × 90% + 0.60 × 60% = 72%. today’s mix gives 0.70 × 90% + 0.30 × 60% = 81%. the nine-point gap comes from the weights applied to the same two rates.',
  ],
  tracer: [
    'three handoffs lack entries in a mandatory receipt field. a separate log verifies delivery for two. the third has no other evidence yet. what should the audit record?',
    ['three field omissions and three failed handoffs', 'three field omissions and one unknown handoff', 'one field omission and one unknown handoff', 'one field omission and one failed handoff'],
    1, 'all three required fields are blank. two receipts are independently verified. the third is unknown. record the documentation issue and trace the remaining handoff before classifying it.',
  ],
  charter: [
    'a pilot must include one urban and one rural clinic. the coach has 9 hours. urban A requires 7 hours for 90 visits, B requires 4 for 65. rural C needs 5 for 35, D needs 2 for 8. which feasible pair reaches the most visits?',
    ['A + D', 'B + C', 'B + D', 'A + C'],
    1, 'B and C use nine hours for 100 visits. A and D use the same hours for 98. A and C would exceed the limit. a busy site can leave too little time for its partner.',
  ],
  reach: [
    'two units each see 60% of booked patients. north books 80 of 100 eligible people. south books 50 of 100. how much higher is north’s reach among all eligible people?',
    ['18 percentage points', '30 percentage points', 'zero percentage points', '48 percentage points'],
    0, 'north sees 48 of 100 and south sees 30 of 100. booking creates an 18-point gap despite identical attendance among patients who got appointments.',
  ],
  fairness: [
    'a scheduler follows a shortcut encouraged by coworkers, believing the system will catch every mismatch. no one is harmed. which response best fits the evidence so far?',
    ['treat it as a slip and simplify the screen', 'treat it as a knowledge gap and retrain', 'review it as conscious disregard of danger', 'coach and examine what rewards the shortcut'],
    3, 'the shortcut is intentional but the risk appears underestimated. this supports an at-risk interpretation. examine incentives and system behavior. a lucky outcome does not settle accountability.',
  ],
  forest: [
    'a process aims to prevent delays. ratios use new ÷ usual and differences use new − usual. which 95% interval lies entirely on the side of lower risk for the new process?',
    ['risk ratio 0.70 to 1.03', 'risk difference −5.0 to +1.0 points', 'risk ratio 1.01 to 1.20', 'risk difference −3 to −0.2 points'],
    3, 'differences use zero for equal risk. both endpoints are negative, so the new process has fewer delays across that interval. ratios use one. the interval from 1.01 to 1.20 favors usual care.',
  ],
  agreement: [
    'two auditors agree on 96 of 100 records. they both clear 94 and both flag 2. the remaining four are split evenly between them. which check directly tests whether both missed problems?',
    ['independently verify a sample cleared by both', 'estimate kappa for all 100 records', 'send the four disagreements to a third reviewer', 'repeat the audit only on cases either flagged'],
    0, 'two people can agree on the same wrong call. checking only disagreements misses shared errors. compare the records they both cleared against a trusted independent assessment.',
  ],
} as const;
