// Original practice. Measure identifiers refer to 2027 Stars using 2025 data.
// https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf
// https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm
// https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15
export const quality = {
  'methods-capability': [
    [
      'a seal must measure 8–14 mm. the process is stable and roughly normal, with σ = 0.8 mm. what is its potential capability, Cp?',
      ['0.80', '1.25', '2.50', '3.75'],
      1, 'the tolerance spans 6 mm. the natural spread is 6 × 0.8 = 4.8 mm. divide the first width by the second.',
    ],
    [
      'labels must land between 10 and 22 mm. a stable printer averages 19 mm with σ = 2 mm. which pair gives Cp and Cpk, in that order?',
      ['1.00 and 1.50', '0.50 and 1.00', '1.00 and 0.50', '1.00 and 1.00'],
      2, 'Cp is 12 ÷ 12. the upper edge is only 3 mm away. Cpk uses that smaller margin divided by 3σ, or 6 mm.',
    ],
    [
      'a stable dispenser averages 22 mL with σ = 1 mL. its specification limits are 15.2 and 24.8 mL. what change in the mean would bring Cpk up to Cp without changing σ?',
      ['2 mL lower', '1 mL lower', '2 mL higher', '2.8 mL lower'],
      0, 'equal margins require the midpoint, (15.2 + 24.8) ÷ 2 = 20 mL. moving down 1 mL helps but leaves the upper limit closer.',
    ],
    [
      'one processing line has a stable mean of 31 minutes, a maximum allowed time of 28 and σ = 2 minutes. what is its upper capability index, Cpu?',
      ['0.50', '0', '−1.50', '−0.50'],
      3, 'the margin is 28 − 31 = −3 minutes. dividing by 3σ gives −0.50. a negative value means the mean itself exceeds the upper specification.',
    ],
    [
      'a packing line is centered at 50 g. specifications run from 44 to 56 g. what is the largest σ compatible with Cpk of at least 1.25?',
      ['0.80 g', '1.60 g', '2.00 g', '3.20 g'],
      1, 'each margin is 6 g. solving 6 ÷ (3σ) ≥ 1.25 gives σ ≤ 1.60 g. the full width goes with 6σ.',
    ],
    [
      'pooled Cp is 1.7. each incoming material lot triggers a sustained shift on the control chart. what analysis comes before projecting capability for the next lot?',
      ['calculate Cpk using the pooled mean', 'substitute the within-lot σ for every lot', 'assess stability between and within lots', 'average the individual lots’ Cp values'],
      2, 'a strong spread estimate can hide changes in centering. separate lot effects and verify stable behavior before deciding which data can support a forecast.',
    ],
    [
      'a centered process has Cp = Cpk = 0.8. the tolerance must stay fixed. what minimum reduction in σ gets both indices to 1.0 if centering holds?',
      ['20%', '25%', '10%', '40%'],
      0, 'capability varies inversely with σ. keeping 80% of the old σ gives 0.8 ÷ 0.8 = 1. a 25% rise in the index requires a 20% fall in spread.',
    ],
    [
      'two clinics share a process averaging 12 minutes with σ = 2. one tightens its upper specification from 21 to 18 minutes. what happens to its Cpu and the existing individuals chart UCL?',
      ['Cpu 1.50, UCL falls by 3', 'Cpu 1.00, UCL falls by 3', 'Cpu 1.50, UCL unchanged', 'Cpu 1.00, UCL unchanged'],
      3, 'the new upper margin is 6 minutes and 3σ is also 6. revising a requirement changes Cpu. control limits come from process data, which stayed the same.',
    ],
  ],
  'methods-ratios': [
    [
      'at two sites, 24 of 80 and 30 of 150 referrals go unfilled within a month. what is the risk ratio for the first site versus the second?',
      ['0.80', '1.71', '1.50', '0.67'],
      2, 'compare 24/80 with 30/150. 0.30 ÷ 0.20 = 1.50. using the event counts alone would ignore the unequal populations.',
    ],
    [
      'a new queue loses 12 of 60 messages. the old one loses 6 of 60. what is the odds ratio for loss, new versus old?',
      ['2.25', '2.00', '0.44', '1.13'],
      0, 'loss odds are 12/48 and 6/54. dividing them gives 2.25. using all 60 messages in each denominator would yield the risk ratio.',
    ],
    [
      'a missed-visit risk ratio for reminder versus usual care is 0.50 with a 95% interval of 0.25–0.80. what is the estimate and interval for usual care versus reminder?',
      ['2.00 (1.20–3.20)', '2.00 (0.25–0.80)', '0.50 (0.125–2.00)', '2.00 (1.25–4.00)'],
      3, 'inverting the comparison takes the reciprocal of each value. the reciprocal of the old upper bound becomes the new lower bound.',
    ],
    [
      'usual care has a 20% missed-visit risk and a pilot has 10%. what is the risk ratio for attending, pilot versus usual care?',
      ['2.000', '1.125', '0.500', '1.100'],
      1, 'attending is the complementary outcome. use 90% ÷ 80% = 1.125. reversing the outcome differs from reversing the comparison groups.',
    ],
    [
      'two units log 6 incidents in 300 patient-days and 8 in 800. some patients have several incidents. which estimate for unit one versus two follows directly?',
      ['risk ratio 2.00', 'incidence rate ratio 0.75', 'incidence rate ratio 2.00', 'odds ratio 0.75'],
      2, 'compare incidents per unit of time. 6/300 divided by 8/800 equals 2. the number of distinct people experiencing an incident is unknown.',
    ],
    [
      'a delay report gives an unadjusted odds ratio of 2 for the evening shift versus daytime. half of daytime cases are delayed. what proportion of evening cases are delayed?',
      ['66.7%', '75.0%', '100%', '33.3%'],
      0, 'reference odds are 0.50 ÷ 0.50 = 1. doubling gives odds of 2 to 1, or 2 ÷ 3 risk. a common outcome makes odds and risk quite different.',
    ],
    [
      'the risk ratio for errors on a new route versus the old one is 0.78, with 95% CI 0.55–1.11. which relative change and interval match?',
      ['22% lower (55% lower to 11% higher)', '22% lower (45% lower to 11% lower)', '28% lower (45% lower to 11% higher)', '22% lower (45% lower to 11% higher)'],
      3, 'subtract 1 from each ratio. the interval crosses the no-change value of 1, so a higher risk remains compatible with the data.',
    ],
    [
      'a reviewer samples 50 failed handoffs and 100 successful ones. 30 failures and 30 successes involved a fax. what can this unmatched case-control sample estimate directly?',
      ['fax failure risk of 50%', 'fax exposure odds ratio of 3.5', 'fax exposure odds ratio of 2.0', 'failure risk difference of 30 points'],
      1, 'fax odds among failures are 30/20 versus 30/70 among successes. their ratio is 3.5. sampling by outcome fixes the number of failures in the sample.',
    ],
  ],
  'depth-screening': [
    [
      'a rule flags 18 of 240 clean claims and 72 of 90 faulty ones. what is its specificity?',
      ['7.5%', '92.5%', '80.0%', '89.1%'],
      1, '222 clean claims pass. specificity is 222 ÷ 240. the 18 false alarms account for 7.5% of clean claims. 72 ÷ 90 gives sensitivity, while 294 ÷ 330 gives overall accuracy of 89.1%.',
    ],
    [
      'an independent review of 200 orders that passed a check finds 8 missed defects, each on a different order. what is the estimated negative predictive value?',
      ['4%', '92%', '96%', '97%'],
      2, 'among 200 passes, 192 were truly clear. a pass is the negative result here, so NPV is 192 ÷ 200.',
    ],
    [
      'a screen misses 5 of the 25 faulty packets. in total 100 packets pass the screen. what are the false-negative rate and the share of passes that were faulty, respectively?',
      ['20% and 5%', '5% and 20%', '80% and 95%', '95% and 80%'],
      0, 'the same five missed packets sit in two different groups. divide by all 25 faults for the false-negative rate and by all 100 passes for the second question.',
    ],
    [
      'two claim batches each contain 1,000 records. sensitivity is 90% and specificity 95% in both. the first batch has 100 errors and the second has 20. how many false alarms occur in the second batch compared with the first?',
      ['one fifth as many', 'four fewer', 'the same number', 'four more'],
      3, 'the clean pool grows from 900 to 980. at a 5% false-positive rate that means 45 versus 49 false alarms. even as the total number of flags drops, the number of false alarms increases.',
    ],
    [
      'a threshold change creates 12 new flags, including 9 true errors and 3 clean records. no old flags disappear. in the same 200-record set, 50 records contain errors. what are the changes in sensitivity and specificity, in percentage points?',
      ['−18 and +2', '+18 and −2', '+4.5 and −1.5', '+6 and −6'],
      1, 'sensitivity rises by 9 ÷ 50 = 18 points. specificity falls by 3 ÷ 150 = 2 points. dividing both changes by all 200 records loses the distinct denominators.',
    ],
    [
      'a rules engine passes 8,000 records. 60 later generate complaints. a reviewer can independently audit 200 to estimate NPV across all passes. which sampling plan fits without weighting?',
      ['60 complaints plus 140 other passes', '40 complaints plus 160 other passes', '200 random passes from the full set', '200 random passes without complaints'],
      2, 'giving every pass the same chance supports an unweighted estimate. oversampling complaints can be useful for investigation but distorts NPV unless the analysis accounts for sampling.',
    ],
    [
      'a desk can review 45 flags daily. A finds 32 true defects with 16 false alarms. B finds 30 with 10 false alarms. which fits capacity and what is its PPV?',
      ['B at 75%', 'B at 67%', 'A at 67%', 'A at 75%'],
      0, 'A generates 48 reviews. B generates 40, of which 30 are true faults. among B’s flags, 30 ÷ 40 = 75%.',
    ],
    [
      'of 1,000 claims, 100 have errors. sensitivity is 80% and specificity is 90%. how many claims pass the screen?',
      ['810', '170', '890', '830'],
      3, '810 clean claims correctly pass and 20 erroneous claims slip through. include both types of negative result to get 830.',
    ],
  ],
  'depth-benefit-harm': [
    [
      'in a randomized reminder pilot, the share of patients with at least one no-show drops from 14% to 11% over 60 days. how many people need the reminder for one additional person to avoid a no-show? round up.',
      ['3', '33', '34', '10'],
      2, 'the absolute reduction is 0.03. 1 ÷ 0.03 = 33.33, which rounds up to 34 people over 60 days.',
    ],
    [
      'in a randomized six-month comparison, 12 per 1,000 people in usual care and 20 per 1,000 with a new reminder file a complaint. each person counts once. what is NNTH?',
      ['125', '8', '50', '83'],
      0, 'the increase is 8 per 1,000. dividing 1,000 by 8 gives 125 people for one additional complaint over six months.',
    ],
    [
      'a randomized program prevents one missed review per 40 people and causes one extra unwanted call per 100 people in 90 days. what does that suggest for 2,000 people?',
      ['20 prevented and 50 extra', '30 prevented and 20 extra', '50 prevented and 30 extra', '50 prevented and 20 extra'],
      3, '2,000 ÷ 40 = 50 and 2,000 ÷ 100 = 20. these outcomes may differ in importance and can affect the same person.',
    ],
    [
      'the same program reduces relative risk by 20% in two groups. yearly baseline risks are 20% and 5%. what are the respective one-year numbers needed to benefit?',
      ['5 and 20', '25 and 100', '20 and 5', '100 and 25'],
      1, 'apply the relative reduction to each baseline. absolute reductions of 4 and 1 points give reciprocals of 25 and 100.',
    ],
    [
      'over one year, the difference in missed-visit risk for a new program versus usual care is −2 percentage points (95% CI −5 to +1). what does the harm-side endpoint correspond to?',
      ['NNTH of 50', 'NNTH of 20', 'NNTH of 100', 'NNTB of 100'],
      2, 'at +1 percentage point, the new program has one additional missed visit per 100 participants, so NNTH is 100. the point estimate favors the program, with NNTB 50. the interval includes both benefit and harm.',
    ],
    [
      'two randomized groups each lose 6% of participants to a service failure over one year. how many people would need the new service to prevent one loss, based on the point estimate?',
      ['no finite number', 'zero people', '17 people', 'about 9 people'],
      0, 'the difference is zero, so its reciprocal is undefined. 1 ÷ 0.06 uses the loss rate in just one arm. equal observed rates still leave statistical uncertainty.',
    ],
    [
      'a trial reports NNTB 12 for avoiding a delay over a year and NNTH 20 for an extra visit in one month. the board wants both outcomes per 1,000 people over one year. what is missing?',
      ['monthly NNTB from the trial', 'the ratio of the two NNTs', 'a pooled monthly visit rate', 'annual visit risks in each arm'],
      3, 'annual visit risks give the annual absolute increase. multiplying a one-month risk by 12 can count the same person repeatedly and assumes the risk stays constant.',
    ],
    [
      'a trial records 30 people with a repeat call among 500 assigned to a new service and 20 among 250 controls. what is the effect over the trial period?',
      ['NNTH 10', 'NNTB 50', 'NNTH 50', 'NNTB 10'],
      1, 'the new group has more repeat callers but twice as many participants. compare 6% with 8%. the two-point reduction gives NNTB 50.',
    ],
  ],
  'depth-risk': [
    [
      'a missed referral scores severity 8, occurrence 3 and difficulty detecting it 4. a check cuts detection difficulty to 2. under a multiplicative RPN, what is the revised score?',
      ['48', '96', '13', '24'],
      0, '8 × 3 × 2 = 48. easier detection halves this ranking score. it does not establish a measured 50% reduction in harm.',
    ],
    [
      'FMEA uses severity × occurrence × detection, with severity breaking ties. wrong address 9×2×2, missing page 6×3×2, late notice 5×4×2. which two rank highest, in order?',
      ['wrong address, then missing page', 'late notice, then missing page', 'late notice, then wrong address', 'wrong address, then late notice'],
      2, 'late notice scores 40. both others score 36. severity 9 beats 6 only after the product tie, so the address error comes second.',
    ],
    [
      'an FMEA rates severity 9, occurrence 4 and detection difficulty 6. proposal A halves detection difficulty. proposal B halves occurrence instead. each changes one factor only. how does B’s effect on the product of scores compare with A’s?',
      ['a further 50% reduction', 'the same 50% reduction', 'twice the original score', 'the original score of 216'],
      1, '9 × 4 × 3 and 9 × 2 × 6 each give 108, half of 216. equal risk scores can hide an important difference. prevention changes how often the defect happens, while detection catches one that already exists.',
    ],
    [
      'a new tray accepts a packet in only one orientation. the final inspection and consequences of reversal are unchanged. which FMEA score falls for loading it backward?',
      ['detection difficulty', 'severity', 'occurrence and detection difficulty', 'occurrence'],
      3, 'the tray prevents the error at loading. a sensor flagging an already reversed packet would instead change detection.',
    ],
    [
      'a request times out. the sender never gets a receipt and holds the next task. in the FMEA row for returning a receipt, which order is cause → failure mode → effect?',
      ['timeout → missing receipt → hold', 'hold → timeout → missing receipt', 'missing receipt → hold → timeout', 'timeout → hold → missing receipt'],
      0, 'the failure mode is the unmet function of this step, returning a receipt. the timeout can cause it and the next task stalls as a result.',
    ],
    [
      'a new courier team has defined needs, measured requirements and analyzed route concepts. which two phases finish the Six Sigma roadmap for a service built from scratch?',
      ['improve and control', 'design and control', 'design and verify', 'improve and verify'],
      2, 'DMADV creates and verifies a new design against requirements. improve and control finish DMAIC, used to improve an existing process.',
    ],
    [
      'a routing error escaped review. the case is resolved, and the team needs to find how the safeguards failed in this incident before redesigning the route. which method fits first?',
      ['process FMEA', 'root cause analysis', 'hazard analysis', 'control charting'],
      1, 'reconstruct what happened and identify contributing conditions. an FMEA can later test the redesigned route for potential failures, including ones that did not occur here.',
    ],
    [
      'a revised checklist is supposed to improve detection. in a simulation, which comparison directly measures the change in sensitivity?',
      ['checks completed per hour', 'flags per 100 test cases', 'confirmed issues per flag', 'share of seeded faults found'],
      3, 'compare the fraction of known faults detected with each checklist on matched cases. confirmed issues per flag measures precision. include clean cases to examine false alarms separately.',
    ],
  ],
  'depth-d08': [
    [
      'a 2027 D08 audit logs three qualifying diabetes fills on one 2025 service date and no others. all other rules hold. how many denominator members and distinct fill dates?',
      ['1 member, 1 date', '0 members, 1 date', '0 members, 3 dates', '1 member, 3 dates'],
      1, 'the log shows just one date despite three claim lines. D08 needs fills on at least two distinct dates for the person to enter the denominator.',
    ],
    [
      'three members have 2027 D08 treatment periods of 90, 91 and 92 days. they have 80, 72 and 74 covered days, respectively. all other rules hold. how many qualifying members do they add to the numerator and denominator?',
      ['2 of 3', '1 of 1', '1 of 2', '2 of 2'],
      2, 'the 90-day record falls short of the minimum 91 days. both remaining adults enter the denominator. 72 ÷ 91 gives 79.1%, while 74 ÷ 92 gives 80.4%. only the latter reaches 80%.',
    ],
    [
      'an eligible D08 member has 119 covered days out of 150 in the 2025 audit. how many more distinct covered days would reach the threshold if the period stays fixed?',
      ['one', 'two', 'zero', 'six'],
      0, '80% of 150 is 120. 119 ÷ 150 is below threshold even though the percentage is close.',
    ],
    [
      'a 2027 D08 audit shows 84/100. five members had insulin prescriptions during treatment. four of those five met the PDC cutoff. what is the corrected fraction?',
      ['84/95', '79/95', '80/100', '80/95'],
      3, 'remove all five from the denominator. remove only the four successes from the numerator. one excluded failure had no numerator contribution.',
    ],
    [
      'two D08 candidates have two-day enrollment gaps in 2025. A’s ended before the first qualifying fill. B’s occurred during treatment. all else equal, whose gap is allowed?',
      ['both A and B', 'A only', 'B only', 'neither'],
      1, 'the uninterrupted enrollment requirement covers the treatment period. A’s earlier gap falls outside that window. even a short gap inside B’s window invalidates eligibility.',
    ],
    [
      'of 120 preliminary D08 members, 12 have hospice use and 8 a qualifying kidney exclusion. three appear on both lists. how many remain after these exclusions?',
      ['100', '97', '103', '106'],
      2, '12 + 8 − 3 = 17 unique exclusions. count each person once, so 120 − 17 = 103.',
    ],
    [
      'a 2027 D08 report contains 100 eligible adults. 60 have diabetes PDC of 90%, 30 have 80% and 10 have 70%. which rate belongs on the dashboard?',
      ['90%', '85%', '60%', '80%'],
      0, '60 plus 30 people meet or exceed 80%. the mean PDC of 85% answers a different question.',
    ],
    [
      'an analyst builds the 2027 Stars D08 audit with 2026 fills and 2025 enrollment records. which pair of service year and enrollment year should drive the calculation?',
      ['2027 fills, 2027 enrollment', '2026 fills, 2025 enrollment', '2026 fills, 2026 enrollment', '2025 fills, 2025 enrollment'],
      3, 'the rating label and measurement year differ. D08 for 2027 Stars uses 2025 data. align the records before comparing rates.',
    ],
  ],
  'depth-supd': [
    [
      'for 2027 Stars D11, members are 39, 40, 75 and 76 at the relevant age check. all other eligibility rules hold. how many qualify?',
      ['one', 'three', 'four', 'two'],
      3, 'the age range includes both 40 and 75. apply it before checking statin fills.',
    ],
    [
      'which pair of qualifying diabetes fill dates clears the 2027 D11 timing rules? values are days before the end of 2025. all other criteria hold.',
      ['90 and 42', '89 and 1', '120 and 120', '85 and 35'],
      0, 'the earliest service must be at least 90 days before year-end, with a second distinct date. two fills 120 days before year-end still give only one date.',
    ],
    [
      'D11 diabetes fills show A twice on May 1, B once on June 1 and C once on each date. no other fills occur. who enters the denominator if other rules hold?',
      ['A and C', 'A and B', 'C only', 'all three'],
      2, 'distinct dates must occur within the same person’s history. A’s two claims give one service date. B also has one. only C has two.',
    ],
    [
      'two eligible D11 members start diabetes fills in April 2025. A’s sole statin fill was in February 2025. B’s was in December 2024 with supply into February. whose fill counts?',
      ['neither', 'A only', 'B only', 'both'],
      1, 'A’s fill occurred in the measurement year, even though it preceded the diabetes fill. B has supply that crosses into 2025 but no statin dispensing event in that year.',
    ],
    [
      'all four D11 candidates otherwise qualify. which 2025 gap history still allows enrollment?',
      ['January and July', 'February through March', 'April and June', 'all of February'],
      3, 'a single gap of up to one calendar month is permitted. consecutive months exceed the duration limit, and two separate one-month gaps exceed the count limit.',
    ],
    [
      'a D11 audit contains 80 eligible people. 55 filled a statin once, 9 filled it twice and 16 had no fill that year. what percentage meets the numerator?',
      ['80%', '91.25%', '68.75%', '11.25%'],
      0, '55 + 9 = 64 people with at least one qualifying fill. divide 64 by 80. counting the second fills again would inflate the result.',
    ],
    [
      '12 eligible D11 members have statin orders. nine fill in 2025, three of them twice. two others first fill in January 2026. how many count in the 2027 Stars numerator?',
      ['12', '11', '9', '3'],
      2, 'count each person with a qualifying 2025 dispensing once. repeat fills, orders without fills and first fills in the next year cannot add to this count.',
    ],
    [
      'D11 stands at 55/80. six 2025 statin fills arrive. two belong to members already in the numerator. the other four belong to three members in the denominator only. new rate?',
      ['76.25%', '72.50%', '73.75%', '68.75%'],
      1, 'only three more people now have a documented qualifying fill, giving 58 ÷ 80. counting each newly recovered claim would inflate the result.',
    ],
  ],
  'variant-sigma': [
    [
      'a warehouse audits 400 kits with five binary checks per kit. six failed checks occur across four kits. what is DPMO?',
      ['2,000', '3,000', '10,000', '15,000'],
      1, 'there are 2,000 opportunities. divide six failed checks by 2,000 and multiply by a million. four is the number of affected kits.',
    ],
    [
      'an audit samples 8,000 kits with 10 checks each. the reported rate is exactly 250 DPMO. how many failed checks were observed?',
      ['2', '200', '20', '25'],
      2, '80,000 checks supply the denominator. using 8,000 kits would undercount defects tenfold. 250 × 80,000 ÷ 1,000,000 = 20 failed checks.',
    ],
    [
      'site 1 reports 5.2 after adding 1.5 to one-tail Z. site 2 reports unshifted Z = 3.9. which has the lower defect probability, and by what margin in unshifted Z?',
      ['site 2 by 0.2', 'site 1 by 1.3', 'site 1 by 2.8', 'site 1 by 0.2'],
      0, 'remove the offset once. site 1 has Z = 3.7 against 3.9 at site 2. the higher unshifted Z corresponds to the smaller failure tail.',
    ],
    [
      'a report lists 99.9% successful opportunities. the lookup gives one-tail Z = 3.09 for a failure fraction of 0.001. using Z + 1.5, what should the dashboard show?',
      ['100 DPMO and 3.09', '1,000 DPMO and 3.09', '100 DPMO and 4.59', '1,000 DPMO and 4.59'],
      3, 'a 0.1% failure rate is 0.001 as a fraction. multiply by a million and add 1.5 only to Z.',
    ],
    [
      'team A has 8 defects in 2,000 opportunities and B has 12 in 6,000. which pair gives the ratio of B’s DPMO to A’s and the team with higher one-tail Z?',
      ['1.50, team A', '0.50, team B', '0.50, team A', '2.00, team B'],
      1, 'A has 4,000 DPMO and B has 2,000. B’s rate is half of A’s. a smaller failure probability corresponds to a higher one-tail Z.',
    ],
    [
      'a release audit sees zero failures in 300 independent checks. the team uses 3 ÷ n as its approximate 95% upper bound after zero events. what can it report per million?',
      ['0 observed, upper bound 3', '0 observed, upper bound 1,000', '0 observed, upper bound 10,000', '10,000 observed, upper bound 10,000'],
      2, '3 ÷ 300 = 0.01, or 10,000 per million. the observed count is still zero. the bound describes how much uncertainty a clean sample can leave.',
    ],
    [
      'last month 500 files had 4 checks each and 8 defects. this month the same checks found 6 defects in 500 files. four added checks went unused. how did comparable DPMO change?',
      ['fell 25%', 'fell 62.5%', 'fell 50%', 'fell 33.3%'],
      0, 'use 2,000 evaluated opportunities each month. the rate fell from 4,000 to 3,000 per million. counting the unused checks produces an inflated 62.5% reduction.',
    ],
    [
      'the lower tail has 200 failures per million and the upper tail has 300. each opportunity can fail in only one tail. which input fits a one-tail lookup for total failures?',
      ['300 DPMO', '250 DPMO', '100 DPMO', '500 DPMO'],
      3, 'combine the mutually exclusive failures before converting the total probability to an equivalent one-tail score. averaging the tail rates would lose half the failures.',
    ],
  ],
  'variant-individuals': [
    [
      'successive turnaround times are 9, 14, 12 and 18 minutes. what are the two-point moving ranges in order?',
      ['5, 2, 6', '5, −2, 6', '5, 3, 9', '3, 2, 4'],
      0, 'take absolute changes in time order. sorting the readings first gives 9, 12, 14, 18 and ranges of 3, 2, 4, losing the actual sequence.',
    ],
    [
      'one result arrives daily for 24 days. calibration changes after day 10. plot two-point moving ranges separately for each phase. how many ranges in total?',
      ['12', '24', '22', '23'],
      2, 'before calibration there are 9 ranges. afterward there are 13. the one pair crossing the phase break is omitted, giving 22 instead of 23.',
    ],
    [
      'a stable individuals series averages 40 seconds. its average moving range is 5.64 seconds. use σ ≈ mean range ÷ 1.128. what are the three-sigma individuals limits?',
      ['34.36 to 45.64', '25 to 55', '23.08 to 56.92', '35 to 45'],
      1, '5.64 ÷ 1.128 = 5 seconds. move three standard deviations, or 15 seconds, on either side of 40.',
    ],
    [
      'daily waits in order are 10, 18, 11 and 17 minutes. a clerk sorts them low to high before computing the average moving range. what are the correct and sorted averages, respectively?',
      ['7 and 2', '8 and 8', '5.25 and 2', '7 and 2.67'],
      3, 'in time order the changes are 8, 7 and 6. sorted values of 10, 11, 17 and 18 give changes of 1, 6 and 1. sorting artificially narrows the estimated spread here.',
    ],
    [
      'a dashboard tracks the fraction of deliveries late each week. weekly totals vary from 50 to 500. each delivery counts once. which display most directly models the changing sample size?',
      ['p chart of late shares', 'I-MR of late shares', 'np chart of late counts', 'u chart of late events'],
      0, 'each delivery contributes a binary result. a p chart uses the weekly sample size when estimating the expected spread of each fraction.',
    ],
    [
      'a series ends at shift 20 with one wait per shift. an offset adds five seconds to every reading from shift 11 onward. the original waits at 10 and 11 were equal. which moving ranges change?',
      ['all ranges ending at 11 through 20', 'only ranges ending at 10 and 11', 'only the range ending at 11', 'none of the ranges'],
      2, 'only the pair spanning shifts 10 and 11 has one corrected and one uncorrected value. its range rises from zero to five. later differences cancel the shared offset.',
    ],
    [
      'individuals limits are 20 and 80. the upper moving-range limit is 35. yesterday’s reading was 28, today’s is 67. using only points beyond limits, where is the signal?',
      ['individuals only', 'moving range only', 'both panels', 'neither panel'],
      1, 'both readings fall inside the individuals limits, but the 39-unit jump exceeds 35. check what changed between those two observations.',
    ],
    [
      'a service records five comparable durations at 9 am each day. managers need to see both a shift in average duration and a change in spread within each group of five. which display preserves the sampling plan?',
      ['I-MR of daily ranges', 'weekly X-bar and R', 'I-MR of daily means', 'daily X-bar and R'],
      3, 'use the five waits as a rational subgroup. a daily mean chart and a within-day range chart preserve both levels of information.',
    ],
  ],
  'variant-gage': [
    [
      'one operator measures the same fixed reference ten times on one device in minutes. readings scatter widely. which part of gage R&R is most directly implicated?',
      ['part-to-part variation', 'reproducibility', 'repeatability', 'linearity across the range'],
      2, 'repeatability concerns the same part, operator and measurement conditions. there is no operator comparison in this trial.',
    ],
    [
      'three technicians measure the same ten parts twice. repeat pairs are close. one technician reads high on every part. which variation component best describes the separation?',
      ['operator main effect', 'within-operator error', 'part main effect', 'operator-by-part interaction'],
      0, 'a consistent gap across all parts points to an operator effect on reproducibility. an interaction would mean the operator gap changed with the part.',
    ],
    [
      'three operators are scheduled to measure ten parts twice each. one operator logs part 2 three times and part 7 once. all else is correct. how many operator-part pairs have exactly two readings?',
      ['30', '29', '27', '28'],
      3, 'there are 3 × 10 = 30 operator-part pairs. two have the wrong number of readings. checking the total row count alone misses this imbalance.',
    ],
    [
      'the gage R&R variance component is 0.09 and total variance is 1.00. using the same study multiplier for both, what percentage of study variation comes from R&R?',
      ['9%', '30%', '0.9%', '3%'],
      1, 'study variation compares standard deviations. the square root of 0.09 is 0.30. the variance contribution is 9%.',
    ],
    [
      'a lab accepts equipment below 10% study variation, requires review from 10% through 30%, and repairs above 30%. R&R variance is 0.36 and total variance is 4.00. what disposition follows?',
      ['accept at 9%', 'repair at 60%', 'review at 30%', 'review at 18%'],
      2, 'divide standard deviations to compare study variation. √0.36 ÷ √4 = 0.6 ÷ 2 = 30%. the variance share is only 9%. exactly 30% remains inside the review interval.',
    ],
    [
      'all operators agree closely. readings for certified 10 g, 50 g and 90 g standards average 12 g, 52 g and 92 g. what does a low R&R percentage miss?',
      ['constant positive bias', 'bias rising with mass', 'operator differences', 'poor repeatability'],
      0, 'each standard reads 2 g high. the offset is consistent across the range. precise, reproducible readings can still miss the reference.',
    ],
    [
      'gage SD stays at 0.2 while a wider selection of parts raises total SD from 1 to 2. how do R&R as a share of study variation and absolute gage noise change?',
      ['20% to 40%, noise doubled', '20% to 20%, noise unchanged', '20% to 10%, noise halved', '20% to 10%, noise unchanged'],
      3, '0.2/1 = 20% and 0.2/2 = 10%. the absolute measurement noise stayed fixed. check that sampled parts represent the intended process.',
    ],
    [
      'independent repeatability and reproducibility components have standard deviations of 3 and 4 units. what is the combined R&R standard deviation?',
      ['7', '5', '25', '3.5'],
      1, 'add independent variance components, then take the square root. √(9 + 16) = 5 units.',
    ],
  ],
  'variant-stars-classes': [
    [
      'an eligible member’s PDC values are 79% for diabetes medications, 80% for RAS antagonists and 81% for statins. which 2027 adherence numerators count this member?',
      ['D08 and D09', 'D09 and D10', 'D10 alone', 'all three'],
      1, 'D09 tracks RAS antagonists and D10 tracks statins. both reach the inclusive 80% cutoff. D08 falls one point short.',
    ],
    [
      'a 2027 file labels statin PDC as diabetes medication adherence because each person has diabetes. which measure should receive the coverage calculation after its own eligibility checks?',
      ['D08', 'D11', 'D09', 'D10'],
      3, 'D10 measures statin adherence. D11 checks a statin fill among eligible members with diabetes. D08 uses diabetes medications.',
    ],
    [
      'a 2025 member qualifies for D11 and fills a statin once on a single date. how should the 2027 Stars audit classify this member? “out” means excluded from the denominator and “failed” means eligible but below threshold.',
      ['D10 out · D11 met', 'D10 failed · D11 met', 'D10 met · D11 met', 'D10 out · D11 failed'],
      0, 'this member contributes zero to both D10 counts. a single date cannot establish eligibility for the D10 adherence denominator. one qualifying fill does meet D11 for an otherwise eligible member.',
    ],
    [
      'a 2027 D09 report shows 76/100. two included members had sacubitril/valsartan prescriptions during treatment. their RAS PDCs were 93% and 71%. what is the corrected fraction?',
      ['76/98', '74/98', '75/98', '75/100'],
      2, 'exclude both people from the denominator. only the 93% record contributed a numerator success. high coverage does not cancel the exclusion.',
    ],
    [
      'a D09 audit moves from 75/100 to 71/90 solely by removing ineligible records. which combination was removed?',
      ['6 successes, 4 failures', '4 successes, 6 failures', '4 successes, 10 failures', '10 successes, 4 failures'],
      1, 'ten records left the denominator. four also left the numerator. the other six had been below threshold.',
    ],
    [
      'D08 shows 80/100 and D10 shows 40/50. 20 people qualify for both. what is still needed to find the share of distinct people meeting every measure they qualify for?',
      ['average PDC for each class', 'the total number of covered days', 'weights based on denominator size', 'linked results for the overlap'],
      3, 'there are 130 distinct people. the 30 failures might include people who missed both thresholds. linked outcomes let you count each person who failed at least one measure exactly once.',
    ],
    [
      'a member qualifies for D10 and D11, has multiple qualifying statin fills and reaches 78% statin PDC. which 2027 result fits?',
      ['misses D10 and meets D11', 'meets D10 and misses D11', 'meets both', 'misses both'],
      0, 'qualifying fills establish the D11 event. 78% coverage falls short of the D10 adherence threshold. these are different questions about the same medication class.',
    ],
    [
      'a member qualifies for D08, D09 and D10, with 100 days in each period. covered days are 86, 77 and 79 respectively. how many more RAS-covered days would get D09 to threshold?',
      ['one', 'two', 'three', 'zero'],
      2, 'D09 uses RAS antagonist coverage only. 80 − 77 = 3. surplus diabetes coverage cannot fill a gap in another class.',
    ],
  ],
} as const;
