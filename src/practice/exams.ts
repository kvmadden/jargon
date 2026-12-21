import type { PracticeCase } from './types';

// Original practice cases. All records, rates, service targets and routing rules are fictional.
export const examCases: PracticeCase[] = [
  // https://modelcontextprotocol.io/docs/learn/server-concepts
  {
    id: 'exam-mcp',
    title: 'give an assistant the right capability',
    topic: 'AI and MCP',
    programIds: ['agentic-era-operator'],
    termIds: ['era-tool-use', 'era-approval-gate'],
    concept: 'A Model Context Protocol (MCP) server can offer resources to read, prompts to reuse and tools to call. Even a read-only calculation can be a tool.',
    example: 'A manager wants a Friday summary. The assistant reads the shift log as a resource, follows a saved prompt and calls a tool to count open items. The manager asked for a draft, so the assistant stops there.',
    evidence: {
      kind: 'table',
      caption: 'The assistant can draft a report without publishing it.',
      headers: ['Capability', 'MCP type', 'Purpose'],
      rows: [
        ['Shift log', 'Resource', 'Read notes'],
        ['Friday brief', 'Prompt', 'Structure a draft'],
        ['Count open items', 'Tool', 'Run a calculation'],
        ['Publish brief', 'Tool', 'Post to the team'],
      ],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Night staff need a handoff grouped by unresolved task and owner. The facts are already in the log. Which addition lets staff choose that format without another data feed or action?',
        hint: 'The source data and available actions stay the same. Only the instructions change.',
        choices: [
          { text: 'A resource with the latest night shift log', why: 'A second resource supplies content. The team already has the facts and needs a reusable way to organize them.' },
          { text: 'A prompt with the night shift layout', why: 'Reuse the same source and give the night team a template focused on unfinished tasks.' },
          { text: 'A tool that posts a night shift summary', why: 'Publishing changes who can see the notes. The request concerns how to summarize them.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'A manager approved the template last week. Today they want a preview. Posting needs approval of the exact draft. Which sequence completes today’s request within that rule?',
        hint: 'Identify what the earlier approval covered and what the manager requested today.',
        choices: [
          { text: 'Post a preview to the night team for review', why: 'A limited release still posts the draft. Keep it in the preview until approved.' },
          { text: 'Post after verifying the approved format', why: 'The earlier decision covered the layout. The specific report still needs approval.' },
          { text: 'Show the manager the draft and await sign-off', why: 'The assistant can complete the draft now. Ask before calling the publishing tool.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Separate the information an assistant reads, the instructions it follows and the actions it has permission to perform.',
  },
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-using-conditions
  {
    id: 'exam-copilot',
    title: 'find the branch that never runs',
    topic: 'Copilot Studio',
    programIds: ['copilot-studio-lab'],
    termIds: ['cps-human-handoff'],
    concept: 'In one Copilot Studio condition group, the first true branch wins. All Other Conditions runs only when every test is false.',
    example: 'A support team wants a supervisor to see requests open for 48 hours or more. At 60 hours the first test already matches, so the agent sends a reminder and skips the supervisor.',
    evidence: {
      kind: 'flow',
      caption: 'Current order. Move to the next test only when the previous one fails.',
      steps: ['24+ hours → reminder', '48+ hours → supervisor', 'Otherwise → standard queue'],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Which change routes every request to the intended destination, including one exactly 48 hours old?',
        hint: 'Test the narrower range before the broader range, then check the boundary.',
        choices: [
          { text: 'Check 48 or more first, then 24 or more', why: 'The first branch catches 48 and above. Only requests from 24 up to 48 reach the reminder.' },
          { text: 'Check more than 48 first, then 24 or more', why: 'Exactly 48 would still get a reminder. Include the threshold in the supervisor test.' },
          { text: 'Keep the order and change the first test to more than 24', why: 'A 60-hour request still matches the first branch. Exactly 24 also falls through.' },
        ],
        correct: 0,
      },
      {
        kind: 'choice',
        prompt: 'The new order is in place. Which test set checks both sides of both thresholds using whole hours?',
        hint: 'Pair the last hour below each cutoff with the first hour at it.',
        choices: [
          { text: '0, 12, 36, 72', why: 'This reaches all three routes but misses both exact cutoffs.' },
          { text: '23, 24, 47, 48', why: 'Expect the standard queue, two reminders and one supervisor handoff, in that order.' },
          { text: '24, 25, 48, 49', why: 'This misses the hour below each threshold. An early handoff could go undetected.' },
        ],
        correct: 1,
      },
    ],
    takeaway: 'Trace a value through the branches in order. Test each boundary before releasing the change.',
  },
  // https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc332.htm
  {
    id: 'exam-six-sigma',
    title: 'compare errors across unequal shifts',
    topic: 'Six Sigma',
    programIds: [],
    termIds: [],
    concept: 'A p-chart tracks the fraction of units that fail a check. Each unit passes or fails once. Sample size affects the control limits.',
    example: 'A team checks each shipment once. Tuesday had more failures than Monday, yet its failure rate was lower. Monday was 6 ÷ 50 = 12%. Tuesday was 9 ÷ 150 = 6%.',
    evidence: {
      kind: 'table',
      caption: 'Two shifts from a longer monitoring period',
      headers: ['Shift', 'Checked', 'Failed', 'Rate'],
      rows: [['Monday', '50', '6', '12%'], ['Tuesday', '150', '9', '6%']],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'What percentage of all shipments checked across both shifts failed?',
        hint: 'Add the failures and divide by the total checked. Give each shipment equal weight.',
        unit: '%',
        answer: 7.5,
        why: '15 failures ÷ 200 shipments = 7.5%. Averaging 12% and 6% would give the smaller shift too much weight.',
      },
      {
        kind: 'choice',
        prompt: 'Each shipment gets a single pass or fail even if several problems occur. Daily volume varies. Which chart and limit calculation fit the daily failure fraction?',
        hint: 'The unit is a shipment. Its result is binary and the daily denominator changes.',
        choices: [
          { text: 'A p-chart with limits based on mean volume', why: 'A day with 50 checks has more sampling variation than one with 150. A single average volume hides that difference.' },
          { text: 'A u-chart with each day’s shipment count', why: 'A u-chart tracks defects per unit. A shipment with three defects would contribute three to that count. This audit records one failure.' },
          { text: 'A p-chart with each day’s shipment count', why: 'Plot the failure fraction and use each day’s sample size in the limits. Smaller samples usually have wider limits.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Compare rates when volumes differ. Use a stable baseline and enough observations before judging a change.',
  },
  // https://hl7.org/fhir/R4/medicationrequest.html
  // https://hl7.org/fhir/R4/medicationdispense.html
  {
    id: 'exam-fhir',
    title: 'trace an order through a pharmacy feed',
    topic: 'FHIR and project delivery',
    programIds: ['pmp-exam'],
    termIds: [],
    concept: 'In FHIR R4, MedicationRequest describes the order. MedicationDispense records a supply event and can link back to the order. Define the event you want to count before testing an integration.',
    example: 'The pilot counts each order with at least one linked completed dispense once. A has two completed records, so A contributes one order. B is still in progress. C has no linked record in this feed.',
    evidence: {
      kind: 'table',
      caption: 'Five orders in a synthetic acceptance test',
      headers: ['Order', 'Linked dispense records'],
      rows: [
        ['A', 'Completed twice'],
        ['B', 'In progress'],
        ['C', 'None received'],
        ['D', 'Completed once'],
        ['E', 'Cancelled'],
      ],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'What percentage of these five orders have at least one linked completed dispense?',
        hint: 'Count unique order IDs after filtering by dispense status.',
        unit: '%',
        answer: 40,
        why: 'A and D qualify, giving 2 ÷ 5 = 40%. Counting completed records would count A twice.',
      },
      {
        kind: 'choice',
        prompt: 'The launch dashboard labels every order without a completed dispense “abandoned.” What should the project lead request before sign-off?',
        hint: 'The feed can show what it received. What other explanations fit a missing record?',
        choices: [
          { text: 'Audit status, order links and reporting dates', why: 'Test each state against the source. Incomplete data and pending work can look like abandonment.' },
          { text: 'Mark every order with a request as filled', why: 'An order records intent. Look for evidence that the supply event occurred.' },
          { text: 'Count a second dispense as proof of a second order', why: 'One order can have multiple dispenses. Match each event to its authorizing order.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Make the acceptance test explicit about the unit counted, the qualifying status and what missing data means.',
  },
  // https://csrc.nist.gov/glossary/term/recovery_point_objective
  // https://csrc.nist.gov/glossary/term/recovery_time_objective
  {
    id: 'exam-health-it',
    title: 'check both recovery targets',
    topic: 'Health IT',
    programIds: [],
    termIds: [],
    concept: 'A recovery time objective (RTO) limits how long a service can be down. A recovery point objective (RPO) sets how recent the restored data must be.',
    example: 'A practice scheduling system stops at 10:00. Service returns at 10:35 with data through 09:50. The team met its 45-minute outage target. Its data gap was 10 minutes, twice the allowed five.',
    evidence: {
      kind: 'bars',
      caption: 'First drill, in minutes. A shorter interval is better.',
      max: 45,
      unit: 'min',
      values: [['Outage limit', 45], ['Outage', 35], ['Data gap limit', 5], ['Data gap', 10]],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'In a second drill the system stops at 14:20. It returns at 15:10 with records through 14:17. How many minutes of changes could be missing from before the outage?',
        hint: 'Compare the latest restored record with the moment the service stopped.',
        unit: 'minutes',
        answer: 3,
        why: '14:20 minus 14:17 is three minutes. The 50 minutes from 14:20 to 15:10 measure downtime.',
      },
      {
        kind: 'choice',
        prompt: 'The second drill had a 50-minute outage and a three-minute data gap. With the original targets, what needs attention?',
        hint: 'Compare outage duration with 45 minutes and the data gap with five minutes.',
        choices: [
          { text: 'Both targets passed because the data gap stayed below five minutes', why: 'The data passed its own target. The team still needs to address the longer outage.' },
          { text: 'RTO missed by five minutes. Review the slowest restoration step.', why: 'Downtime exceeded 45 minutes. The three-minute gap met the RPO, so verify the time fix in the next drill.' },
          { text: 'RPO missed by five minutes. Take more snapshots.', why: 'More snapshots target data loss. Compare the three-minute gap with the five-minute limit.' },
        ],
        correct: 1,
      },
    ],
    takeaway: 'Report service restoration and data recovery separately. A team can pass either target while missing the other.',
  },
  // https://www.fda.gov/regulatory-information/search-fda-guidance-documents/statistical-guidance-reporting-results-studies-evaluating-diagnostic-tests-guidance-industry-and-fda
  {
    id: 'exam-biostats',
    title: 'read a flagging tool’s results',
    topic: 'CPHQ and biostatistics',
    programIds: ['payer-pbm'],
    termIds: [],
    concept: 'Sensitivity starts with all confirmed gaps and asks how many the tool found. Positive predictive value starts with all flags and asks how many were correct.',
    example: 'A reviewer independently checked all 200 records. Of 40 confirmed refill gaps, the tool caught 32 and missed eight. Sensitivity was 32 ÷ 40 = 80%.',
    evidence: {
      kind: 'table',
      caption: 'Independent review of 200 records',
      headers: ['Tool result', 'Gap confirmed', 'No gap'],
      rows: [['Flagged', '32', '18'], ['No flag', '8', '142'], ['Total', '40', '160']],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'Of the records the tool flagged, what percentage actually had a gap?',
        hint: 'Use the flagged row. Include every record in that row in the denominator.',
        unit: '%',
        answer: 64,
        why: 'The tool raised 50 flags. Of those, 32 were correct. Positive predictive value is 32 ÷ 50 = 64%.',
      },
      {
        kind: 'choice',
        prompt: 'A new version catches 36 of the same 40 gaps and raises 72 flags. What changes for the review team?',
        hint: 'Calculate 36 ÷ 40 and 36 ÷ 72. Compare those results with 80% and 64%.',
        choices: [
          { text: 'Sensitivity rises to 90% and predictive value rises to 72%', why: 'Dividing 36 new true positives by the original 50 flags mixes versions. The new team reviews 72 flags to find 36 real gaps.' },
          { text: 'Sensitivity falls to 50% and predictive value rises to 90%', why: 'Those denominators are reversed. Sensitivity starts with all confirmed gaps.' },
          { text: 'Sensitivity rises to 90% and predictive value falls to 50%', why: 'The team catches four more gaps at the cost of reviewing 22 extra flags. Decide if that trade is worthwhile.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Ask how many cases the tool misses and how many reviews it creates. Those are different costs.',
  },
  // https://www.fda.gov/science-research/science-and-research-special-topics/real-world-evidence
  // https://www.fda.gov/media/179795/download#page=29
  {
    id: 'exam-real-world-evidence',
    title: 'test an apparent refill advantage',
    topic: 'Biopharma and real-world evidence',
    programIds: ['pharma-channel'],
    termIds: [],
    concept: 'Routine claims are real-world data. Comparing groups requires checking who entered each group. A baseline difference can distort the overall result.',
    example: 'Two programs track late refills over the same period. A has 14 late refills among 100 members. B has 26 among 100. Before crediting A, compare the programs within each starting risk group.',
    evidence: {
      kind: 'table',
      caption: 'Late refills out of members in each group',
      headers: ['Starting risk', 'Program A', 'Program B'],
      rows: [['Lower', '8 of 80', '2 of 20'], ['Higher', '6 of 20', '24 of 80'], ['All members', '14 of 100', '26 of 100']],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'For program A, what overall late-refill percentage would you expect if 50 members started at lower risk and 50 at higher risk, keeping its group rates unchanged?',
        hint: 'Apply 8 ÷ 80 to the first 50 members and 6 ÷ 20 to the other 50.',
        unit: '%',
        answer: 20,
        why: 'At 10% and 30%, the groups contribute five and 15 late refills. Together that gives 20 out of 100.',
      },
      {
        kind: 'choice',
        prompt: 'Which finding belongs in a comparison of late refills for the same mix of lower-risk and higher-risk members?',
        hint: 'Imagine giving both programs the same mix of members. Then consider what the data can establish.',
        choices: [
          { text: 'The adjusted gap is zero. The raw gap reflects the risk mix.', why: 'B has 2 of 20 late refills at lower risk and 24 of 80 at higher risk. Both programs have rates of 10% and 30%, so any common mix gives them equal rates. This comparison cannot prove that switching programs would help a particular member.' },
          { text: 'A keeps a 12-point lead. Its total rate was 14% versus 26%.', why: 'The 12 points compare different groups. Four in five members of B started at higher risk, compared with one in five for A.' },
          { text: 'A keeps a six-point lead. Its 14% beats B’s adjusted 20%.', why: 'This adjusts B alone. With equal shares of each risk group, A also has a late-refill rate of 20%.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Show the raw result, a comparison using a common population and the uncertainty that remains.',
  },
];
