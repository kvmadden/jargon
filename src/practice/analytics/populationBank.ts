// Original, independently answerable cases. Every explanation survives option shuffling.
export const populationBank = {
  studies: [
    [
      'at noon a team finds 12 of 80 inpatients have a pressure injury. four of those patients arrived with the injury. which estimate can the noon census support?',
      ['15% point prevalence', '10% cumulative incidence since admission', '5% prevalence among all admissions', '10 new injuries per 100 patient-days'],
      0, 'the snapshot counts all 12 current cases among 80 people present. the eight new cases lack a full admission cohort at risk and a total time at risk.',
    ],
    [
      'investigators randomly select new parents from a registry. each parent picks video or in-person coaching. six weeks later the team checks completion in both groups. which design did they use?',
      ['randomized trial', 'cross-sectional study', 'prospective cohort', 'case-control study'],
      2, 'the random draw chose participants. families chose the exposure, and the team observed future outcomes. random assignment would require the study to allocate coaching formats.',
    ],
    [
      'a coin toss assigns each of 24 clinics to one of two reminder systems. a report treats all 6,000 patients as independent. what most directly fixes the analysis?',
      ['match patients on age across clinics', 'account for clustering within clinics', 'weight clinics by their patient counts', 'stratify outcomes by assignment'],
      1, 'the clinic received the assignment. patients sharing a clinic can have correlated results. treating them as independent can make the confidence interval too narrow.',
    ],
    [
      'a lab’s mean delay was falling by 2 minutes each month. at automation launch the value is 8 minutes below the prelaunch projection. it then falls by 1 minute per month. what are the level and slope changes in a segmented time series?',
      ['level −8, slope −1', 'level −10, slope +1', 'level −8, slope −3', 'level −8, slope +1'],
      3, 'the extra drop below the projected line is the level change. the slope changes by −1 − (−2) = +1 minute per month. delays still shrink, just more slowly.',
    ],
    [
      'a case-control study asks whether a Monday discharge predicts a 7-day return. cases include all returners from one hospital’s spring discharges. who makes the best comparison group?',
      [
        'a random sample of spring nonreturners from that hospital',
        'spring nonreturners matched to each case on discharge weekday',
        'a random sample of spring nonreturners across the state',
        'patients still hospitalized at the end of spring',
      ],
      0, 'controls should come from the population that produced the cases. give them the same follow-up. matching on weekday would remove the very contrast the team wants to study.',
    ],
    [
      'a cohort tracks mobility after rehab. one program loses many participants to follow-up, especially those struggling to walk. its remaining patients look unusually strong. which threat best fits?',
      ['recall bias', 'confounding by initial treatment choice', 'selection bias from differential loss', 'misclassification of measured walking speed'],
      2, 'who stays in the analysis depends on both program and recovery. even perfectly measured walking speeds among completers can paint a misleading picture.',
    ],
  ],
  risk: [
    [
      'a service advertises “half the odds of a missed visit.” the usual risk is 1 in 3. if the odds ratio of 0.50 applies here, what is the new risk?',
      ['16.7%', '20%', '25%', '33.3%'],
      1, 'a 1 in 3 risk means 1 miss for every 2 successes. halving those odds gives 1 miss for every 4 successes, or 1 in 5 overall. halving the risk itself would give 16.7%.',
    ],
    [
      'a randomized pilot records delays in 24 of 600 visits with the new process and 18 of 300 with usual care. how did the risk of delay change relative to usual care?',
      ['33% relative increase', '2% relative reduction', '50% relative reduction', '33% relative reduction'],
      3, 'the new group is twice as large. risk fell from 6% to 4%. the two-point drop is one third of the original 6%. the raw count rose despite the lower risk.',
    ],
    [
      'each participant has one scheduled visit in 90 days. the usual risk of missing it is 8%. offering a ride prevents one miss per 40 people offered a ride. what risk does that estimate imply with the offer?',
      ['5.5%', '7.8%', '2.5%', '10.5%'],
      0, 'one fewer event per 40 people gives an absolute reduction of 1 ÷ 40 = 2.5 percentage points. subtract 2.5 points from 8% to get the remaining risk of 5.5%.',
    ],
    [
      'two programs are each compared with usual care in the same population for the same outcome. their reported NNTs are 18 at one year for A and 25 at one month for B. what would support a valid comparison?',
      ['compare the two reported NNTs directly', 'divide the one-month NNT by twelve', 'compare absolute effects at one year', 'take the reciprocal of each reported NNT'],
      2, 'the follow-up window is part of the estimate. reciprocals still describe different windows. benefits can accumulate unevenly, so a simple multiplication or division can reverse the ranking.',
    ],
    [
      'a pilot estimates a 2 percentage point reduction in the risk of cancellation. its 95% interval runs from a 1-point increase to a 5-point reduction. which interpretation of the NNT is justified?',
      [
        'NNT 50, with a benefit range of 20 to 100',
        'NNT 50, with both benefit and harm plausible',
        'NNT 20, using the best compatible benefit',
        'NNT undefined since zero is plausible',
      ],
      1, '1 ÷ 0.02 gives 50. the interval includes zero, where the reciprocal has no finite value, and also includes harm. a single bounded range of beneficial NNTs would hide that uncertainty.',
    ],
    [
      'two programs prevent the same kind of missed visit over 90 days. A costs $60 per person with an exact NNT of 10. B costs $30 with an exact NNT of 15. with $9,000, enough people and no other costs, what is the higher expected benefit?',
      ['A prevents 10 misses', 'A prevents 15 misses', 'B prevents 15 misses', 'B prevents 20 misses'],
      3, 'A reaches 150 people for 15 expected prevented misses. B reaches 300 for 20. B costs $450 per prevented miss versus $600 for A, despite the larger NNT.',
    ],
  ],
  alerts: [
    [
      'a reviewer finds 160 correct bills and 40 with errors. a rule flags 16 correct bills and 30 erroneous ones. what is its specificity?',
      ['65%', '75%', '90%', '94%'],
      2, 'start with the 160 correct bills. the rule leaves 144 alone, giving 144 ÷ 160 = 90% specificity. the 30 of 40 errors caught measure sensitivity.',
    ],
    [
      'a scheduling rule misses 6 of 30 appointments that conflict with another booking. 120 appointments receive no flag. what share of these unflagged appointments have a conflict?',
      ['5%', '20%', '80%', '95%'],
      0, 'six misses are hiding among 120 passes. 6 ÷ 120 is 5%, the complement of negative predictive value. 6 ÷ 30 answers how often the screen misses a true problem.',
    ],
    [
      'a rule moves to a queue with a lower proportion of erroneous orders. sensitivity stays at 85% and specificity at 90%. what happens to positive and negative predictive values?',
      ['both fall', 'positive rises, negative falls', 'both rise', 'positive falls, negative rises'],
      3, 'with fewer real problems, false alarms make up more of the flags. more of the quiet records are clean. the accuracy conditional on actual status stayed fixed.',
    ],
    [
      'a team lowers its alert cutoff on the same records. it keeps all old flags and adds 3 real errors and 17 clean records. which pair of changes is certain?',
      [
        'sensitivity rises and positive predictive value falls',
        'sensitivity rises and specificity falls',
        'specificity falls and negative predictive value rises',
        'both predictive values fall',
      ],
      1, 'three fewer errors escape and 17 more clean records trigger flags. that pins down sensitivity and specificity. the old mix of true and false results determines how predictive values move.',
    ],
    [
      'a team verifies every flag and a random 10% of unflagged records. it confirms 45 errors among flags and 5 in the unflagged sample. what is the sampling-adjusted estimate of sensitivity?',
      ['about 47%', 'about 53%', 'about 90%', 'about 95%'],
      0, 'the five missed errors represent about 50 across all unflagged records. estimated sensitivity is 45 ÷ (45 + 50). using only verified counts overrepresents flags.',
    ],
    [
      'an audit team can review 50 flags a day. it must check every flag that day. each true flag identifies a different problem. which of four screening approaches yields the most expected true positives without exceeding capacity?',
      [
        '60 flags at 80% PPV',
        '30 flags at 90% PPV',
        '45 flags at 80% PPV',
        '50 flags at 70% PPV',
      ],
      2, 'multiply flags by positive predictive value. 45 × 0.80 gives 36 real problems, just above 50 × 0.70 = 35. the 60-flag tool exceeds capacity, and the highest precision yields only 27.',
    ],
  ],
  mix: [
    [
      'a hospital’s on-time rate fell even though it improved for both routine and complex scans. complex scans remain slower. these are the only two groups and definitions stayed fixed. what must have happened?',
      ['routine scans gained volume share', 'complex scans gained volume share', 'the total number of scans fell', 'the two groups’ rates moved closer'],
      1, 'with fixed weights, two improvements must lift the average. a large enough shift toward the slower group can reverse that result. the total volume alone cannot explain the reversal.',
    ],
    [
      'same-day access is exactly 90% at the walk-in unit and 50% at the scheduled unit. together they report 62%. what fraction of visits came from the walk-in unit?',
      ['12%', '40%', '70%', '30%'],
      3, 'the pooled rate sits 12 points above the scheduled unit in a 40-point gap. 12 ÷ 40 gives the walk-in share. check it with 0.30 × 90% + 0.70 × 50%.',
    ],
    [
      'a dashboard asks how the average clinic performed, giving each clinic one vote. a small clinic completes 9 of 10 referrals and a large one completes 50 of 100. what belongs on that tile?',
      ['70%', '53.6%', '59%', '63.3%'],
      0, 'average the clinic rates, 90% and 50%, to give each site equal weight. pooling 59 of 110 gives 53.6% and answers a different question about the average referral.',
    ],
    [
      'the board wants a directly standardized completion rate using a population that is 20% pediatric. one site had no pediatric visits. what can the analyst defend using only that site’s observed rates?',
      [
        'assign a 0% pediatric completion rate',
        'use the adult rate for both age categories',
        'report adults only and flag the missing stratum',
        'shift the pediatric weight to adults',
      ],
      2, 'an empty group supplies no rate. zero would mean every child failed. borrowing a rate adds an assumption, and dropping the group changes the population being compared.',
    ],
    [
      'completion rises 8 percentage points on days and falls 4 on nights. equal volumes would yield a two-point gain. with fixed weights across both periods, what day share makes the pooled change exactly zero?',
      [
        'one quarter',
        'one third',
        'one half',
        'two thirds',
      ],
      1, 'let d be the share on days. the overall change is 8d − 4(1 − d) = 12d − 4. at d = 1/3 the day gain offsets the night loss. a flat total can mask two substantial changes.',
    ],
    [
      'a ward had 2 falls in 200 patient-days and a second had 3 in 800 patient-days. the director asks for the combined rate per 1,000 patient-days. which figure fits?',
      ['3.75', '6.875', '13.75', '5'],
      3, 'pool the five events and the 1,000 patient-days. the ward rates are 10 and 3.75 per 1,000. their simple average gives the smaller ward too much influence for this question.',
    ],
  ],
  reach: [
    [
      'a follow-up program serves 100 eligible people. 46 attend in person, 31 by video and 12 use both. each count is of distinct people. what share received at least one visit?',
      ['53%', '77%', '65%', '89%'],
      2, 'add the two attendance lists and subtract the 12 shared names once. 46 + 31 − 12 = 65. the dashboard measures people reached, so a second visit earns no extra credit.',
    ],
    [
      'a clinic follows 100 people after discharge. 63 completed follow-up and 17 definitely did not. the outside clinic has yet to confirm the other 20. what are the tightest bounds on actual reach without assumptions about those 20?',
      ['63% to 83%', '63% to 78.75%', '78.75% to 83%', '63% to 100%'],
      0, 'all 20 unknowns could have missed or all could have attended. 63 ÷ 80 = 78.75% describes records with known status. the outside clinic may have a different completion rate.',
    ],
    [
      'a discharge report requires a visit within seven days. the latest cohort left one to three days ago. what is the fairest comparison with last month’s final seven-day rate?',
      [
        'treat pending visits as failures at cutoff',
        'analyze cases with a known outcome by day three',
        'combine visits and bookings for days 4–7',
        'give each discharge a full seven days to qualify',
      ],
      3, 'the latest group still has time. use the same observation window for everyone. a separate early indicator can compare both cohorts at the same earlier milestone.',
    ],
    [
      'a clinic can fund one change. extra outreach would book 24 additional people, half expected to attend. transport support would enable 15 already booked people who would otherwise miss their visit to attend. which option adds more expected completions?',
      [
        'outreach by 9 visits',
        'transport by 3 visits',
        'transport by 15 visits',
        'outreach by 12 visits',
      ],
      1, 'extra bookings yield 24 × 0.50 = 12 expected visits. transport adds 15, a gain of three over outreach. compare options at the same step in the pathway.',
    ],
    [
      'rural residents are 30% of 400 eligible people but only 15% of 200 people reached. what fraction of eligible rural residents did the program reach?',
      ['25%', '15%', '50%', '30%'],
      0, 'there are 120 eligible rural residents and 30 reached. 30 ÷ 120 = 25%. the 15% tells you who is in the program. the 25% tells you how well the program reaches that community.',
    ],
    [
      'of 200 people needing a visit, 80% are contacted. three quarters of those contacted book. only booked patients can attend. to reach 54% of all eligible people, what attendance rate must the team achieve among bookings?',
      ['54%', '67.5%', '90%', '72%'],
      2, '160 people are contacted and 120 book. the goal requires 108 visits. divide 108 by the 120 bookings, giving 90%. each step uses its own denominator.',
    ],
  ],
} as const;
