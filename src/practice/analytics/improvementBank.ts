// Independent practice. Keep the options meaningful in any display order.
export const improvementBank = {
  orders: [
    [
      'each Friday, a lab inspects exactly 80 kits. seven have at least one missing item. eleven items are missing in all. the supervisor wants the count of kits to rebuild. what should the dashboard plot?',
      ['c at 11', 'np at 7', 'p at 8.75%', 'u at 0.1375'],
      1, 'each affected kit enters the rebuild queue once. np keeps the count of failed kits in an equal-sized sample. p gives their share, while c and u count missing items.',
    ],
    [
      'an editor pays separately for each typo corrected. directories have identical layouts, each with 100 pages. the team plots one edition per month. which display shows how many corrections to bill for?',
      ['np · affected pages', 'u · typos per page', 'p · affected share', 'c · typos per issue'],
      3, 'count every typo, including several on one page. constant opportunity per edition makes a c chart suitable. u per page would rescale the count, and p or np would miss extra typos on an affected page.',
    ],
    [
      'in 50 referral packets, six have errors and the team counts nine errors in total. a reviewer finds a tenth error in a packet already flagged. how do the p and u points change?',
      ['p stays at 12%. u rises to 0.20', 'p rises to 14%. u rises to 0.20', 'p rises to 20%. u stays at 0.18', 'p stays at 12%. u stays at 0.18'],
      0, 'the extra error affects no new packet. p stays at 6 ÷ 50. the error count increases from nine to ten, so u rises from 0.18 to 0.20 errors per packet.',
    ],
    [
      'a ward reports 12 falls over 600 patient-days. exposure varies monthly. which chart and point should the team use to compare all falls on a scale of 1,000 patient-days?',
      ['p · 20 per 1,000', 'c · 12 per 1,000', 'u · 20 per 1,000', 'u · 2 per 1,000'],
      2, '12 ÷ 600 × 1,000 = 20. a patient-day can include more than one fall, so the numerator counts events. a p chart would need the number of days with at least one fall.',
    ],
    [
      'an archive kept only the p chart for 200 invoices per month. last month’s point was exactly 6%. each failed invoice can have multiple defects. which quantity can be recovered exactly?',
      ['12 total defects', '12 failed invoices', '0.06 defects per invoice', '12 failed line items'],
      1, '0.06 × 200 gives 12 affected invoices. those invoices have at least 12 defects, but the binary pass or fail record loses the number on each.',
    ],
    [
      'a team converts a p chart to an np chart with 225 checks every week. the p chart centerline is 20% and its upper limit is 28%. how should the new centerline and upper limit read?',
      ['45 and 63', '45 and 108', '45 and 28', '20 and 63'],
      0, 'multiply both proportions by 225 to change the scale to counts. a week with 63 failures lands on the upper line on either chart, since 63 ÷ 225 = 28%.',
    ],
  ],
  limits: [
    [
      'a p chart uses a stable baseline of 20% and 400 independent reviews per week. which pair of limits represents three standard errors on each side of the centerline?',
      ['18% and 22%', '16% and 24%', '14% and 26%', '8% and 32%'],
      2, '√(0.20 × 0.80 ÷ 400) = 0.02, or two percentage points. three times that distance is six points. subtract and add six points to 20% to get 14% and 26%.',
    ],
    [
      'a c chart averages 25 independent labeling flaws per equal-sized batch. under a Poisson model, what is the smallest whole count strictly above the three-sigma upper limit?',
      ['31', '35', '40', '41'],
      3, 'the standard deviation is √25 = 5. the UCL is 25 + 3 × 5 = 40. a point at 40 touches the line. 41 crosses it.',
    ],
    [
      'a p chart gives a calculated lower control limit of −1.2%. this week no cases failed. using only the rule for a single point beyond a limit, which plotted LCL and decision fit?',
      ['0% floor, no signal', '1.2% floor, signal', '0% floor, signal', '1.2% floor, no signal'],
      0, 'a proportion cannot fall below zero. a negative calculated bound leaves no possible low-side point beyond the limit. for very rare events, check whether the approximation is suitable.',
    ],
    [
      'a u chart averages 0.25 errors per report. this month the team checks 100 comparable reports. under the Poisson model, which three-sigma upper limit belongs on the chart?',
      ['0.30 per report', '0.40 per report', '1.75 per report', '0.15 per report'],
      1, 'the standard error is √(0.25 ÷ 100) = 0.05. add three standard errors, or 0.15, to the baseline rate of 0.25. the corresponding count boundary is 40 errors across 100 reports.',
    ],
    [
      'a contract tightens the maximum acceptable wait from 30 minutes to 20. the existing control chart also shows the contract target. no process changes have been tested. which lines should the analyst update now?',
      ['target and centerline', 'upper limit only', 'both control limits', 'target alone'],
      3, 'the contract changes the target. the centerline and control limits still describe the observed process. keep them in place to learn whether future performance changes.',
    ],
    [
      'two periods share a 12% centerline. the smaller audit has limits of 4% to 20%. the larger audit has limits of 8% to 16%. both report 6% failures. which result crosses its own limit?',
      ['the smaller audit only', 'both audits', 'the larger audit only', 'neither audit'],
      2, '6% falls inside 4% to 20% but below 8%. the larger audit gives a tighter estimate, so the same favorable rate merits investigation there.',
    ],
  ],
  signals: [
    [
      'all points lie inside the control limits. the last eight are above the centerline, with several reversals. the team uses an eight-on-one-side rule. which conclusion fits?',
      ['an upward shift signal despite reversals', 'no signal until a limit is crossed', 'no signal until eight increases in a row', 'a trend signal from eight high values'],
      0, 'the rule tracks which side each point occupies. reversals above the line still count. investigate what changed and check the timing before assigning a cause.',
    ],
    [
      'the team flags two of three consecutive points more than two standard deviations from the center on the same side. which sequence of signed distances triggers that rule?',
      ['+2.4, +0.1, −2.5', '−2.3, +0.4, −2.2', '+2.0, +2.6, +1.9', '−1.8, −2.0, −2.1'],
      1, '−2.3 and −2.2 both cross the lower two-sigma line. the middle point may sit on either side. a point at exactly two does not cross the line, and opposite extremes do not form a pair.',
    ],
    [
      'late referrals jump beyond the upper limit the day a dashboard switches from business hours to elapsed hours. what check best separates a measurement change from a workflow change?',
      ['compare the same hours across two months', 'rebuild limits with the new timestamps', 'compare delays before and after rollout', 'rescore one cohort under both clocks'],
      3, 'hold the cases fixed and change only the clock. a difference shows how much the new definition contributes. then compare the workflow over time using one consistent definition.',
    ],
    [
      'the contract allows up to 5% errors. the stable process has a UCL of 3.8%. this week, 18 of 400 orders had errors. which statement belongs in the report?',
      ['contract missed, process signaled', 'contract met, no process signal', 'contract met, process signaled', 'contract missed, no process signal'],
      2, '18 ÷ 400 gives 4.5%. that meets the contract requirement of at most 5% but crosses the process limit of 3.8%. verify the data and investigate the change while there is time to act.',
    ],
    [
      'an interface outage caused a delay spike because staff lost sight of pending work. the goal is to keep referrals moving during the next outage. which test directly addresses the gap?',
      ['shift more staff to peak referral hours', 'rehearse an offline queue during downtime', 'send supervisors hourly interface status alerts', 'add a reconciliation review after service returns'],
      1, 'the immediate gap is visibility while the interface is unavailable. test whether a fallback queue lets staff find and process pending work. restoration checks can find omissions later.',
    ],
    [
      'the director claims a new checklist improved handoffs. a clear downward shift in omissions started four weeks before the first team used it. what can the chart support?',
      ['credit the checklist if the shift lasts', 'disregard the shift since it predates use', 'rule out a later checklist effect', 'investigate changes before checklist use'],
      3, 'a signal can be real even when the proposed explanation is wrong. the checklist could affect later results, but its first use came too late to explain the onset.',
    ],
  ],
  runs: [
    [
      'the fixed median is 10. successive values are 8, 9, 10, 12, 14, 9, 10, 8, 11. skip points on the median. how many runs remain?',
      ['3', '4', '5', '7'],
      1, 'the groups are below, above, below, above. that makes three crossings and four runs. the two points at 10 do not create extra runs.',
    ],
    [
      'a coordinator sorts weekly waits from shortest to longest. the resulting line climbs. which plot would support applying standard run-chart rules to detect change around launch?',
      ['weekly values by date with launch marked', 'weekly ranks by magnitude with launch marked', 'cumulative averages plotted by calendar week', 'weekly values grouped by staffing level'],
      0, 'sorting manufactures an upward pattern. restore the actual sequence so a trend or shift can be compared with what happened at the time.',
    ],
    [
      'the team uses a six-point shift rule and a five-point trend rule. with a median of 30, the next waits are 28, 26, 27, 25, 28, 26. which pattern appears?',
      ['trend without shift', 'both shift and trend', 'shift without trend', 'neither shift nor trend'],
      2, 'all six waits fall below 30. reversals interrupt the downward direction, so there is no five-point trend. a shift can zigzag.',
    ],
    [
      'the baseline median is 40. after launch the next values are 38, 37, 36, 35, 34, 33. the team tests for six points below the median. what happens if it uses just these six values to reset the median before testing?',
      ['median 35.5, six points below', 'median 36, three points below', 'median 35, two points below', 'median 35.5, three points below'],
      3, 'the middle pair is 35 and 36. only three waits fall below their midpoint of 35.5. all six were below the original 40. resetting the reference with the same data can hide a change.',
    ],
    [
      'a reviewer counts 17 plotted values, three exactly on the median. the reference table for unusual run counts is indexed by useful observations. which row should the analyst use?',
      ['14', '17', '16', '13'],
      0, 'only the 14 points above or below the median tell you which side the process is on. use those 14 for the table. counting crossings is a separate step.',
    ],
    [
      'a clinic flags five increasing points as a trend, counting adjacent ties once. waits were 6, 8, 10 and 12 minutes. which next reading and interpretation are both correct?',
      ['10 · trend after skipping the dip', '12 · trend at the fifth reading', '13 · trend at the fifth reading', '14 · still one increase short'],
      2, 'five rising points require four increases. 13 completes that pattern. 14 would also complete it, so calling it one increase short is wrong. a repeat of 12 adds no step and 10 breaks the climb.',
    ],
  ],
  speed: [
    [
      'to prevent missed follow-up, the clinic starts reminder calls. which measure best captures the intended outcome for all patients due back this month?',
      ['share of due patients answering a call', 'share of eligible patients on the call list', 'share of due patients returning on time', 'share of contacted patients booking in time'],
      2, 'the aim concerns completed care. keep everyone due in the denominator. the call list, successful contact and acceptance each describe an earlier step.',
    ],
    [
      'a hospital introduces teach-back and installs interpreter links. the dashboard reports the fraction of rooms equipped and the fraction of eligible visits with teach-back documented. what types of measures are these, in that order?',
      ['process and outcome', 'structure and process', 'structure and outcome', 'balancing and structure'],
      1, 'the connection describes capacity to deliver care. observed teach-back measures an action. checking what patients understand afterward would address an outcome.',
    ],
    [
      'a team expects a routing change to save five minutes without increasing abandoned calls. the pilot is over. which task belongs in the study step of this PDSA cycle?',
      ['select the next routing rule to pilot', 'define when to count a call as abandoned', 'monitor dropped calls while routing a test batch', 'judge both results against the forecast'],
      3, 'study means examining the observations against what the team expected. assigning measurement belongs in planning, running the test in doing, and choosing the next change in acting.',
    ],
    [
      'the team wants shorter visits without more rework. compared with baseline, which pilot meets both rules of saving at least four minutes and increasing repeat contacts by no more than one percentage point?',
      ['save 4 minutes, contacts rise from 4% to 5%', 'save 6 minutes, contacts rise from 4% to 6%', 'save 3 minutes, contacts fall from 4% to 2%', 'save 5 minutes, contacts rise from 4% to 5.5%'],
      0, 'the four-minute saving meets the threshold exactly. 5% minus 4% is one percentage point. the larger time savings come with too much rework under the agreed rule.',
    ],
    [
      'a new express queue cuts the overall median wait. patients needing an interpreter report longer waits. which comparison best checks whether the improvement reached both groups?',
      ['compare overall waits at a fixed language mix', 'compare language mix before and after', 'compare pre and post waits within each group', 'compare groups during the same post-launch weeks'],
      2, 'use the same start and stop rules in both periods for each group. a post-launch gap may have existed earlier, and the overall median can hide a worsening subgroup.',
    ],
    [
      'a handoff pilot reduces waiting on two weekday mornings with full staffing. the weekend uses a smaller team and different routing. what would best test readiness to spread?',
      ['double the morning sample with weekday staffing', 'test one weekend for waits and omissions', 'replay weekend cases under weekday staffing', 'compare typical weekend and weekday waits'],
      1, 'test under the conditions that differ. weekend observations can reveal a staffing or routing problem. tracking missed handoffs checks whether speed introduces a trade-off.',
    ],
  ],
} as const;
