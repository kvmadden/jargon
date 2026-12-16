import type { CareId, InterviewId } from './study-path';

// Each question stands alone. The follow-on case uses its own figures.
export const transferDrills: Record<CareId, {
  title: string;
  prompt: string;
  choices: [string, string, string];
  correct: number;
  why: [string, string, string];
  interview: InterviewId;
  connection: string;
}> = {
  'mc-measures': {
    title: 'can you promise the partner a win?',
    prompt: 'Of 100 flagged at each store, A has 45 pickups after calls and five without contact. B has 65 total. A reaches 20 more people. Keep the original 50 pickups. How many of the 20 must pick up for A to pull ahead?',
    choices: ['15 of 20', '16 of 20', '20 of 20'],
    correct: 1,
    why: [
      'That gets A to 45 + 5 + 15 = 65. The stores tie.',
      'A starts at 50 and needs 66. That takes 16 of 20 new contacts, or 80%.',
      'That would take A to 70. Counting the five pickups outside the calls lowers the minimum to 16.',
    ],
    interview: 'customer-pbr',
    connection: 'In a partner review, explain why more paid claims can still leave fewer people picking up their first prescription.',
  },
  'mc-access': {
    title: 'how late can the plan receive the request?',
    prompt: 'Pickup is due by hour 72. The plan needs 24 hours from confirmed receipt to approval. Rebilling takes two more hours, then pickup takes 12. The office finishes the form at hour 30. What is the latest hour for confirmed receipt?',
    choices: ['Hour 30', 'Hour 36', 'Hour 34'],
    correct: 2,
    why: [
      'The form is ready at hour 30. Immediate receipt would put pickup at hour 68, leaving four hours to spare.',
      'This skips rebilling. Receipt at hour 36 puts pickup at 36 + 24 + 2 + 12 = 74.',
      'Work back from pickup. 72 − 12 − 2 − 24 = 34. The office has four hours to get confirmation.',
    ],
    interview: 'systems-authorization',
    connection: 'Trace an electronic authorization and identify the evidence that a completed form reached the plan.',
  },
  'mc-pdc': {
    title: 'which refill survives the reversal?',
    prompt: 'For this 100-day PDC report, count only fills still paid at cutoff. The first two cover days 1–60. A 30-day fill paid on day 81 is reversed. A replacement pays on day 82 and stays paid. What PDC do you report?',
    choices: ['79%', '80%', '90%'],
    correct: 0,
    why: [
      'Days 82 through 100 give 19 covered days. Add 60 to get 79 of 100, just below 80%.',
      'That includes day 81. The reversal removes that fill, so coverage restarts on day 82.',
      'The replacement supplies 30 days, but 11 fall after day 100. Only 19 fit in the report.',
    ],
    interview: 'industry-claims-history',
    connection: 'Rebuild a claims report where duplicate payments, reversals and resubmissions can change the final count.',
  },
  'mc-equity': {
    title: 'did the district improve by seven points?',
    prompt: 'Timely pickup rose from 70% to 77%. The share with reliable rides grew from 75% to 90%. This month 80% with reliable rides picked up on time, versus 50% with a ride barrier. What would this month’s rate be at the original mix?',
    choices: ['65%', '72.5%', '77%'],
    correct: 1,
    why: [
      'Averaging 80% and 50% gives both groups equal weight. Originally, three quarters had reliable rides.',
      '0.75 × 80% + 0.25 × 50% = 72.5%. Holding the mix steady leaves a 2.5-point gain.',
      'That uses this month’s mix. The share facing a ride barrier fell, lifting the total even if group rates stayed fixed.',
    ],
    interview: 'exam-real-world-evidence',
    connection: 'Compare two refill programs after giving each the same mix of lower-risk and higher-risk members.',
  },
  'mc-variation': {
    title: 'when would you review staffing?',
    prompt: 'After a shift change, weekly counts of overdue callbacks are 8, 11, 10, 8, 9, 10, 7, 8, 9, 6. Flag a run of six counts below the fixed median of 10. Skip ties and reset above 10. When does the first signal appear?',
    choices: ['Week 8', 'Week 9', 'Week 10'],
    correct: 2,
    why: [
      'Weeks 3 and 6 tie the median. By week 8 only weeks 4, 5, 7 and 8 count.',
      'Week 2 resets the count. The tie in week 6 preserves weeks 4 and 5. Week 9 brings the count to five.',
      'Weeks 4, 5, 7, 8, 9 and 10 qualify. Check call volume and staffing before crediting the shift change.',
    ],
    interview: 'ops-capacity',
    connection: 'Move from a district callback trend to a staffing decision when two stores need the same technician.',
  },
  'mc-safety': {
    title: 'are ten receipts enough to launch?',
    prompt: 'A release requires all ten test referrals to reach the right pharmacy exactly once. Ten receipts arrive. Among IDs 1–10, 4 appears twice, 8 is missing and the rest appear once. What should the release lead do?',
    choices: [
      'Hold release and reconcile each ID with its destination.',
      'Approve release and monitor the first ten live referrals.',
      'Resend the missing referral and approve on receipt.',
    ],
    correct: 0,
    why: [
      'Only nine IDs appear. Check whether the duplicate is a second delivery or a repeated receipt. Verify all ten routes before release.',
      'The totals match, but there is no proof the missing referral arrived. The release condition is still open.',
      'A lost receipt can look like a lost referral. Check the receiving queue before risking a second delivery.',
    ],
    interview: 'systems-cutover',
    connection: 'Take a missing-record investigation to a release meeting and specify who can clear the final test.',
  },
  'mc-value': {
    title: 'how much can the comparison sites gain?',
    prompt: 'The pilot gained 12 percentage points across 500 cases this month. Finance assigns $500 of value per extra pickup above the comparison trend. Monthly cost is $12,000. What is the largest whole-point comparison gain that still covers cost in this model?',
    choices: ['6 points', '7 points', '8 points'],
    correct: 1,
    why: [
      'A six-point advantage gives 30 extra pickups worth $15,000. The pilot can give up another point and still cover cost.',
      'You need 24 extra pickups. Each point adds five. At a seven-point comparison gain, the pilot leads by five points, worth $12,500.',
      'The remaining four points give 20 pickups worth $10,000. That falls $2,000 short.',
    ],
    interview: 'decision',
    connection: 'Make a funding recommendation that distinguishes modeled value from verified savings and accounts for staff time.',
  },
};
