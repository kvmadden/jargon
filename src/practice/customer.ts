import type { PracticeCase } from './types';

// All accounts, business rules, targets and results in these exercises are fictional.
export const customerCases: PracticeCase[] = [
  {
    id: 'customer-pbr',
    title: 'more claims paid. fewer first prescriptions picked up.',
    topic: 'periodic business review · first fill',
    programIds: ['pharma-channel'],
    termIds: ['phc-pharmacy-kpi-review', 'phc-market-access-vs-account-management'],
    concept: 'At this periodic business review (PBR), the customer wants to improve first pickup. Follow the same prescriptions from receipt through pickup. Subtract adjacent counts to locate where progress stalled. Then ask what could explain the change.',
    example: 'When 70 of 100 prescriptions reach the shelf and 60 leave it, 10 are ready and waiting. Sending those 10 a pickup reminder would miss the 30 that never reached the shelf.',
    evidence: {
      kind: 'table', caption: 'Same stores · each column follows one group of first prescriptions for seven days. Every step includes only prescriptions that reached the previous step.',
      headers: ['Reached step', 'April', 'May'],
      rows: [['Received', '400', '400'], ['Claim paid', '320', '340'], ['Ready', '280', '260'], ['Picked up', '240', '220']],
    },
    challenges: [
      {
        kind: 'number', answer: 5, unit: 'percentage points',
        prompt: 'By how many percentage points did seven-day pickup fall among all first prescriptions received?',
        hint: 'Find each month’s pickup rate using the first row. Subtract May from April.',
        why: 'April was 240 ÷ 400 = 60%. May was 220 ÷ 400 = 55%. The drop was 5 percentage points. Dividing by paid claims would change the question.',
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'Your partner can investigate one handoff. Where did the count of stalled prescriptions grow most?',
        hint: 'At each handoff, compare how many entered but did not finish by day seven.',
        choices: [
          { text: 'Receipt to payment. Sixty May claims still needed payment.', why: 'That gap shrank from 80 to 60. There is work here, but the improvement cushioned the decline in pickup.' },
          { text: 'Ready to pickup. Forty prescriptions still awaited pickup in May.', why: 'Forty prescriptions waited at that step in each month. These counts also tell us little about why pickup was pending.' },
          { text: 'Payment to ready. The queue doubled between months.', why: 'The gap grew from 320 − 280 = 40 to 340 − 260 = 80. Twenty additional payments offset half that increase, leaving 20 fewer ready.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The buyer wants to increase inventory today. What would best test the stock shortage explanation before committing funds?',
        hint: 'Look for a way to distinguish missing stock from a delayed or missing status update.',
        choices: [
          { text: 'Match stock exceptions to paid orders and ready times in both months.', why: 'Operations can check stock records against the work queue and the reporting feed. Missing timestamps and missing stock imply different fixes.' },
          { text: 'Compare purchases across the chain in May with the total purchased in April.', why: 'More units across the chain can coexist with shortages in specific stores. Purchase totals cannot tie the delays to these prescriptions.' },
          { text: 'Compare payer rejection reasons across the same stores for both months.', why: 'Rejections can explain some delays before payment. The growing queue here has already reached payment.' },
        ],
      },
      {
        kind: 'brief',
        prompt: 'Close the PBR in two sentences. Give the customer the result, a specific request and a way to verify improvement.',
        hint: 'Make the next meeting useful. Name who will bring which evidence and when.',
        criteria: [
          'I quantified the change in pickup and located the growing queue.',
          'I named an owner, a deadline and a check that could challenge my explanation.',
          'I specified how we will measure pickup again.',
        ],
        example: 'Seven-day pickup fell from 60% to 55% as the backlog between payment and preparation doubled from 40 to 80. Can your operations lead compare stock exceptions with missing ready timestamps by Friday so we can choose a fix and review seven-day pickup for the next full group?',
        followUp: {
          prompt: 'The customer can share only store totals. How do you preserve the investigation?',
          example: 'Could your team review records internally and send us counts by store and reason for both months by Friday? We can compare delays per paid prescription and test a fix where the increase is concentrated.',
        },
      },
    ],
    takeaway: 'Locate the growing queue, test a competing explanation and return to the outcome the customer chose.',
  },
  // Selection based on the outcome can distort a comparison of groups.
  // https://stacks.cdc.gov/view/cdc/6688/cdc_6688_DS1.pdf#page=136
  {
    id: 'customer-time-to-fill',
    title: 'who disappeared from the time-to-fill report?',
    topic: 'pharmacy benchmarks · selection bias',
    programIds: ['pharma-channel'],
    termIds: ['phc-pharmacy-kpi-review', 'phc-hub-services'],
    concept: 'Time to fill here runs from referral to first dispense. A median among completed fills tells you about the middle person who finished. Judging access for everyone from that group alone risks selection bias. People still waiting have no completed time to report.',
    example: 'Five referrals arrive. Three fill on days 1, 2 and 6. Two remain open at day 14. The median completed fill takes two days, while only three of five referrals have filled by day 14.',
    evidence: {
      kind: 'table', caption: 'Two support teams · 100 referrals each, all observed for 14 days. Each referral appears once.',
      headers: ['First dispense', 'Team A', 'Team B'],
      rows: [['Days 1–2', '30', '40'], ['Days 3–7', '50', '20'], ['Days 8–14', '10', '5'], ['Still waiting', '10', '35']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Which claim about the median time among completed fills can the table support?',
        hint: 'Rank only the completed fills in each column. Which time band contains the middle?',
        choices: [
          { text: 'Both medians fall in days 3–7 because both teams started with 100 referrals.', why: 'That ranks everyone referred. The report ranks only the 90 and 65 completed fills.' },
          { text: 'Team B’s median falls in days 1–2. Team A’s falls in days 3–7.', why: 'B’s 33rd fill is among the first 40. A’s 45th and 46th fills both come after the first 30 and within the first 80.' },
          { text: 'Team B’s median is exactly two days and Team A’s is exactly seven.', why: 'The bands hide individual times. The last day of a band is only the latest possible value in that band.' },
        ],
      },
      {
        kind: 'number', answer: 20, unit: 'percentage points',
        prompt: 'How far ahead of B is A on the share of all referrals filled by day seven?',
        hint: 'Combine the first two rows. Include everyone still waiting in the denominator.',
        why: 'A filled 30 + 50 = 80 of 100 by day seven. B filled 40 + 20 = 60 of 100. A leads by 20 percentage points despite B’s faster median among completed fills.',
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'The customer wants to move all referrals to B. Which comparison would help decide whether to do that?',
        hint: 'Check who each team receives and what happened to the open referrals.',
        choices: [
          { text: 'Compare median times after removing all referrals with a coverage barrier.', why: 'This removes an important part of the population that would move to B. It also leaves open referrals out of the median.' },
          { text: 'Assign day 14 to open cases and compare the average fill time for all referrals.', why: 'Day 14 is the observation cutoff. Assigning a dispense on that day invents events for 35 people on B and 10 on A.' },
          { text: 'Compare day-14 completion for all referrals by complexity and review open cases.', why: 'Different referral complexity could drive some of the gap. This keeps waiting people visible and tests whether patterns persist within comparable groups.' },
        ],
      },
      {
        kind: 'number', answer: 42, unit: '%',
        prompt: 'A partner proposes offering help after day two. Of B’s referrals still waiting at the end of day two, what percentage filled by day 14? Round to the nearest whole percent.',
        hint: 'Rebuild the group that would qualify for help. Then count later fills through day 14.',
        why: 'B had 100 − 40 = 60 still waiting at day two. Another 20 + 5 = 25 filled through day 14. That is 25 ÷ 60 ≈ 42% under the current process.',
      },
    ],
    takeaway: 'Show time among completed fills alongside completion by a fixed day and the number still waiting.',
  },
  // https://documents1.worldbank.org/curated/en/099158408222442073/pdf/IDU-1323fa9f-7756-4666-b6a0-5018bf1c080a.pdf#page=50
  // https://www.ihi.org/library/tools/quality-improvement-project-measures-worksheet
  {
    id: 'customer-outreach',
    title: 'coach a vaccine outreach team through a busy season',
    topic: 'pilot evaluation · team development',
    programIds: ['pharma-channel'],
    termIds: ['phc-pharmacy-kpi-review', 'phc-brand-plan'],
    concept: 'A seasonal increase can lift several stores at once. Compare the pilot’s change with the change at stores using usual outreach. Check workload alongside appointments. Coaching should give the team one behavior to rehearse and a chance to see whether it helped.',
    example: 'If pilot stores gain eight points and similar stores gain six over the same weeks, the difference in changes is two points. For a causal interpretation, the groups would need to have followed similar trends without the pilot.',
    evidence: {
      kind: 'table', caption: 'Each period covers 200 invitees per group. Kept means the invitee attended within 14 days. Stores volunteered for the pilot. The agreed limit is five staff minutes per invitee.',
      headers: ['Measure', 'Before', 'In season'],
      rows: [['Pilot kept', '18%', '30%'], ['Usual kept', '14%', '25%'], ['Pilot minutes', '4', '7'], ['Usual minutes', '4', '4']],
    },
    challenges: [
      {
        kind: 'number', answer: 1, unit: 'percentage point',
        prompt: 'By how many percentage points did the pilot’s increase in attendance exceed the increase at usual-outreach stores?',
        hint: 'Calculate each group’s change first. Subtract the second change from the first.',
        why: 'Pilot stores rose 12 points. Usual-outreach stores rose 11. The difference in changes is one point. The five-point in-season gap includes a four-point lead that existed before the pilot.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'The sponsor wants to double the pilot next week. Which response accounts for the evidence and the staffing agreement?',
        hint: 'How much of the increase also occurred elsewhere? What happened to staff time?',
        choices: [
          { text: 'Expand now based on the 12-point gain and revisit staffing after the season.', why: 'Most of that rise also occurred at other stores. Expansion would carry forward an overrun of two minutes for every invitee.' },
          { text: 'Hold expansion, check prior trends and test a shorter handoff.', why: 'The additional gain is small and uncertain. Volunteers may differ from comparison stores, and seven minutes exceeds the agreed limit of five.' },
          { text: 'End outreach at all sites because both groups improved by similar amounts.', why: 'One comparison cannot isolate seasonality or prove zero effect. The pilot tested a change to outreach, while the other stores continued their usual approach.' },
        ],
      },
      {
        kind: 'number', answer: 400, unit: 'staff minutes',
        prompt: 'At this season’s pace, how much staff time must the pilot team recover to meet the limit for the next 200 invitees?',
        hint: 'Find the excess per invitee. Use all invitees, including anyone who never attended.',
        why: 'Seven minutes per invitee exceeds the cap by two. Across 200 people that adds up to 400 minutes, or 6 hours and 40 minutes.',
      },
      {
        kind: 'brief',
        prompt: 'Two site leads report entering the same callback details twice. You have one 30-minute coaching block and no extra coverage. Give them a rehearsal plan and a small test.',
        hint: 'Let the leads demonstrate the handoff. Keep required records intact and agree on two outcomes to review.',
        criteria: [
          'I gave both leads a role in a rehearsal that fits 30 minutes.',
          'I specified a change they can test while preserving required records.',
          'I named who will check time and 14-day attendance, and when.',
        ],
        example: 'Use ten minutes to show me a mock callback. Then trade roles for ten minutes and practice reading the existing entry before starting a second note. Spend ten minutes agreeing when a new note is required. Test for one week. Each lead brings minutes per invitee and attendance 14 days after the final invitation.',
        followUp: {
          prompt: 'One lead says both entries are mandatory. How do you adjust the test today?',
          example: 'Keep both entries. Have the leads rehearse the order of the two screens and time the handoff with a mock callback. I’ll ask the process owner to confirm the requirements before we change any fields.',
        },
      },
    ],
    takeaway: 'Compare the seasonal changes, protect the time budget and give the team a skill to practice.',
  },
  // The review matrix below is an invented account agreement for this exercise.
  {
    id: 'customer-review',
    title: 'a partner wants a last-minute exception',
    topic: 'customer communication · medical review',
    programIds: ['pharma-channel'],
    termIds: ['phc-launch-readiness', 'phc-hub-services'],
    concept: 'Track the exact message, channel and reviewer in the launch plan. If a partner changes a message, find out what can still go live as agreed. Give the partner a clear decision time for anything pending.',
    example: 'A support team has permission to post its operating hours on a portal. A new sentence promising a callback within an hour adds a service commitment. The team checks capacity and submits the revised copy for review.',
    evidence: {
      kind: 'table', caption: 'Account rules · the portal and email both lock at noon. Revised copy needs written approval from medical review and operations for each channel. No exceptions have been granted.',
      headers: ['Copy', 'Portal', 'Email'],
      rows: [['A · hours only', 'Approved', 'Pending'], ['B · hours + promise', 'Operations only', 'Pending']],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'At 11 a.m. the customer wants both channels live by noon. What can you commit to now?',
        hint: 'Read across one version at a time. Preserve any placement that can launch as planned.',
        choices: [
          { text: 'Reserve the portal for A, request the pending decisions and agree on a pre-lock update.', why: 'A can run unchanged on the portal. The update gives the customer time to release the email slot if review is still pending.' },
          { text: 'Reserve both channels for A because removing the callback promise lowers the risk.', why: 'Email approval for A is still pending. Even unchanged copy has a separate status for each channel in this agreement.' },
          { text: 'Post B on the portal once operations confirms enough people can answer calls.', why: 'Operations can speak to capacity. The portal version of B still needs medical review under the account rules.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'Medical review approves B for the portal in writing at 11:20. The customer changes “within an hour” to “within 30 minutes.” How should you route this?',
        hint: 'Identify what changed after the approval. Which promise did the two reviewers see?',
        choices: [
          { text: 'Ask operations alone to confirm the faster promise and keep the existing medical approval.', why: 'Medical review saw the one-hour commitment. The account requires both reviewers to see revised wording.' },
          { text: 'Use the shorter promise on email first and submit the portal copy later.', why: 'No email version is cleared. Switching channels adds another unresolved approval.' },
          { text: 'Log the edit as C, seek both approvals and keep the cleared portal versions available.', why: 'A separate version preserves what was cleared. The team can still use an approved portal message while C is pending.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'The vendor reports that an unapproved email test went to a live list. What should the account lead do first?',
        hint: 'Limit additional sends and establish what actually went out before deciding on a correction.',
        choices: [
          { text: 'Send the hours-only email to the entire list to correct the promise.', why: 'That email still lacks approval. A second send may reach more people than the first and compound the confusion.' },
          { text: 'Pause sends, save the email and send log, and alert the incident lead.', why: 'The incident lead can verify scope with the vendor and coordinate a reviewed response. Confirm the pause with the vendor before assuming the queue is clear.' },
          { text: 'Check delivery with the vendor while the scheduled sends continue.', why: 'Delivery evidence matters, but leaving the queue active could send the same message again while the team investigates.' },
        ],
      },
      {
        kind: 'brief',
        prompt: 'Start again from the original table. The partner will owe the full fee unless they release the email slot by 11:45. Write a two-sentence update at 11:30.',
        hint: 'Offer a usable option now. Put a named person and a clock on the remaining decision.',
        criteria: [
          'I identified the exact portal version available now.',
          'I explained the pending email decision without promising a clearance.',
          'I offered a checkpoint and a fallback before the fee applies.',
        ],
        example: 'We can post the approved hours-only message on the portal now, and both email versions are still awaiting clearance. I’ll confirm the email decision with you by 11:40 so your media lead can release the slot before 11:45 if it is still pending.',
        followUp: {
          prompt: 'At 11:40 the partner offers to accept the risk in writing. Both email versions remain pending. What do you say?',
          example: 'Thanks for offering to help. We still need the designated reviewers to clear the email, so please release the slot now. I’ll confirm the portal placement and bring you the next available email date this afternoon.',
        },
      },
    ],
    takeaway: 'Keep the approved option available and give the customer a decision point before the cost becomes unavoidable.',
  },
];
