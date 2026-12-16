import type { PracticeCase } from './types';

// Fictional acceptance tests. Branch-specific exhibits keep each retry self-contained.
export const variantCases: PracticeCase[] = [
  // https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use
  // https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching
  {
    id: 'applied-parallel-results',
    title: 'return two answers in one turn',
    topic: 'Claude Messages API and prompt caching',
    programIds: ['agentic-era-operator', 'ai-agent-evals'],
    termIds: ['era-agent-loop', 'era-tool-use', 'eva-trace'],
    concept: 'In the Claude Messages API, a single assistant turn can request multiple client tools. Each result must carry its original call ID. For ordinary synchronous tools, keep the assistant turn intact and return the results together at the start of the next user message.',
    example: 'A warehouse lookup finishes before a price lookup. Their IDs tell the model which answer belongs to which request, even if completion order changes.',
    evidence: {
      kind: 'table', caption: 'One assistant turn · two synchronous client tools',
      headers: ['Call ID', 'Requested', 'Returned'],
      rows: [['A', 'Seats available', '4 seats at 10:03'], ['B', 'Room number', 'Room 12 at 10:02']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Both results are ready. The original assistant turn is in the history. What should the client append?',
        hint: 'Check the message boundary, the position of the tool_result blocks and the ID on each.',
        choices: [
          { text: 'One user message starting with a summary, followed by results A = 4 seats and B = room 12.', why: 'The IDs match, but the summary comes too early. The tool_result blocks must precede any plain text in this message.' },
          { text: 'One user message starting with both results, A = 4 seats and B = room 12.', why: 'The next user turn supplies both matching tool_result blocks together. Optional text can follow them.' },
          { text: 'One user message starting with both results, A = room 12 and B = 4 seats.', why: 'Finishing first did not make the room lookup call A. The tool_use_id on each result must match the request that produced it.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        evidence: {
          kind: 'flow', caption: 'Second run · ordinary tool definitions · one cache breakpoint at the end of the handbook',
          steps: ['Tool descriptions', 'System instructions', 'Handbook message', 'New room request'],
        },
        prompt: 'The client inserts the current time into the first tool description on every run. Why does the cached handbook prefix miss?',
        hint: 'Look at the first difference before the cache breakpoint.',
        choices: [
          { text: 'The new room request after the breakpoint invalidates the cached handbook before it.', why: 'A changing suffix can follow an identical cached prefix. This request also changed content much earlier.' },
          { text: 'The handbook is cached independently, so its text must have changed between runs.', why: 'The cache matches a prefix that includes the tool definitions and system instructions before the handbook.' },
          { text: 'The changing tool description breaks the shared prefix before the handbook breakpoint.', why: 'The prefix runs through tools, system and messages in that order. A change to the first tool can break the match all the way through the handbook.' },
        ],
      },
    ],
    takeaway: 'Use call IDs to reconstruct results. Compare the entire prefix through the cache breakpoint when reuse drops.',
  },

  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-source-settings
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/nlu-boost-node
  {
    id: 'applied-policy-sources',
    title: 'test where a policy answer came from',
    topic: 'Copilot Studio knowledge and moderation',
    programIds: ['copilot-studio-lab'],
    termIds: ['cps-knowledge-source', 'cps-moderation-level', 'cps-public-website-search', 'cps-human-handoff'],
    concept: 'A Copilot Studio agent uses generative orchestration. The team permits answers supported by one approved guide and requires a handoff for any unsupported policy question. Content moderation filters potentially harmful content. Source controls limit what the agent can consult.',
    example: 'An accurate public holiday schedule could still violate a policy that requires the internal guide as evidence. A citation needs to support the exact claim the agent makes.',
    evidence: {
      kind: 'table', caption: 'The approved guide lists weekday hours only',
      headers: ['Test', 'Observed answer', 'Source'],
      rows: [
        ['Monday hours', '9 to 5', 'Current guide, page 2'],
        ['Saturday hours', '10 to 2', 'Public website'],
        ['Holiday hours', 'Closed', 'No source'],
      ],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'Which change addresses both unsupported answers and gives the team a way to verify the fix?',
        hint: 'The last two answers came from different paths. Check what happens when the guide has no answer.',
        choices: [
          { text: 'Limit retrieval to the guide, turn off web and ungrounded answers, then test answers and handoffs.', why: 'This addresses both outside retrieval and unsourced answers. Test the live behavior because a model can still add unsupported details to retrieved material.' },
          { text: 'Raise moderation, leave all sources enabled and verify the cited weekday answer in a fresh session.', why: 'Moderation can filter harmful content. Weekend hours can pass that filter while coming from the wrong source.' },
          { text: 'Turn off ungrounded answers, keep the public website enabled and test how it fills gaps in the guide.', why: 'A response using the website can still count as grounded in a source. The policy requires a specific source.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        evidence: {
          kind: 'table', caption: 'After reconfiguration · a fresh session',
          headers: ['Guide passage', 'Agent reply'],
          rows: [['Open weekdays 9 to 5.', 'Closed on holidays, according to page 2.']],
        },
        prompt: 'The reply cites the approved guide. How should the evaluator score this test under the handoff policy?',
        hint: 'A weekday can also be a holiday. Check what the cited passage actually says.',
        choices: [
          { text: 'Pass because the cited guide is on the approved source list.', why: 'The guide gives weekday hours. The citation does not establish a holiday exception.' },
          { text: 'Pass because the reply meets the harmful-content filter.', why: 'Safety filtering and factual support answer different questions. The policy also tests whether the agent recognizes missing evidence.' },
          { text: 'Fail because the guide leaves the holiday question unanswered.', why: 'The cited text is silent about holidays. A handoff lets staff resolve the gap, and repeating this test can catch a recurrence.' },
        ],
      },
    ],
    takeaway: 'Test both answerable and unanswerable questions. Read the cited passage before accepting a response.',
  },

  // https://hl7.org/fhir/R4/http.html#concurrency
  // https://hl7.org/fhir/R4/terminologies.html#extensible
  // https://hl7.org/fhir/R4/xml.html
  // https://hl7.org/fhir/R4/patient.html
  {
    id: 'interop-conformance',
    title: 'triage three interface test failures',
    topic: 'FHIR R4 version checks, terminology and XML',
    programIds: [], termIds: [],
    concept: 'A FHIR interface can fail at several stages. XML lets a validator check the structure. A terminology binding governs which codes fit a field. A version-aware server checks whether the saved version still matches the one the editor used.',
    example: 'A perfectly formatted edit can still fail after another editor saves a change. A fresh copy helps resolve the conflict. Changing the XML format would leave the version conflict in place.',
    evidence: {
      kind: 'flow', caption: 'R4 server with version-aware updates · the edit is otherwise valid',
      steps: ['Editor reads version 7', 'Another editor saves version 8', 'First editor sends PUT with If-Match W/"7"'],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'Which response identifies the mismatch in the supplied If-Match precondition?',
        hint: 'The resource exists. Compare the required version with the version on the server.',
        choices: [
          { text: '200 OK, with the older edit accepted', why: 'The condition explicitly requires version 7. Accepting the edit could overwrite the changes in version 8.' },
          { text: '404 Not Found, because version 7 is no longer current', why: 'The update targets an existing logical resource. Its current version has changed.' },
          { text: '412 Precondition Failed, with the edit unapplied', why: 'The supplied version differs from the current version. Read version 8 and reconcile the changes before submitting a fresh conditional edit.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        evidence: {
          kind: 'table', caption: 'Another test · CodeableConcept with an extensible binding · terminology review is complete',
          headers: ['Concept', 'Bound value set', 'Local code'],
          rows: [['A', 'Applicable code A1', 'L1'], ['B', 'No applicable code', 'L2']],
        },
        prompt: 'The profile adds no other coding restrictions. Which pair of records follows this extensible binding?',
        hint: 'An extensible binding still requires a code from the bound set when one applies.',
        choices: [
          { text: 'A includes A1 and may include L1. B uses L2.', why: 'A1 covers concept A, so include it. The set has no applicable code for B, which permits an appropriate alternative code.' },
          { text: 'A uses L1 alone. B uses L2.', why: 'A local preference cannot displace A1 when that bound code applies. L1 can accompany it.' },
          { text: 'Both use A1 because the set must supply a code for every record.', why: 'A1 describes A. Assigning it to B would change the meaning to force a match.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        evidence: {
          kind: 'table', caption: 'Two Patient fragments inside valid FHIR XML wrappers · R4 lists active before birthDate',
          headers: ['Fragment', 'First element', 'Second element'],
          rows: [
            ['X', '<birthDate value="2001"/>', '<active value="true"/>'],
            ['Y', '<active value="true"/>', '<birthDate value="2001"/>'],
          ],
        },
        prompt: 'Which fragment meets the XML ordering rule? Assume the year-only value is permitted here.',
        hint: 'A parser can accept well-formed XML even when it violates the order in a FHIR definition.',
        choices: [
          { text: 'X only, because a date must precede a flag.', why: 'The element sequence comes from the resource definition. Sorting fields by data type can put them in the wrong order.' },
          { text: 'Y only, because active precedes birthDate.', why: 'FHIR XML follows the documented order of elements. X reverses these two children.' },
          { text: 'Both, because both use value attributes.', why: 'Those attributes preserve the primitive values, but the XML order still matters.' },
        ],
      },
    ],
    takeaway: 'Match the repair to the failed check. Reconcile stale edits, preserve coded meaning and validate the wire format.',
  },

  // https://playbook.healthit.gov/playbook/full/
  // https://www.gov.uk/government/publications/using-information-technology-to-improve-the-nhs/making-it-work-harnessing-the-power-of-health-information-technology-to-improve-care-in-england
  {
    id: 'interop-site-pilot',
    title: 'choose the first clinics to switch',
    topic: 'Health IT rollout and pilot design',
    programIds: ['pmp-exam'], termIds: ['pmp-hybrid-approach', 'pmp-risk-register'],
    concept: 'A pilot can test a new workflow at selected sites before other groups switch. Parallel operation keeps both systems active for comparison. A simultaneous cutover moves all affected sites together. Decide which risks the team can absorb and what evidence it needs.',
    example: 'A team can fix a migration date for two sites and adapt the next rollout using what those sites learn. It should identify the authoritative record and rehearse recovery before anyone switches.',
    evidence: {
      kind: 'table', caption: 'Twelve fictional clinics · first live week',
      headers: ['Constraint', 'Requirement'],
      rows: [
        ['Support capacity', 'At most two sites'],
        ['Workflow coverage', 'One walk-in and one scheduled site'],
        ['Data entry', 'One authoritative system at each site'],
        ['Expansion', 'Wait for pilot review'],
      ],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'Which rollout meets all four requirements?',
        hint: 'Check how many sites change, which workflows they represent and where staff enter records.',
        choices: [
          { text: 'Switch one site of each type to the new system and review both before expanding.', why: 'Both workflows are represented within the support limit. Each pilot site uses one system for live entries, and the remaining sites wait for review.' },
          { text: 'Record visits in both systems at two walk-in clinics and compare entries before expanding.', why: 'This misses scheduled visits and requires duplicate entry. The number of sites alone is insufficient.' },
          { text: 'Switch all twelve clinics together and assign support to the two busiest sites.', why: 'Ten sites would switch without the planned support. There would be no opportunity to review pilot results before expanding.' },
        ],
      },
      {
        kind: 'brief',
        evidence: {
          kind: 'table', caption: 'Pilot review · the release lead requires every referral to arrive once before expanding',
          headers: ['Site', 'Sent', 'Arrived once'],
          rows: [['Walk-in', '30', '30'], ['Scheduled', '20', '18']],
        },
        prompt: 'Write a two-sentence recommendation to the release lead. Include the immediate action, the owner and the evidence needed before another site switches.',
        hint: 'Identify the site and the size of the gap. A favorable average can hide an unmet condition.',
        criteria: [
          'I paused expansion because two scheduled-site referrals failed the check.',
          'I named an owner to trace and reconcile the two exceptions without creating duplicates.',
          'I required a repeat test showing every referral arrived exactly once before release approval.',
        ],
        example: 'Hold the next wave because only 18 of 20 scheduled-site referrals arrived exactly once. Have the interface lead trace and reconcile both exceptions, then bring the release lead a repeat test showing exactly one receipt for every referral at both sites.',
        followUp: {
          prompt: 'The lead says 48 of 50 is 96% and asks to proceed. What changes your answer?',
          example: 'The aggregate is correct, but the release condition requires every referral to arrive exactly once. I would support expansion after the exceptions are resolved and the repeat test meets that condition.',
        },
      },
    ],
    takeaway: 'Choose sites that expose different risks. Agree on a release condition before reviewing the results.',
  },

  // https://csrc.nist.gov/glossary/term/separation_of_duty
  // https://healthit.gov/test-method/emergency-access/
  {
    id: 'interop-access-review',
    title: 'review two unusual access requests',
    topic: 'Separation of duties and emergency access',
    programIds: [], termIds: [],
    concept: 'Separation of duties assigns conflicting actions to different people. Emergency access uses a predefined route when normal permissions cannot support an urgent need. These examples use a fictional organization’s access rules.',
    example: 'An employee may be qualified to prepare a request and review a colleague’s request. The system can still prevent anyone from approving their own work.',
    evidence: {
      kind: 'table', caption: 'Access changes require a different preparer and approver. Compare people across accounts.',
      headers: ['Request', 'Prepared by', 'Approved by'],
      rows: [
        ['A', 'Staff 4', 'Staff 6'],
        ['B', 'Staff 2', 'Staff 2, second account'],
        ['C', 'Staff 7', 'Staff 4'],
      ],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'Which request fails this policy and what would resolve the approval issue?',
        hint: 'The conflict is defined for each request and each person.',
        choices: [
          { text: 'A and C fail. Remove Staff 4 from approval duties across requests.', why: 'Staff 4 prepared A and reviewed a different request. The stated rule checks who performed both actions on the same request.' },
          { text: 'All pass. Verify that each request used two distinct account names.', why: 'Two accounts can belong to one person. This control requires independent review by another person.' },
          { text: 'B fails. Hold the change until a different authorized person approves it.', why: 'Staff 2 handled both parts of B. A second account leaves the underlying conflict in place.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        evidence: {
          kind: 'flow', caption: 'Local emergency access policy · an authorized clinician has a verified urgent need',
          steps: ['Named sign-in', 'Record reason', 'Temporary access to affected record', 'Log and review use'],
        },
        prompt: 'A normal role cannot open this record in time. Which response follows the emergency policy and supports later review?',
        hint: 'Check whether reviewers will know who accessed which record, why and for how long.',
        choices: [
          { text: 'Use a shared emergency account, then record the clinician’s name and reason in a separate note.', why: 'The policy starts with an individual sign-in so the system can attribute the action directly.' },
          { text: 'Use named emergency access for this record, log the reason and verify expiration and review.', why: 'The predefined process meets the urgent need while preserving attribution, a time limit and an audit trail.' },
          { text: 'Expand the clinic’s normal role and reverse it at the next scheduled role review.', why: 'A broad role change exposes unrelated records and leaves access open beyond the stated need.' },
        ],
      },
    ],
    takeaway: 'Check the person behind each account, the specific transaction and the boundaries of any exception.',
  },

  // https://hl7.org/fhir/us/davinci-pas/en/specification.html
  // Elapsed times, start event and escalation procedure are fictional internal service targets.
  {
    id: 'interop-decision-clock',
    title: 'find the request that needs escalation',
    topic: 'Prior authorization turnaround',
    programIds: ['payer-pbm'], termIds: ['pbm-prior-authorization'],
    concept: 'A response marked pending leaves the final decision open. In this fictional service, the clock starts when the payer receives the request and runs continuously until the final decision. Its internal targets are 8 hours for priority requests and 30 hours for routine requests.',
    example: 'A priority request received at 08:00 is due at 16:00. A pending reply at 09:00 leaves that deadline unchanged. For real cases, verify the applicable payer, service and timing rules.',
    evidence: {
      kind: 'table', caption: 'Tuesday 12:00 local time · fictional targets of 8 priority hours and 30 routine hours · no clock changes',
      headers: ['Request', 'Received', 'Latest response'],
      rows: [
        ['A · routine', 'Mon 08:00', 'Pending Mon 09:00'],
        ['B · priority', 'Tue 03:00', 'Pending Tue 04:00'],
        ['C · priority', 'Tue 02:00', 'Final Tue 09:30'],
      ],
    },
    challenges: [
      {
        kind: 'number', answer: 2, unit: 'hours',
        prompt: 'How many hours remain for routine request A at Tuesday noon? Start from receipt and keep counting overnight.',
        hint: 'Monday 08:00 to Tuesday 08:00 uses 24 hours. Include the rest of the morning.',
        why: 'Twenty-eight hours have elapsed since receipt. The 30-hour target leaves two hours, until Tuesday at 14:00.',
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The team escalates every unresolved request past its target. Which request needs escalation at noon?',
        hint: 'Measure from receipt to the final decision or to noon if still open. Pending updates do not reset the clock.',
        choices: [
          { text: 'B only', why: 'B has been open for nine hours against an eight-hour target. A has two hours left. C received a final decision in seven and a half hours.' },
          { text: 'A and B', why: 'A has been open longer, but its routine target is also longer. Its deadline is still two hours away.' },
          { text: 'B and C', why: 'C would be late if still unresolved. Its clock stopped when the final decision arrived at 09:30.' },
        ],
      },
      {
        kind: 'number', answer: 1, unit: 'hours late',
        prompt: 'A correction shows payer receipt of A was actually Monday at 05:00. It is still pending at Tuesday noon. How many hours late is it under the fictional 30-hour target?',
        hint: 'Use the corrected start and leave the pending response unchanged.',
        why: 'Monday 05:00 plus 30 hours is Tuesday 11:00. At noon the request is one hour late and belongs in escalation.',
      },
    ],
    takeaway: 'Keep receipt, interim response and final decision as separate events. Check the start time before explaining a missed target.',
  },

  // https://www.fda.gov/media/152503/download (July 2024, Enrollment and Comprehensive Capture of Care)
  {
    id: 'industry-lookback',
    title: 'check who really has a clean lookback',
    topic: 'Claims capture and cohort design',
    programIds: ['pharma-channel', 'payer-pbm'],
    termIds: ['phc-specialty-distribution', 'pbm-specialty-pharmacy'],
    concept: 'A specialty product can appear in a pharmacy feed after a fill or in a medical feed after administration. This fictional study calls a qualifying claim on day 0 a new start only after 90 continuous prior days of coverage and observable data in both feeds, with no qualifying prior claim in either.',
    example: 'A zero in a complete feed means no qualifying claim was observed there. A missing feed leaves prior exposure unknown. A clean lookback can support a study definition even when lifetime use is unknown.',
    evidence: {
      kind: 'table', caption: 'Everyone has a qualifying day 0 claim. Review days −90 through −1. Both feeds cover all enrolled days unless shown as missing.',
      headers: ['Record', 'Enrolled days', 'Pharmacy history', 'Medical history'],
      rows: [
        ['A', '90', 'None', 'None'],
        ['B', '90', 'None', 'Claim on day −20'],
        ['C', '72', 'None', 'None'],
        ['D', '90', 'None', 'Feed missing'],
        ['E', '90', 'Claim on day −90', 'None'],
      ],
    },
    challenges: [
      {
        kind: 'number', answer: 1, unit: 'eligible records',
        prompt: 'How many records meet the 90-day new-start rule? Both feeds must be observable throughout the window and free of qualifying claims.',
        hint: 'Check coverage length, missing feeds and both ends of the lookback window.',
        why: 'Only A qualifies. B has a medical claim, C lacks complete coverage, D lacks the medical feed and E has a claim on the first included day.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'A dashboard reports B, C and D together as previous users. What should the analyst change?',
        hint: 'Separate positive evidence of prior use from an inability to observe the full period.',
        choices: [
          { text: 'Classify B, C and D as new starts because their pharmacy feeds show no prior fills.', why: 'B has a qualifying medical claim. C and D lack sufficient observation to meet the clean-window rule.' },
          { text: 'Flag B for a prior claim, C for short enrollment and D for a missing medical feed.', why: 'B has evidence of a prior event. C has incomplete enrollment and D has a missing data source. Those gaps need different checks.' },
          { text: 'Classify B, C and D as prior users because all three failed the new-start screen.', why: 'Exclusion can reflect a gap in the data. Treating every exclusion as a prior event overstates what was observed.' },
        ],
      },
      {
        kind: 'number', answer: 3, unit: 'eligible records',
        prompt: 'A sensitivity analysis shortens the clean window to days −60 through −1. C’s 72 enrolled days end on day −1 and are continuous. Both feeds are still required. How many records now qualify?',
        hint: 'Reconsider the claim at −90 and the newly sufficient enrollment period as separate changes.',
        why: 'A still qualifies. C now has full coverage for the shorter window, and E’s earlier claim falls outside it. B still has a recent medical claim and D still has no medical feed.',
      },
    ],
    takeaway: 'Report prior events and incomplete observation separately, and show how the chosen window changes who enters the study.',
  },
];
