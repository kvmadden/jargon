import type { PracticeCase } from './types';

// Fictional operating decisions. Each exhibit stands alone on a missed-question replay.
export const careerCases: PracticeCase[] = [
  {
    id: 'ai-review',
    title: 'would you launch a 99% accurate intake assistant?',
    topic: 'clinical AI operations · silent validation and release decisions',
    programIds: ['ai-agent-evals', 'agentic-era-operator'],
    termIds: ['eva-human-annotation', 'eva-router-eval', 'eva-production-monitoring', 'era-human-in-the-loop'],
    concept: 'In silent validation, the AI makes a prediction while the team works as usual, with the prediction hidden. Independent reviewers check every packet. A false negative is an incomplete packet that the assistant lets pass. Sensitivity measures the share of truly incomplete packets it catches.',
    example: 'A pharmacy support team checks enrollment forms for missing pages. The vendor reports 990 correct calls out of 1,000. A technician asks, “How did it do on the forms that came through the scanner?” Read across each row to see what the assistant missed.',
    evidence: {
      kind: 'table', caption: 'Independent review of 1,000 packets · the AI flagged possible missing pages',
      headers: ['Review finding', 'AI flagged', 'AI passed'],
      rows: [['Portal · incomplete', '38', '2'], ['Scan · incomplete', '5', '5'], ['Complete · both sources', '3', '947']],
    },
    challenges: [
      {
        kind: 'number', answer: 14, unit: '%',
        prompt: 'Of all packets with missing pages, what percentage slipped through the AI check?',
        hint: 'Count the misses in the first two rows. Divide by every packet in those rows, including those the AI caught.',
        why: 'The AI missed 2 portal packets and 5 scans. That is 7 of 50 incomplete packets, or 14%. Sensitivity was 86%. The 947 correct passes made the overall accuracy look excellent.',
      },
      {
        kind: 'choice', correct: 1,
        evidence: {
          kind: 'bars', caption: 'Sensitivity by source · pilot requires at least 90% for each source',
          unit: '%', max: 100, values: [['Portal · 38 of 40', 95], ['Scan · 5 of 10', 50]],
        },
        prompt: 'The two sources share one queue and one on/off switch. What should you recommend for Monday?',
        hint: 'Can you keep predictions hidden for scans while showing them for portal packets?',
        choices: [
          { text: 'Show flags in the shared queue and ask staff to double-check scans.', why: 'The team would see suggestions for a source that missed half its incomplete packets. The pilot requires both sources to qualify first.' },
          { text: 'Keep predictions hidden, inspect the missed scans and retest on fresh packets.', why: 'Scans fell short. Ten incomplete scans give a rough estimate. Use the misses to improve the workflow, then check a fresh sample from both sources.' },
          { text: 'Retest the five missed scans after a fix and launch if all five pass.', why: 'Those examples can catch a repeat of the same error. The team still needs an independent test on scans it did not use to tune the fix.' },
        ],
      },
      {
        kind: 'brief',
        evidence: {
          kind: 'table', caption: 'After the fix · 1,000 fresh packets checked independently',
          headers: ['Measure', 'Pilot rule', 'Observed'],
          rows: [['Portal catches', 'At least 90%', '39 of 40'], ['Scan catches', 'At least 90%', '19 of 20'], ['False alarms', 'At most 5 per 1,000', '4 per 1,000']],
        },
        prompt: 'The team can now show flags at one pharmacy. Give the site lead a pilot decision, a way to detect misses and a rule for switching the flags off.',
        hint: 'What would you have to review to find a missing page on a packet the assistant passed?',
        criteria: [
          'I compared both sources and false alarms with the pilot rules.',
          'I kept staff accountable for every packet and specified who checks the AI passes independently.',
          'I set a review window and a stop rule, and named a workload measure.',
        ],
        example: 'Try one site. Portal sensitivity reached 97.5%, scans reached 95% and four false alarms met the limit. Staff still check every packet. Have a second reviewer assess the next 1,000 packets blind to the flags, including every pass. Track queue time daily. The site lead will hide flags again if either source falls below 90% or false alarms exceed five in that batch. Keep the pilot small until both sources have enough incomplete packets to judge.',
        followUp: {
          prompt: 'In the next 1,000 packets the AI catches 91 of 92 incomplete portal forms and 6 of 8 incomplete scans. False alarms stay at four. The vendor reports 97% sensitivity. What do you tell the team?',
          example: 'The pooled figure is correct. The portal supplied 92 of the 100 incomplete forms. Scan sensitivity was 75%, so the site lead should hide flags under our pilot rule. Review the two misses and gather more independent scans in silent mode. Eight scans leave considerable uncertainty about the long-term rate.',
        },
      },
    ],
    takeaway: 'Ask who checked the packets the assistant passed. Without that check, even a careful review of every alert can leave the team blind to misses.',
  },
  {
    id: 'ops-capacity',
    title: 'where would you send forty minutes of help?',
    topic: 'pharmacy operations · staffing, queue capacity and deadlines',
    programIds: ['pharma-channel', 'pmp-exam'],
    termIds: ['phc-pharmacy-kpi-review', 'pmp-issue-log', 'pmp-raci-chart'],
    concept: 'Capacity is the work a team can finish in the time available. A bottleneck limits that output. Count the minutes people can actually spend on the queue after protecting counter coverage. Then separate work by the time you promised to finish it.',
    example: 'At 3 p.m., two pharmacy managers ask for the same floating technician. The technician can make pickup reminder calls for either store remotely. For this exercise, every call takes five uninterrupted minutes including notes. All calls are ready now. A 20-minute block can clear four calls.',
    evidence: {
      kind: 'table', caption: '3 to 4 p.m. · the floater has 40 minutes total across both stores',
      headers: ['Store', 'Calls waiting', 'Local call time'],
      rows: [['East', '16', '40 min'], ['West', '12', '50 min']],
    },
    challenges: [
      {
        kind: 'number', answer: 2, unit: 'calls',
        prompt: 'At five minutes per call, how many calls will remain at 4 p.m. if you use every available minute and no new calls arrive?',
        hint: 'Convert each store’s local minutes into calls. Count the floater once across the district.',
        why: 'East can finish eight, West ten and the floater eight. That clears 26 of 28. Whether the remaining two are late depends on the promises each store made.',
      },
      {
        kind: 'choice', correct: 2,
        evidence: {
          kind: 'table', caption: 'Calls grouped by promised time · local capacity through 4 p.m.',
          headers: ['Store', 'Due at 4', 'Due at 4:30', 'Local capacity'],
          rows: [['East', '14', '2', '8 calls'], ['West', '12', '0', '10 calls']],
        },
        prompt: 'The floater can finish eight calls. Which split keeps every 4 p.m. promise?',
        hint: 'Subtract each store’s local capacity from its calls due at 4.',
        choices: [
          { text: 'Four at East and four at West', why: 'East would finish only 12 of its 14 early calls. West needs just two extra calls, so an even split wastes two slots there.' },
          { text: 'Eight at East and none at West', why: 'East would clear both later calls while two earlier promises go overdue at West.' },
          { text: 'Six at East and two at West', why: 'East can finish 8 + 6 and West 10 + 2. Put the two later East calls on the 4 to 4:30 schedule. The first hour has no room for interruptions.' },
        ],
      },
      {
        kind: 'brief',
        evidence: {
          kind: 'table', caption: '3:30 p.m. · a counter rush cost West 15 minutes. Each call still takes five minutes.',
          headers: ['Team', 'Calls due at 4 remaining', 'Call time left'],
          rows: [['East', '6', '15 min'], ['West', '6', '10 min'], ['Floater', 'Either store', '20 min']],
        },
        prompt: 'Give the managers a 30-second recovery plan. Protect counter coverage, ask for exactly enough relief and explain what happens if nobody is available. East still has two more calls due at 4:30.',
        hint: 'Count the calls each person can finish before 4. Which promises remain uncovered even after you move the floater?',
        criteria: [
          'I quantified the shortfall and assigned the floater’s remaining calls by store.',
          'I named an owner, a deadline for confirming relief and a fallback for uncovered promises.',
          'I protected counter coverage and assigned the two later calls with a check on actual completion.',
        ],
        example: 'Keep West staffed at the counter. East can finish three calls and West two. Have the floater take three at East and one at West. I’ll confirm 15 minutes of trained relief for West by 3:40 to cover the last three. If we can’t cover them, West’s manager will flag the three at risk, escalate for support and record actual delays. East’s manager will reserve ten minutes after 4 and confirm both later calls by 4:30.',
        followUp: {
          prompt: 'Before the 3:30 blocks start, you learn calls now take six minutes. You have four separate blocks of 15, 10, 20 and 15 minutes, including relief. Nobody can split a call across people. How many of the 12 promises remain exposed?',
          example: 'Four. The blocks fit 2 + 1 + 3 + 2 whole calls. Pooling the 60 minutes suggests ten calls, but the leftover minutes belong to different people. Ask for four more complete slots and check actual call times before making another commitment.',
        },
      },
    ],
    takeaway: 'Ask each manager how many promises come due before the next staffing change. Count complete calls by person and check the oldest outstanding promise alongside the total queue.',
  },
];
