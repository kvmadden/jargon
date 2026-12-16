import type { PracticeCase } from './types';

export const technologyCases: PracticeCase[] = [
  // https://modelcontextprotocol.io/specification/2025-11-25/architecture
  // https://modelcontextprotocol.io/specification/2025-11-25/basic/transports
  // https://modelcontextprotocol.io/specification/2025-11-25/client/roots
  // https://modelcontextprotocol.io/specification/2025-11-25/client/sampling
  {
    id: 'tech-mcp-connections',
    title: 'trace a request across two servers',
    topic: 'mcp architecture',
    programIds: ['agentic-era-operator'],
    termIds: ['era-orchestration', 'era-autonomy-boundary'],
    concept: 'A Model Context Protocol (MCP) host creates a client for each server connection. A transport carries messages. Roots tell a server which folders are in scope. Sampling lets a server ask the client for a model response.',
    example: 'An editor starts a local indexer over standard input and output (stdio). It connects to a hosted catalog over Streamable HTTP. The editor advertises sampling only to the indexer.',
    evidence: {
      kind: 'table',
      caption: 'Capabilities negotiated by the editor',
      headers: ['Client', 'Server', 'Roots', 'Sampling'],
      rows: [['A', 'Indexer', '/guide', 'Yes'], ['B', 'Catalog', 'None', 'No']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'The catalog needs a generated summary. What does its current connection support?',
        hint: 'Check the capabilities of the client connected to the catalog.',
        choices: [
          { text: 'Request sampling through client A.', why: 'Client A serves a different connection. Its capabilities belong to that session.' },
          { text: 'Return the entries and let the host arrange the summary.', why: 'Client B has no sampling capability. The host can use the returned entries in a separate model call.' },
          { text: 'Send a sampling request over HTTP because it supports remote calls.', why: 'HTTP carries messages. The client must also advertise sampling.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'The indexer needs access confined to /guide. What should the editor team do?',
        hint: 'Which part of the setup controls what the process can actually read?',
        choices: [
          { text: 'Advertise /guide as a root and restrict filesystem access to that folder.', why: 'Roots communicate scope. Filesystem permissions or a sandbox enforce the boundary.' },
          { text: 'Use stdio and rely on its local connection to limit file access.', why: 'A local process can still read files allowed by its operating system permissions.' },
          { text: 'Disable sampling for the indexer.', why: 'Sampling controls model requests. File access is a separate permission.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Trace the connection first. Then check what the client offers and what the environment permits.',
  },
  // https://code.claude.com/docs/en/memory
  // https://code.claude.com/docs/en/hooks-guide
  // https://code.claude.com/docs/en/sub-agents
  {
    id: 'tech-review-scope',
    title: 'give a reviewer the right tools',
    topic: 'claude code',
    programIds: ['agentic-era-operator'],
    termIds: ['era-delegation-brief', 'era-guardrail', 'era-autonomy-boundary'],
    concept: 'Project instructions in CLAUDE.md explain conventions. A hook runs a configured action at a specific event. A subagent handles a defined assignment in its own context with a selected set of tools.',
    example: 'A documentation team records its preferred tone in CLAUDE.md. A hook checks links after edits. A reviewer reads changed pages and reports inconsistent wording.',
    evidence: {
      kind: 'table',
      caption: 'Review agreement',
      headers: ['Task', 'Requirement'],
      rows: [['Style', 'Use everyday language'], ['Link check', 'Run after each edit'], ['Reviewer', 'Report findings only']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'The link check is sometimes forgotten. Which change makes it run after each successful edit in this workflow?',
        hint: 'Look for an event that can trigger a command.',
        choices: [
          { text: 'Document broken links and fixes in CLAUDE.md.', why: 'An example teaches the convention. It leaves execution up to the model.' },
          { text: 'Ask the reviewer to check links at the end.', why: 'A final review misses the requested timing.' },
          { text: 'Set and test a link check in a post-edit hook.', why: 'The hook ties execution to each matching event. The test verifies that the right events trigger it.' },
        ],
        correct: 2,
      },
      {
        kind: 'choice',
        prompt: 'Which assignment gives the reviewer just enough access?',
        hint: 'Match the available actions to the requested output.',
        choices: [
          { text: 'Allow read and search tools for a report with quoted examples.', why: 'The reviewer can gather evidence and recommend changes without editing files.' },
          { text: 'Allow edits so the reviewer can prepare revisions directly in the files.', why: 'Direct revisions fall outside the reporting assignment.' },
          { text: 'Allow unrestricted shell commands and describe the task as read-only.', why: 'The shell could still modify files. A narrower tool set can complete the review.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Write down conventions, automate repeatable checks and limit each reviewer to the tools the assignment needs.',
  },
  // https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls
  // https://platform.claude.com/docs/en/build-with-claude/prompt-caching
  {
    id: 'tech-tool-loop',
    title: 'reuse the handbook and refresh the result',
    topic: 'tool calls and prompt caching',
    programIds: ['agentic-era-operator'],
    termIds: ['era-agent-loop', 'era-context-window', 'era-stopping-condition'],
    concept: 'In a client tool loop, the model requests an action. The application checks the request, runs the tool and returns its result with the matching call ID. Prompt caching can reuse processing for an identical opening sequence of prompt content.',
    example: 'A support agent uses the same long handbook for every ticket. It needs a fresh inventory lookup for each answer. After two lookups the app must stop and refer any unresolved question to staff.',
    evidence: {
      kind: 'flow',
      caption: 'The first lookup has returned to the app',
      steps: ['Model requests lookup A', 'App validates item', 'Tool reports 4 available', 'App must respond'],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'What should the app do next?',
        hint: 'The model still needs the result of the request it made.',
        choices: [
          { text: 'Start a new conversation with the number 4.', why: 'A fresh conversation loses the question and the link to lookup A.' },
          { text: 'Return “4 available” with the original call ID A.', why: 'The matching ID connects the observation to its request. The model can now answer or request a permitted follow-up.' },
          { text: 'Run the lookup again before returning either result.', why: 'The first result is usable. Repeating the call spends the remaining lookup allowance.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'With prompt caching enabled, which layout gives the long handbook the best chance of reuse across tickets?',
        hint: 'A change early in a prompt breaks the shared prefix at that point.',
        choices: [
          { text: 'Ticket number, current time, handbook, question.', why: 'The new ticket number breaks the match before the handbook.' },
          { text: 'Handbook with the current stock count inserted at the top, then question.', why: 'Each stock change can break the match near the beginning.' },
          { text: 'Stable instructions and handbook first, then ticket details and fresh results.', why: 'The long shared prefix stays identical. Each ticket still receives current information.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Keep reusable context stable, match results to requests and set a clear stopping condition.',
  },
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-variables-bot
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio
  // https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/generative-answers/agent-response-filtered-by-responsible-ai
  {
    id: 'tech-session-scope',
    title: 'remember a location across topics',
    topic: 'copilot studio variables',
    programIds: ['copilot-studio-lab'],
    termIds: ['cps-knowledge-source', 'cps-moderation-level'],
    concept: 'A topic variable stays local unless passed along. A global variable is available across topics in the same session. Knowledge sources supply facts for answers. Moderation filters potentially harmful content.',
    example: 'A visitor picks a branch once and asks about several services. The booking topic also collects a seat count. A branch guide supplies opening hours.',
    evidence: {
      kind: 'table',
      caption: 'Where each value is needed',
      headers: ['Value', 'Booking', 'Directions', 'Hours'],
      rows: [['Branch', 'Yes', 'Yes', 'Yes'], ['Seats', 'Yes', 'No', 'No']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Which setup shares the branch automatically while keeping the seat count local?',
        hint: 'Use the narrowest scope each value needs.',
        choices: [
          { text: 'Global branch and topic-level seats.', why: 'Every topic can use the branch during this session. Only booking needs the seat count.' },
          { text: 'Topic-level branch and global seats.', why: 'The branch would need explicit passing, and unrelated topics could read the seat count.' },
          { text: 'Both values global.', why: 'This shares the branch but also exposes seats to every topic in the session.' },
        ],
        correct: 0,
      },
      {
        kind: 'choice',
        prompt: 'The agent cites last year’s guide and gives outdated hours. What should you check first?',
        hint: 'The citation identifies which information the agent used.',
        choices: [
          { text: 'Increase the moderation level.', why: 'Moderation filters content for safety. It cannot supply this year’s hours.' },
          { text: 'Update the linked guide and retest citations.', why: 'The cited guide is outdated. Retesting checks that the agent retrieves the current entry.' },
          { text: 'Save the returned hours to a global variable.', why: 'That would carry the same stale answer through the session.' },
        ],
        correct: 1,
      },
    ],
    takeaway: 'Choose variable scope by who needs the value. Check the cited source when an answer is stale.',
  },
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-connectors
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-system-fallback-topic
  // https://learn.microsoft.com/en-us/microsoft-copilot-studio/publication-fundamentals-publish-channels
  {
    id: 'tech-release',
    title: 'take a booking agent live',
    topic: 'copilot studio publishing',
    programIds: ['copilot-studio-lab'],
    termIds: ['cps-tool', 'cps-knowledge-source', 'cps-human-handoff', 'cps-publish'],
    concept: 'Use knowledge to answer questions from a guide. A connector tool can perform an authorized operation in another system. A fallback topic handles unrecognized requests. Publishing makes tested changes available on connected channels.',
    example: 'The booking agent can explain a cancellation policy from the guide. A visitor also wants to cancel a reservation. The team requires confirmation before any booking changes.',
    evidence: {
      kind: 'table',
      caption: 'Release test results',
      headers: ['Test', 'Draft', 'Live channel'],
      rows: [['Explain policy', 'Current', 'Current'], ['Unknown request', 'Offers staff help', 'Repeats question']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Which design can verify that a cancellation succeeded?',
        hint: 'Look for evidence from the system that stores the reservation.',
        choices: [
          { text: 'Quote the cancellation policy and mark the request complete.', why: 'The guide explains eligibility. It cannot change a reservation.' },
          { text: 'Save the visitor’s confirmation in a variable and report success.', why: 'Confirmation captures intent. The booking system still needs to accept the change.' },
          { text: 'Confirm, cancel via the connector and check its response.', why: 'The connector submits the operation. A confirmed result supports a success message.' },
        ],
        correct: 2,
      },
      {
        kind: 'choice',
        prompt: 'The new fallback works in the test pane. The team saved the draft yesterday. What should happen before declaring the fix live?',
        hint: 'Check what version a new visitor receives.',
        choices: [
          { text: 'Publish the tested draft and try an unknown request in a new live session.', why: 'This checks both release and the actual fallback experience on the connected channel.' },
          { text: 'Share the draft with another author for a second test.', why: 'A second draft test still leaves the live version unverified.' },
          { text: 'Add more policy documents and retry the same live conversation.', why: 'The failure concerns an unrecognized request and version delivery. More documents do not publish the fallback.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Verify actions in the system that owns the record and verify releases in a fresh channel session.',
  },
  // https://www.fda.gov/media/101859/download
  // https://www.fda.gov/drugs/risk-evaluation-and-mitigation-strategies-rems/roles-different-participants-rems
  {
    id: 'tech-trial-evidence',
    title: 'match a launch statement to its evidence',
    topic: 'trial endpoints and risk communication',
    programIds: ['pharma-channel'],
    termIds: ['phc-lifecycle-management', 'phc-launch-readiness', 'phc-brand-plan'],
    concept: 'An endpoint is a result a study measures. A laboratory marker may change early. Inferring a benefit people can feel or experience requires evidence linking that marker to the outcome in this setting. Risk materials also need a separate check against the applicable program.',
    example: 'A fictional study measured a marker at week eight. The team has no evidence that the marker predicts daily function. Its internal process requires the safety lead and program reviewer to clear any revised risk handout.',
    evidence: {
      kind: 'table',
      caption: 'Evidence available for the internal review',
      headers: ['Measure', 'Study group', 'Comparison group'],
      rows: [['Mean marker change', '−12 units', '−4 units'], ['Daily function', 'Unmeasured', 'Unmeasured']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Which sentence can the team support in its study summary?',
        hint: 'Check the units, time point and outcomes that were actually collected.',
        choices: [
          { text: 'Daily function improved by eight points more in the study group.', why: 'The eight-unit difference describes a laboratory marker. The study collected no function scores.' },
          { text: 'At week 8, the study group’s mean marker fell 8 units more.', why: 'The observed decreases were 12 and 4 units. The statement stays within the measured endpoint.' },
          { text: 'The marker difference predicts a lasting benefit in daily life.', why: 'That inference would need evidence linking the marker to function and supporting the duration.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'A draft handout shortens steps from a risk evaluation and mitigation strategy (REMS). What meets the team’s review process?',
        hint: 'Check the version of the source and who can clear the change.',
        choices: [
          { text: 'Have the brand lead approve the layout and release the draft.', why: 'Layout review leaves the meaning and completeness of the risk steps unchecked.' },
          { text: 'Use the study report to verify the rewritten risk steps.', why: 'The study report describes observations. The applicable program defines its risk materials.' },
          { text: 'Get clearance from the safety lead and program reviewer.', why: 'Both designated reviewers can check the wording and determine whether the revision is permitted.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Name the endpoint and time point. Route risk materials through the applicable program’s review process.',
  },
  // https://www.fda.gov/regulatory-information/search-fda-guidance-documents/digital-health-technologies-remote-data-acquisition-clinical-investigations
  {
    id: 'tech-trial-delivery',
    title: 'track missing readings and missing kits',
    topic: 'digital trials and distribution',
    programIds: ['pharma-channel'],
    termIds: ['phc-specialty-distribution', 'phc-limited-distribution', 'phc-launch-readiness'],
    concept: 'For digital trial data, count valid, unique observations against the expected schedule. Trace gaps through collection and upload records. In distribution, reconcile dispatch with receiving records before counting a kit as available.',
    example: 'A trial expects one daily reading per active device. A repeated upload has the same device and date as an earlier reading. Separately, a designated distributor sends replacement kits to a study site.',
    evidence: {
      kind: 'table',
      caption: 'One day of device data and a separate replacement shipment',
      headers: ['Record', 'Expected', 'Observed'],
      rows: [['Readings', '50', '48 rows, including 3 extra copies'], ['Replacement kits', '12 dispatched', '10 received']],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'All unique readings are valid. What percentage of expected readings is complete?',
        hint: 'Subtract the extra copies, then divide by the scheduled count and multiply by 100.',
        answer: 90,
        unit: '%',
        why: '48 rows minus 3 extra copies leaves 45 valid readings. That covers 45 of 50, or 90%. Investigate the five gaps before assigning a cause.',
      },
      {
        kind: 'choice',
        prompt: 'The site needs a reliable kit count today. Which handoff resolves the discrepancy?',
        hint: 'Find evidence at both ends of the shipment and give someone responsibility for resolving the difference.',
        choices: [
          { text: 'Log 10 and reconcile kit IDs with the distributor today.', why: 'The site can verify 10 kits. Matching dispatch and receipt records gives the coordinator a way to resolve the other two.' },
          { text: 'Record 12 available because the distributor confirmed dispatch.', why: 'Dispatch documents what left the distributor. The site has confirmed only 10 arrivals.' },
          { text: 'Attribute two missing readings to the two unconfirmed kits.', why: 'The replacement shipment is separate. Linking it to missing readings requires device assignments and collection records.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Count unique observations and confirmed receipts. Investigate each gap against its own records.',
  },
];
