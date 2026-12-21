import type { CareId } from './study-path';

export type RecallItem = {
  prompt: string;
  setup: string;
  facts?: [label: string, value: string][];
  choices: [string, string, string];
  correct: number;
  why: [string, string, string];
};

// Each round stands alone. All time limits, thresholds and funding rules belong to the examples.
export const recallItems: Record<CareId, [RecallItem, RecallItem, RecallItem]> = {
  'mc-measures': [
    {
      prompt: 'What share of flagged members did the store reach?',
      setup: 'A person can answer more than once.',
      facts: [
        ['Flagged members', '80'],
        ['Calls placed', '96'],
        ['Conversations', '48'],
        ['Repeat conversations', '8'],
      ],
      choices: ['41.7%', '50%', '60%'],
      correct: 1,
      why: [
        'Dividing 40 people by 96 call attempts mixes units. The denominator should count people on the list.',
        'Subtract eight repeats from 48 conversations. The team reached 40 distinct members out of 80, or 50%.',
        'Dividing 48 by 80 counts people twice when they answer again.',
      ],
    },
    {
      prompt: 'What was the district’s seven-day pickup rate?',
      setup: 'Each store reports pickups out of flagged members. Nobody is on both lists.',
      facts: [
        ['Small store', '18 of 20'],
        ['Large store', '42 of 80'],
      ],
      choices: ['71.25%', '52.5%', '60%'],
      correct: 2,
      why: [
        'Averaging the two store rates gives the smaller list as much weight as the larger one.',
        '42 of 80 describes the larger pharmacy alone. The district also includes the smaller store’s 20 members.',
        'Pool the counts. There were 18 + 42 = 60 pickups among 20 + 80 = 100 members.',
      ],
    },
    {
      prompt: 'Which seven-day pickup rate can you compare with last month’s?',
      setup: 'Last month, everyone had seven full days of follow-up. Here are this month’s pickups.',
      facts: [
        ['Seven days observed', '56 of 80'],
        ['Flagged yesterday', '8 of 40'],
      ],
      choices: ['70.0% · 56 of 80', '53.3% · 64 of 120', '72.7% · 64 of 88'],
      correct: 0,
      why: [
        '56 of 80 had a timely pickup after a full observation period. Report the 40 newer cases separately until their windows close.',
        '64 of 120 treats the 32 people still waiting after one day as misses. They have six days left.',
        '64 of 88 adds eight early pickups while leaving out the other 32 recent cases. That favors early successes.',
      ],
    },
  ],
  'mc-access': [
    {
      prompt: 'Which step took the most time?',
      setup: 'The clock starts when a claim is rejected.',
      facts: [
        ['Claim rejected', 'Hour 0'],
        ['Request submitted', 'Hour 18'],
        ['Plan approved', 'Hour 25'],
        ['Claim paid', 'Hour 27'],
        ['Order picked up', 'Hour 39'],
      ],
      choices: ['Submission to approval', 'Payment to pickup', 'Rejection to submission'],
      correct: 2,
      why: [
        'The plan reviewed the request from hour 18 to 25, a seven-hour interval.',
        'Pickup came 12 hours after payment. The patient spent even longer waiting for the request to reach the plan.',
        'Getting a complete request to the plan took 18 hours. Review took seven, rebilling two and pickup another 12.',
      ],
    },
    {
      prompt: 'What should the team verify first?',
      setup:
        'A plan requires proof of a previous trial or an approved exception. The prescriber reports a trial at another pharmacy.',
      choices: [
        'What counts as proof of prior use',
        'If the drug is on the formulary',
        'How long an exception takes',
      ],
      correct: 0,
      why: [
        'Confirm what evidence the plan accepts, then help the office document the reported trial and check the new claim response.',
        'A listed drug can still have conditions. The rejection already identifies the condition the team needs to address.',
        'Exception timing matters if that route is needed. Evidence of the earlier trial could satisfy the stated condition directly.',
      ],
    },
    {
      prompt: 'Where did the most people drop out after approval?',
      setup: 'Each stage counts people from the previous group.',
      facts: [
        ['Initial rejections', '50'],
        ['Approvals', '40'],
        ['Paid claims', '36'],
        ['Pickups', '30'],
      ],
      choices: ['Rejection to approval', 'Paid claim to pickup', 'Approval to paid claim'],
      correct: 1,
      why: [
        'Ten people lacked approval. They need separate follow-up, but the question starts with the 40 already approved.',
        'Six of 36 people with paid claims never picked up during the review period. Four were lost between approval and payment.',
        'The decline from 40 approvals to 36 paid claims represents four people. Six more dropped out after payment.',
      ],
    },
  ],
  'mc-pdc': [
    {
      prompt: 'How many days count as covered?',
      setup: 'The report spans days 1 through 60. Count both ends of each interval.',
      facts: [
        ['First supply', 'Days 1–20'],
        ['Next supply', 'Days 29–60'],
      ],
      choices: ['52 days', '51 days', '53 days'],
      correct: 0,
      why: [
        'Days 21 through 28 leave eight uncovered days. The numerator is 60 − 8 = 52 covered days.',
        'Subtracting 29 from 60 misses the first day of the second interval. Days 29 through 60 contribute 32 days.',
        'The gap includes both day 21 and day 28. Those eight days leave 52 days covered.',
      ],
    },
    {
      prompt: 'What proportion of days 1–50 is covered?',
      setup: 'Each fill supplies 20 days of the same ingredient. Carry unused supply forward.',
      facts: [
        ['First fill', 'Day 1'],
        ['Second fill', 'Day 16'],
        ['Third fill', 'Day 46'],
      ],
      choices: ['80%', '90%', '100%'],
      correct: 1,
      why: [
        'Counting the second fill from day 16 discards five days of overlap. In this exercise that supply carries forward.',
        'The first two fills cover days 1–40. Days 46–50 add five more. That gives 45 of 50 days, or 90%.',
        'The member received 60 days of supply, but the day 46 fill cannot cover the gap on days 41–45.',
      ],
    },
    {
      prompt: 'What share of members meets the 80% cutoff?',
      setup:
        'The dashboard shows whole percentages. Apply the cutoff to exact values. A rate of 80% qualifies.',
      facts: [
        ['Member A', '159 of 200 days'],
        ['Member B', '80 of 100 days'],
        ['Member C', '170 of 200 days'],
        ['Member D', '77 of 100 days'],
      ],
      choices: ['75%', '81%', '50%'],
      correct: 2,
      why: [
        'Rounding 159/200 to 80% would count an extra member. The exact value is 79.5%.',
        '486 covered days divided by 600 total days gives 81%. That calculation pools days instead of counting qualifying members.',
        'Only 80/100 and 170/200 qualify. At 79.5%, 159/200 falls short. Two of four members qualify, or 50%.',
      ],
    },
  ],
  'mc-equity': [
    {
      prompt: 'How far apart are the two pickup rates?',
      setup: 'These counts show who picked up within 48 hours of discharge. Compare percentage points.',
      facts: [
        ['Weekdays', '72 of 90'],
        ['Weekends', '18 of 30'],
      ],
      choices: ['25 points', '20 points', '54 points'],
      correct: 1,
      why: [
        'Weekend pickup is 25% lower relative to the weekday rate. The question asks for the absolute difference between rates.',
        'Weekday pickup was 72/90 = 80%. Weekend pickup was 18/30 = 60%. The gap was 20 percentage points.',
        'Subtracting 18 from 72 compares raw pickups across groups of different sizes. Use each group’s discharge count as its denominator.',
      ],
    },
    {
      prompt: 'How much did the gap narrow?',
      setup: 'Compare the two groups’ 48-hour receipt rates before and after a discharge pilot.',
      facts: [
        ['Delivery', '55% → 54%'],
        ['In person', '85% → 74%'],
      ],
      choices: ['10 percentage points', '11 percentage points', '20 percentage points'],
      correct: 0,
      why: [
        'The gap went from 30 to 20 points. Both rates fell. The smaller gap came from a steeper decline for in-person pickup.',
        'Eleven points is the change for in-person pickup. Delivery fell by one point, too.',
        'The new gap is 74% − 54% = 20 points. Compare it with the original gap of 85% − 55% = 30 points.',
      ],
    },
    {
      prompt: 'Which pickup rate should you compare with the 70% goal?',
      setup:
        'The store called all 20 people discharged over the weekend. The goal covers the whole group. Here’s who picked up on time.',
      facts: [
        ['Answered the call', '10 of 12'],
        ['No answer', '2 of 8'],
      ],
      choices: ['83.3%', '50.0%', '60.0%'],
      correct: 2,
      why: [
        'Ten of twelve reflects only people who answered. The prediction covered all 20 weekend discharges.',
        'Ten of 20 omits the two pickups without contact. Those patients also count toward the stated goal.',
        'Twelve of 20 picked up, two short of the 14 predicted. Ask what blocked contact before changing the call schedule.',
      ],
    },
  ],
  'mc-variation': [
    {
      prompt: 'Which signal do these waits show?',
      setup: 'Flag a shift after six consecutive weeks on the same side of the median.',
      facts: [
        ['Median', '15 minutes'],
        ['Weeks 1–3', '14, 12, 13'],
        ['Weeks 4–6', '10, 14, 11'],
      ],
      choices: ['A tie breaks the run', 'No shift in the data', 'A shift below median'],
      correct: 2,
      why: [
        'The value 14 appears twice. A tie with the median would require a value of 15.',
        'A shift can include rises and falls. Check which side of the median each observation occupies.',
        'All six waits fall below 15 minutes. That meets the shift rule even though the values move up and down.',
      ],
    },
    {
      prompt: 'What should the district leader do first?',
      setup: 'The store flags a single wait outside either limit or six in a row on one side of the center.',
      facts: [
        ['Center', '12 minutes'],
        ['Limits', '6 to 18 minutes'],
        ['Last three waits', '12, 11, 19 minutes'],
      ],
      choices: [
        'Wait for five more high readings',
        'Verify the last wait and its cause',
        'Recalculate limits with this shift',
      ],
      correct: 1,
      why: [
        'Six points on one side is a different rule. The stated control chart rule can signal from a single point.',
        'Nineteen exceeds the upper limit of 18. Verify the observation and investigate what was different before deciding on a response.',
        'Moving the limit to the newest observation would hide the signal. Establish what happened first.',
      ],
    },
    {
      prompt: 'How would you check the coaching claim?',
      setup:
        'Pickup stayed above its old median for eight weeks after coaching began. That same week, the report stopped counting unreachable members.',
      choices: [
        'Apply one eligibility rule to both periods',
        'Compare eight weeks before and after launch',
        'Use a longer baseline for the old median',
      ],
      correct: 0,
      why: [
        'Rebuild both periods with the same eligibility rule. Excluding hard-to-reach people can raise the rate even if no store improves.',
        'Equal time spans still compare different groups. Check whether the rate changed when the same people are eligible.',
        'More history can steady the baseline. It cannot fix the change in who enters the rate.',
      ],
    },
  ],
  'mc-safety': [
    {
      prompt: 'Which method fits this planning session?',
      setup:
        'A team walks through a proposed callback queue. Where could a case disappear at shift change? Who might be harmed? Which safeguards should come first?',
      choices: [
        'Failure modes and effects analysis',
        'Root cause analysis of a near miss',
        'Run chart of overdue callbacks',
      ],
      correct: 0,
      why: [
        'Failure modes and effects analysis anticipates failures and their consequences so the team can prioritize safeguards before launch.',
        'A root cause analysis reconstructs a specific event. Here the team is examining a proposed workflow before it goes live.',
        'A run chart can show how volume changes over time. It cannot identify where a proposed handoff could fail.',
      ],
    },
    {
      prompt: 'What should a just culture review establish first?',
      setup:
        'Two pharmacists bypassed the same warning in separate near misses. Both cases are now resolved. The team must decide how to respond.',
      choices: [
        'How much harm each case could have caused',
        'Whether both completed the same training',
        'What each knew and could do at the time',
      ],
      correct: 2,
      why: [
        'Potential harm helps prioritize safeguards. It does not tell you how each person understood the warning or what alternatives were available.',
        'A training record is useful context. Check how the warning actually appeared and whether each person had a workable alternative.',
        'Reconstruct each decision. Look at the warning, the workload and the available options. The same action can reflect very different judgments.',
      ],
    },
    {
      prompt: 'How many referrals did the backup queue miss?',
      setup: 'Each alert refers to one overdue referral. Repeated alerts refer to cases already flagged.',
      facts: [
        ['Overdue referrals', '12'],
        ['Alerts displayed', '14'],
        ['Repeat alerts', '4'],
      ],
      choices: ['0 referrals', '2 referrals', '4 referrals'],
      correct: 1,
      why: [
        'Four alerts repeated earlier alerts. A surplus of messages can hide cases that never appeared.',
        'Fourteen alerts minus four repeats leaves ten distinct referrals. Two of the 12 overdue cases never reached the backup queue.',
        'Four counts repeated alerts. To find missing referrals, compare the ten unique alerts against the 12 expected cases.',
      ],
    },
  ],
  'mc-value': [
    {
      prompt: 'What did outreach cost per member per month?',
      setup: 'The plan tracks enrollment separately each month.',
      facts: [
        ['Total for two months', '$9,000'],
        ['Month one', '6,000 members'],
        ['Month two', '9,000 members'],
      ],
      choices: ['$1.00', '$1.20', '$0.60'],
      correct: 2,
      why: [
        'Dividing by the final enrollment ignores the first month’s members.',
        'Dividing total spending by average monthly enrollment gives a two-month cost per average member. The question asks for one month.',
        'The plan covered 15,000 member-months. Divide $9,000 by 15,000 to get $0.60 per member per month.',
      ],
    },
    {
      prompt: 'What did each extra pickup cost?',
      setup:
        'Use the change at other stores to estimate how much pickup would have improved without the pilot.',
      facts: [
        ['Pilot stores', '68% → 75%'],
        ['Other stores', '64% → 67%'],
        ['Eligible pilot cases', '400'],
        ['Pilot cost', '$4,800'],
      ],
      choices: ['$300', '$150', '$171'],
      correct: 0,
      why: [
        'The pilot gained seven points against three elsewhere. Four points across 400 cases gives 16 estimated extra pickups. $4,800 ÷ 16 = $300.',
        'The final rates differ by eight points, but four points already separated the groups at baseline.',
        'The full seven-point gain represents 28 pickups. Subtract the comparison trend before estimating the pilot’s contribution.',
      ],
    },
    {
      prompt: 'Should the plan expand this pilot?',
      setup: 'Expansion requires positive net value and no overdue referrals.',
      facts: [
        ['Extra pickups', '20 at $350 each'],
        ['Vendor fee', '$5,500'],
        ['Added staff time', '$1,200'],
        ['Overdue referrals', '1'],
      ],
      choices: ['Hold · $1,500 surplus', 'Hold · $300 surplus', 'Expand · $300 surplus'],
      correct: 1,
      why: [
        'The open referral blocks expansion. The $1,500 estimate leaves out $1,200 of staff time.',
        '20 × $350 gives $7,000 in value. Costs total $6,700. That leaves $300, but the overdue referral still blocks expansion.',
        'The $300 margin meets the financial condition. Resolve the overdue referral before expanding.',
      ],
    },
  ],
};
