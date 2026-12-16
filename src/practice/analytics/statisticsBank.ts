export const statisticsBank = {
  forest: [
    [
      'a forest plot shows the risk of a failed transfer for the old system divided by the new. the ratio is 1.25 with a 95% interval of 0.80 to 2.00. how should a report show new divided by old?',
      ['0.80 (0.80 to 2.00)', '0.80 (0.50 to 1.25)', '0.80 (0.50 to 1.20)', '0.75 (0.50 to 1.25)'],
      1, 'take reciprocals and reverse the endpoints. 1 ÷ 2.00 gives 0.50 and 1 ÷ 0.80 gives 1.25. equal risk is still inside the interval.',
    ],
    [
      'the outcome on a referral plot is successful contact. the risk ratio for text plus phone versus phone alone is 1.12 (95% CI 1.04 to 1.21). which caption fits?',
      ['12 more contacts per 100 referrals', '12% higher chance with text plus phone', '12% lower probability of a missed contact', '12% higher contact rate with phone alone'],
      1, 'read the outcome and numerator before choosing a direction. here a successful event is more frequent with text plus phone. the absolute gain and relative drop in misses depend on the baseline.',
    ],
    [
      'a fixed-effect plot uses inverse-variance weights. two studies report mean differences in minutes. their standard errors are 2 and 6. how much weight does the more precise study receive relative to the other?',
      ['3 times as much', 'one third as much', '9 times as much', 'one ninth as much'],
      2, 'variance is the square of the standard error. the weights are proportional to 1/4 and 1/36. the study with the narrower interval gets nine times the weight.',
    ],
    [
      'a messaging pilot shows a significant drop in missed visits for adults, but the adolescent interval crosses equal risk. the team claims the effect differs by age. what analysis directly checks that claim?',
      ['test the age-by-intervention interaction', 'compare each age group’s p-value with 0.05', 'pool both age groups and retest the overall effect', 'compare baseline attendance by age group'],
      0, 'test the difference between the effects on the chosen scale. the smaller group could have a wider interval even if both groups had the same estimated effect.',
    ],
    [
      'a review of late reports shows a pooled risk ratio of 0.82 (95% CI 0.74 to 0.91). its 95% prediction interval is 0.57 to 1.18. what should a new, comparable lab plan for?',
      ['average risk lower, local drop of at least 9%', 'average risk lower, local drop of exactly 18%', 'average effect unresolved, local risk may rise', 'average risk lower, local risk may rise'],
      3, 'the confidence interval describes uncertainty in the average effect. the prediction interval also reflects variation across settings. it extends above 1, so measure local results.',
    ],
    [
      'only two trials enter a review. the assigned weights are 80% for a 3-minute decrease and 20% for a 5-minute increase. the plot uses new minus usual time. where should the pooled diamond be centered?',
      ['−1.4 minutes', '+1.0 minute', '−3.4 minutes', '+1.4 minutes'],
      0, 'use signed differences. 0.80 × (−3) + 0.20 × 5 = −1.4. the simple average of +1 minute would give equal influence to both trials.',
    ],
  ],
  agreement: [
    [
      'two auditors grade documentation gaps as none, minor, major or critical. the team wants an adjacent mismatch to count less than a three-level mismatch. which chance-adjusted measure fits?',
      ['unweighted Cohen’s kappa', 'Spearman rank correlation', 'weighted Cohen’s kappa', 'percent within one level'],
      2, 'choose weights before looking at the results. weighted kappa can give partial credit for nearby grades. rank correlation can remain high even when one auditor systematically grades higher.',
    ],
    [
      'one abstractor labels 20% of charts incomplete. another labels 30% incomplete. if they applied labels independently at those rates, what total agreement would you expect?',
      ['6%', '50%', '56%', '62%'],
      3, 'both calling a chart incomplete contributes 0.20 × 0.30 = 0.06. both calling it complete contributes 0.80 × 0.70 = 0.56. include both routes to a match.',
    ],
    [
      'a new audit tool reports 100% agreement and a blank kappa. both reviewers marked every one of 80 charts complete. what most likely explains the blank?',
      ['the expected agreement also reaches 100%', 'the expected agreement falls to zero', 'reviewers need unequal flag rates', 'only flagged cases count as matches'],
      0, 'the observed and expected match rates are both 1. the numerator and denominator are both zero. try a sample with a useful mix of complete and incomplete records to test discrimination.',
    ],
    [
      'two reviewers each flag 10 of the same 100 letters. their flagged sets have no overlap. the dashboard shows 80% agreement. which chance agreement and kappa are consistent with these ratings?',
      ['80% expected · κ = 0', '82% expected · κ ≈ −0.11', '90% expected · κ = −1.00', '81% expected · κ ≈ −0.05'],
      1, 'chance agreement includes both flagging and clearing. 0.10² + 0.90² = 0.82. the 80 matches are all shared clears. κ = (0.80 − 0.82) ÷ (1 − 0.82) ≈ −0.11.',
    ],
    [
      'auditor A reviews the morning shift and B reviews evenings. both report 92% compliance. the director wants a measure of agreement between them. what data are missing?',
      ['compliance rates adjusted for shift mix', 'category totals by reviewer and shift', 'independent ratings of the same records', 'equal numbers of cases per shift'],
      2, 'agreement requires pairs of judgments about the same item. two identical overall rates could come from very different judgments. have each auditor score a shared sample before discussion.',
    ],
    [
      'of 50 records, both reviewers flag 8 and both clear 32. A alone flags 9, B alone flags 1. what useful detail does the 80% agreement headline hide?',
      ['B flags eight more records than A', 'A flags eight more records than B', 'both reviewers flag the same share of records', 'A makes eight more errors than B'],
      1, 'A flags 8 + 9 = 17 records and B flags 8 + 1 = 9. inspect the one-sided disagreements for different rule interpretations. the table alone cannot tell who was right.',
    ],
  ],
  '95% CI': [
    [
      'an audit team draws a fresh random sample each week from the same stable population. it calculates the usual two-sided 95% z interval for the population mean with a known standard deviation and normal data. over many repeats, which percentage is expected?',
      ['95% of intervals cover the population mean', '95% of visits fall inside each interval', '95% of intervals cover their sample mean', '95% of sample means match the true mean'],
      0, '95% describes how often the procedure captures the population mean in repeated sampling. the usual symmetric interval is already centered on its sample mean. individual visits can vary much more widely.',
    ],
    [
      'a dashboard reports a symmetric 95% z interval of 16.08 to 23.92 minutes for mean turnaround. the analyst used a multiplier of 1.96. what standard error did the analyst use?',
      ['7.84 minutes', '3.92 minutes', '2.00 minutes', '4.00 minutes'],
      2, 'the full width is 7.84 minutes. divide by two to get a margin of 3.92, then divide by 1.96 to recover the standard error. using the full width doubles the answer.',
    ],
    [
      'a hospital wants a two-sided 95% z interval for mean discharge time with a margin of at most 2 minutes. assume independent normal observations, known SD of 9 minutes and a multiplier of 1.96. what minimum sample is needed?',
      ['39', '77', '81', '78'],
      3, 'solve 1.96 × 9 ÷ √n ≤ 2. squaring 8.82 gives 77.7924. round up to 78 so the planned margin stays within two minutes.',
    ],
    [
      'a portal survey of 40,000 patients gives 91% satisfaction with a very narrow confidence interval. the board wants a figure for all patients, including people without portal access. which change best addresses the gap?',
      ['weight portal responses by clinic and age', 'sample the full roster by phone and mail', 'invite every active portal user', 'estimate intervals by portal language'],
      1, 'a narrow interval can coexist with a biased sample. people outside the portal had no chance of selection. broaden the sampling frame and check who still fails to respond.',
    ],
    [
      'an analyst estimates the mean duration of a routine audit at 42 to 46 minutes with 95% confidence. a manager needs a range for the duration of the next audit under the same conditions. which interval fits?',
      ['a 99% interval for the mean', 'a 95% tolerance interval for 90% of audits', 'a 95% prediction interval', 'a 95% interval for the median'],
      2, 'a prediction interval includes person-to-person or audit-to-audit variation as well as uncertainty about the mean. a tolerance interval targets a specified share of the entire distribution.',
    ],
    [
      'a committee requires the full 95% interval for the change in completion rate to fall within ±3 percentage points before calling two workflows equivalent. the estimate is +0.5 points, with an interval of −4 to +5. what follows?',
      ['equivalent because the point estimate lies inside', 'equivalent because zero remains plausible', 'inferior because the lower endpoint is below −3', 'neither equivalence nor a difference established'],
      3, 'the interval includes zero and extends beyond both allowed limits. the committee’s criterion is unmet. a wide interval can leave important losses and gains plausible at the same time.',
    ],
  ],
  tests: [
    [
      'three independent clinics each sample 200 different patients. each patient reports one preferred contact method from phone, text or mail. all expected counts exceed ten. which test compares the distributions across clinics?',
      ['one-way ANOVA', 'Pearson chi-square test', 'McNemar’s test', 'Kruskal–Wallis rank test'],
      1, 'clinic and preference are categorical. use the counts in a 3 × 3 table with independent observations and adequate expected frequencies. coding the choices 1, 2 and 3 would impose an arbitrary numeric scale.',
    ],
    [
      'each referral needs one form. two independent groups of 12 referrals lose zero and three forms respectively. which test compares the proportions without relying on a large-sample approximation for this sparse 2 × 2 table?',
      ['Pearson chi-square test', 'two-proportion z test', 'Fisher’s exact test', 'exact McNemar test'],
      2, 'the expected lost count is only 1.5 per group under equal rates. Fisher’s exact test avoids relying on a large-sample approximation. McNemar requires matched observations.',
    ],
    [
      'each of 24 technicians completes a timed task under both layouts in random order. results from different technicians are independent. the within-person differences are roughly normal. which procedure directly tests the mean change?',
      ['paired t test', 'Welch’s t test', 'paired sign test', 'Pearson correlation'],
      0, 'a paired t test compares the mean of 24 differences with zero. a sign test counts the direction of change and discards its magnitude. a high correlation can persist when one layout consistently saves time.',
    ],
    [
      'a valid one-way ANOVA compares mean turnaround under four routing rules. the overall p-value is 0.008 at a prespecified 0.05 level. the fastest sample mean belongs to rule C. what can the team conclude from this test alone?',
      ['rule C beats each of its rivals', 'all six pairs differ significantly', 'the extreme pair differs at p = 0.008', 'evidence of unequal population means'],
      3, 'the small p-value gives evidence against the hypothesis that all four means are equal. use appropriate follow-up comparisons to identify which differ and examine the size of those differences before choosing a rule.',
    ],
    [
      'eight hospitals are randomized to two scripts. each supplies 500 patient responses. patients at the same hospital tend to respond alike. an analyst treats all 4,000 as independent. what is the likely effect?',
      ['intervals too wide from double-counting site variation', 'intervals too narrow from ignoring clustering', 'no effect because each hospital contributes equally', 'biased means but unaffected standard errors'],
      1, 'shared hospital conditions make 500 responses less informative than 500 independent assignments. ignoring positive within-site correlation can understate standard errors. the design has eight randomized units.',
    ],
    [
      'a team will test five independent outcomes and wants the chance of any false positive across the family capped at 5%. it prespecifies a Bonferroni correction. what is the per-test significance threshold?',
      ['0.050', '0.025', '0.010', '0.005'],
      2, 'divide the family error budget by the number of tests. 0.05 ÷ 5 = 0.01. a result of 0.005 would pass, but it uses only half the allowed per-test threshold.',
    ],
  ],
  waits: [
    [
      'a triage log lists waits of 4, 6, 7, 9 and 34 minutes. the last entry is verified as 14 minutes. what happens to the mean and median after correction?',
      ['the mean falls by 4 and the median stays at 7', 'the mean falls by 20 and the median stays at 7', 'the mean falls by 4 and the median falls by 4', 'the mean stays at 12 and the median falls to 6'],
      0, 'the total drops by 20 across five people, so the mean falls from 12 to 8. the corrected wait is still the largest. the middle observation keeps its place.',
    ],
    [
      'a queue report shows a minimum of 2 minutes, first quartile of 6, median of 9, third quartile of 17 and maximum of 54. what is the width of the middle half of waits?',
      ['8 minutes', '11 minutes', '15 minutes', '52 minutes'],
      1, 'the interquartile range runs from the 25th to the 75th percentile. subtract 6 from 17. the full range of 52 includes the most extreme waits.',
    ],
    [
      'a random sample of five dispatch times has a mean of 12 minutes. the squared deviations from that mean sum to 64 minutes squared. what is the sample standard deviation using the usual n − 1 divisor?',
      ['3.58 minutes', '16 minutes', '4 minutes', '8 minutes'],
      2, '64 ÷ 4 gives a sample variance of 16 minutes squared. take its square root to return to minutes. dividing by five would instead give about 3.58 minutes after the square root.',
    ],
    [
      'a supervisor needs total patient-minutes spent waiting across 60 visits. the mean was exactly 14 minutes, the median 9 and the most common wait 6. which total belongs in the workload report?',
      ['360 patient-minutes', '540 patient-minutes', '690 patient-minutes', '840 patient-minutes'],
      3, 'the arithmetic mean equals total time divided by visits. multiplying 14 by 60 recovers the total, including long waits. a median can describe the middle visit without preserving the total.',
    ],
    [
      'A records waits of 2, 2, 10 and 10 minutes. B records 2, 6, 6 and 10. both have the same mean and range. what is the ratio of their sample standard deviations, A divided by B, to two decimals?',
      ['1.41', '0.71', '1.00', '2.00'],
      0, 'both means are 6. the squared deviations sum to 64 for A and 32 for B. dividing by three gives a variance ratio of 2. take its square root for the SD ratio, about 1.41.',
    ],
    [
      'a report lists a mean wait of 18 minutes across 20 visits. 12 visits averaged 14 minutes. the remaining eight visits are missing from the detail page. what must their mean have been if the reported means are exact?',
      ['20.0 minutes', '22.0 minutes', '24.0 minutes', '25.5 minutes'],
      2, 'all visits account for 360 patient-minutes. the 12 visible visits account for 168. that leaves 192 across eight visits, or 24 each on average. averaging two subgroup means equally would ignore the unequal counts.',
    ],
  ],
} as const;
