import type { CareId } from './study-path';

export type RecallItem = {
  prompt: string;
  choices: [string, string, string];
  correct: number;
  why: [string, string, string];
};

// Each round stands alone. All time limits, thresholds and funding rules belong to the examples.
export const recallItems: Record<CareId, [RecallItem, RecallItem, RecallItem]> = {
  'mc-measures': [
    {
      prompt: 'A store makes 96 calls to 80 flagged members. It logs 48 conversations, including eight repeat conversations. What percentage of flagged members did the store reach?',
      choices: ['41.7%', '50%', '60%'],
      correct: 1,
      why: [
        'Dividing 40 people by 96 call attempts mixes units. The denominator should count people on the list.',
        'Subtract eight repeats from 48 conversations. The team reached 40 distinct members out of 80, or 50%.',
        'Dividing 48 by 80 counts people twice when they answer again.',
      ],
    },
    {
      prompt: 'At a small store, 18 of 20 flagged members picked up within seven days. At a larger store, 42 of 80 did. Nobody appears on both lists. What pickup rate should the district report for all flagged members?',
      choices: ['71.25%', '52.5%', '60%'],
      correct: 2,
      why: [
        'Averaging the two store rates gives the smaller list as much weight as the larger one.',
        '42 of 80 describes the larger pharmacy alone. The district also includes the smaller store’s 20 members.',
        'Pool the counts. There were 18 + 42 = 60 pickups among 20 + 80 = 100 members.',
      ],
    },
    {
      prompt: 'A dashboard counts pickups within seven days. All 120 members in last month’s group had seven days of follow-up. This month 80 members completed seven days and 40 were flagged yesterday. How would you compare performance today?',
      choices: ['Compare fully observed groups and list the 40 pending', 'Count all 40 as misses until pickup', 'Include only early successes from the 40'],
      correct: 0,
      why: [
        'Compare groups with seven full days of follow-up. Show the 40 pending separately and update the comparison when their windows close.',
        'A member flagged yesterday still has time. Calling an unfinished window a failure can make this month look worse.',
        'Early successes would enter the rate before other members had an equal chance to qualify, biasing the comparison upward.',
      ],
    },
  ],
  'mc-access': [
    {
      prompt: 'A claim rejects at hour 0. The plan receives the complete request at hour 18, approves at 25 and pays the rebilled claim at 27. Pickup occurs at 39. Which interval consumed the most time?',
      choices: ['Plan review', 'Payment to pickup', 'Rejection to complete request'],
      correct: 2,
      why: [
        'The plan reviewed the request from hour 18 to 25, a seven-hour interval.',
        'Pickup came 12 hours after payment. The patient spent even longer waiting for the request to reach the plan.',
        'Getting a complete request to the plan took 18 hours. Review took seven, rebilling two and pickup another 12.',
      ],
    },
    {
      prompt: 'A plan’s step therapy message asks for evidence of a previous trial or an approved exception. The prescriber reports an earlier trial at another pharmacy. What should the team verify first?',
      choices: ['Which records the plan accepts for the trial', 'Whether the current drug appears on the formulary', 'How quickly the exception team answers'],
      correct: 0,
      why: [
        'Confirm what evidence the plan accepts, then help the office document the reported trial and check the new claim response.',
        'A listed drug can still have conditions. The rejection already identifies the condition the team needs to address.',
        'Exception timing matters if that route is needed. Evidence of the earlier trial could satisfy the stated condition directly.',
      ],
    },
    {
      prompt: 'Of 50 members facing a rejection, 40 get approvals. Of those, 36 have paid claims and 30 of the 36 pick up. Among approved members, where did the most people drop out?',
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
      prompt: 'In a 60-day report, a member has supply on days 1–20 and 29–60. Count both ends of each interval. How many days enter the numerator for proportion of days covered?',
      choices: ['52 days', '51 days', '53 days'],
      correct: 0,
      why: [
        'Days 21 through 28 leave eight uncovered days. The numerator is 60 − 8 = 52 covered days.',
        'Subtracting 29 from 60 misses the first day of the second interval. Days 29 through 60 contribute 32 days.',
        'The gap includes both day 21 and day 28. Those eight days leave 52 days covered.',
      ],
    },
    {
      prompt: 'A member gets 20 days of the same ingredient on days 1, 16 and 46. Carry early supply forward. For days 1–50, what is the proportion of days covered?',
      choices: ['80%', '90%', '100%'],
      correct: 1,
      why: [
        'Counting the second fill from day 16 discards five days of overlap. In this exercise that supply carries forward.',
        'The first two fills cover days 1–40. Days 46–50 add five more. That gives 45 of 50 days, or 90%.',
        'The member received 60 days of supply, but the day 46 fill cannot cover the gap on days 41–45.',
      ],
    },
    {
      prompt: 'Four eligible members have 159/200, 80/100, 170/200 and 77/100 days covered. The dashboard rounds individual percentages to whole numbers. Apply the cutoff of at least 80% before rounding. What share of members qualifies?',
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
      prompt: 'Among patients discharged on weekdays, 72 of 90 picked up within 48 hours. Among weekend discharges, 18 of 30 did. How large is the pickup gap in percentage points?',
      choices: ['25 points', '20 points', '54 points'],
      correct: 1,
      why: [
        'Weekend pickup is 25% lower relative to the weekday rate. The question asks for the absolute difference between rates.',
        'Weekday pickup was 72/90 = 80%. Weekend pickup was 18/30 = 60%. The gap was 20 percentage points.',
        'Subtracting 18 from 72 compares raw pickups across groups of different sizes. Use each group’s discharge count as its denominator.',
      ],
    },
    {
      prompt: 'After a discharge pilot, receipt within 48 hours changed from 55% to 54% for delivery and from 85% to 74% for in-person pickup. A manager celebrates a smaller gap. What belongs in the report?',
      choices: ['The gap narrowed while both rates fell', 'Delivery improved by ten points', 'The two groups improved equally'],
      correct: 0,
      why: [
        'The gap shrank from 30 to 20 points. Delivery fell one point and in-person pickup fell eleven. Investigate both declines.',
        'Ten points describes the reduction in the gap. Receipt within 48 hours for delivery slipped one point.',
        'Neither group gained. The steeper drop in the in-person group accounts for the smaller gap.',
      ],
    },
    {
      prompt: 'A store predicts evening calls will lift timely pickup from 50% to 70% for 20 weekend discharges. Each gets one call. Twelve answer. Ten of them and two others pick up on time. What should the team take into its next test?',
      choices: ['The 83% rate beats the prediction', 'Pickup stayed flat at 50%', 'Pickup reached 60%. Explore why eight calls went unanswered'],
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
      prompt: 'A pharmacy tracks weekly wait times against a fixed median of 15 minutes. The next six values are 14, 12, 13, 10, 14 and 11. Flag six consecutive points on one side. What do you see?',
      choices: ['A tie interrupts the run', 'No signal because values bounce', 'A downward shift'],
      correct: 2,
      why: [
        'The value 14 appears twice. A tie with the median would require a value of 15.',
        'A shift can include rises and falls. Check which side of the median each observation occupies.',
        'All six waits fall below 15 minutes. That meets the shift rule even though the values move up and down.',
      ],
    },
    {
      prompt: 'A control chart has a center line of 12 minutes and limits of 6 and 18. The last three waits were 12, 11 and 19. Under a one-point-beyond-limits rule, what should the district leader do?',
      choices: ['Wait for six points above 12', 'Check the 19-minute observation and that shift’s conditions', 'Reset the upper limit to 19'],
      correct: 1,
      why: [
        'Six points on one side is a different rule. The stated control chart rule can signal from a single point.',
        'Nineteen exceeds the upper limit of 18. Verify the observation and investigate what was different before deciding on a response.',
        'Moving the limit to the newest observation would hide the signal. Establish what happened first.',
      ],
    },
    {
      prompt: 'A district’s pickup rate stays above its old median for eight weeks after a coaching program starts. On the same date, the report begins excluding unreachable members. How would you assess the coaching claim?',
      choices: ['Rebuild both periods with the same eligibility rule', 'Credit coaching after six weeks above the median', 'Compare only the best and worst weeks'],
      correct: 0,
      why: [
        'Recalculate both periods with one eligibility rule. A change in who counts can move the chart even if no store improves.',
        'A shift can flag a change in the reported rate. The simultaneous reporting change prevents a clean attribution to coaching.',
        'Picking extremes discards the trend and leaves the eligibility change unresolved.',
      ],
    },
  ],
  'mc-safety': [
    {
      prompt: 'Before adding weekend coverage, a team walks through a proposed callback queue. It asks how a case could vanish at shift change, what harm might follow and which failures to prevent first. Which method fits?',
      choices: ['Failure modes and effects analysis', 'Root cause analysis of a past event', 'A run chart of callback volume'],
      correct: 0,
      why: [
        'Failure modes and effects analysis anticipates failures and their consequences so the team can prioritize safeguards before launch.',
        'A root cause analysis reconstructs a specific event. Here the team is examining a proposed workflow before it goes live.',
        'A run chart can show how volume changes over time. It cannot identify where a proposed handoff could fail.',
      ],
    },
    {
      prompt: 'Two pharmacists bypass the same queue warning in separate near misses. Both cases are now resolved. Under a just culture approach, what should the review team establish before deciding how to respond?',
      choices: ['Which case generated the larger complaint', 'Whether both pharmacists signed the training log', 'What each saw, understood and could reasonably do'],
      correct: 2,
      why: [
        'Complaint severity tells you little about the options available or the risk each pharmacist understood when acting.',
        'A training signature is useful context. It cannot establish how the warning appeared or whether a workable alternative existed.',
        'Reconstruct each decision and examine the warning, workload and alternatives. Identical actions can arise from different circumstances and risk awareness.',
      ],
    },
    {
      prompt: 'A backup queue should catch every overdue referral. In a drill, 12 referrals go overdue. The queue displays 14 alerts, including four repeats for already flagged referrals. Each alert concerns one overdue referral. What did the safeguard miss?',
      choices: ['None', 'Two referrals', 'Four referrals'],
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
      prompt: 'A plan spends $9,000 over two months on outreach. It covers 6,000 members in month one and 9,000 in month two. What is the cost per member per month across both months?',
      choices: ['$1.00', '$1.20', '$0.60'],
      correct: 2,
      why: [
        'Dividing by the final enrollment ignores the first month’s members.',
        'Dividing total spending by average monthly enrollment gives a two-month cost per average member. The question asks for one month.',
        'The plan covered 15,000 member-months. Divide $9,000 by 15,000 to get $0.60 per member per month.',
      ],
    },
    {
      prompt: 'Pickup rose from 68% to 75% at pilot stores and from 64% to 67% elsewhere. The pilot had 400 eligible cases this month and cost $4,800. Using the other stores’ change as the comparison, what did each estimated extra pickup cost?',
      choices: ['$300', '$150', 'About $171'],
      correct: 0,
      why: [
        'The pilot gained seven points against three elsewhere. Four points across 400 cases gives 16 estimated extra pickups. $4,800 ÷ 16 = $300.',
        'The final rates differ by eight points, but four points already separated the groups at baseline.',
        'The full seven-point gain represents 28 pickups. Subtract the comparison trend before estimating the pilot’s contribution.',
      ],
    },
    {
      prompt: 'Expansion requires positive net value and no overdue referrals. The model estimates 20 extra pickups worth $350 each. The vendor costs $5,500 and added staff time costs $1,200. One referral is overdue. What do you recommend?',
      choices: ['Expand with a $1,500 surplus', 'Resolve the referral and recheck the $300 margin', 'Stop because the pilot loses $300'],
      correct: 1,
      why: [
        'The $1,500 estimate omits staff time. The overdue referral also leaves one expansion condition unmet.',
        'Modeled value is $7,000 against $6,700 in costs. Assign the overdue referral today and verify the narrow margin before expanding.',
        'Value exceeds total cost by $300. A small positive estimate warrants checking assumptions before making a funding commitment.',
      ],
    },
  ],
};
