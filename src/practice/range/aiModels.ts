import type { Model } from './model';

// https://modelcontextprotocol.io/specification/2025-11-25/architecture
// https://modelcontextprotocol.io/specification/2025-11-25/basic/transports
// https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-using-conditions
// https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-source-settings
// https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use
// https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets

export const aiModels: Record<string, Model> = {
  'exam-mcp': {
    kind: 'gate',
    ask: 'a travel assistant needs a fare guide and a live quote. the MCP server exposes a guide resource and a separate pricing function. what can the assistant report?',
    a: ['guide resource', 'missing', 'available'],
    b: ['pricing call', 'quote returned', 'unavailable'],
    results: [
      ['quote only', 'the current price is known. the assistant lacks the guide needed to explain fare rules.'],
      ['neither', 'ask for the missing evidence. a reusable writing prompt supplies neither the terms nor a price.'],
      ['rules and quote', 'the guide explains the fare rules and the live result supplies the current price. booking is a separate action.'],
      ['rules only', 'the assistant can explain the policy but cannot turn a published example into a live quote.'],
    ],
    lanes: [0, 0, 1, 0],
  },
  'exam-copilot': {
    kind: 'gate',
    ask: 'a first-match group sends every return to intake and damaged returns to a specialist. a damaged item must reach the specialist. does branch order matter?',
    a: ['first branch', 'all returns', 'damaged returns'],
    b: ['item returned', 'damaged', 'intact'],
    results: [
      ['intake wins', 'the broad test matches first. the specialist branch never sees this damaged item.'],
      ['normal intake', 'the intact item belongs in intake. testing only this item would miss the ordering defect.'],
      ['specialist', 'the narrower branch catches the damage before the broad return rule can claim it.'],
      ['intake second', 'the damage check fails and the broader branch handles the intact item. both paths now work.'],
    ],
    lanes: [0, 1, 1, 1],
  },
  'tech-mcp-connections': {
    kind: 'meter',
    ask: 'two independent desktop hosts each open one MCP connection per selected server. each host has four client slots. how many client instances would they need?',
    label: 'servers per host', unit: '',
    points: [[1, 2], [2, 4], [3, 6], [4, 8], [5, 10], [6, 12]],
    result: 'clients needed', suffix: '', reference: 8,
    note: 'each connection needs its own client. the two hosts have eight slots together. five servers per host would need ten clients, two more than fit.',
  },
  'tech-review-scope': {
    kind: 'gate',
    ask: 'the documentation lead wants a reviewer to inspect and report only. a link check must also run after every edit. which setup meets both goals?',
    a: ['reviewer scope', 'read and edit', 'read only'],
    b: ['link check', 'written reminder', 'after-edit hook'],
    results: [
      ['two gaps', 'the reviewer can change the draft and the link check still depends on someone remembering.'],
      ['extra access', 'the hook runs the check. the reviewer still has editing powers the assignment does not require.'],
      ['manual check', 'the reviewer’s scope fits. a written convention alone cannot guarantee that the check runs.'],
      ['both covered', 'the reviewer reports what needs changing and the configured hook runs the check after edits.'],
    ],
    lanes: [0, 0, 0, 1],
  },
  'tech-tool-loop': {
    kind: 'meter',
    ask: 'a support app allows three lookups per ticket, including attempts that time out. a shipping quote needs two successful lookups. how many attempts would the full job require?',
    label: 'timeouts before success', unit: '',
    points: [[0, 2], [1, 3], [2, 4], [3, 5], [4, 6]],
    result: 'attempts needed', suffix: '', reference: 3,
    note: 'add two successes to the timeouts. above three attempts the app must stop at its cap and hand off the unresolved ticket. a timeout supplies no price.',
  },
  'tech-session-scope': {
    kind: 'gate',
    ask: 'a visitor picks a language in the welcome topic. the booking topic needs it in the same chat. can booking see the value?',
    a: ['where stored', 'welcome only', 'session global'],
    b: ['explicit handoff', 'none', 'value passed'],
    results: [
      ['missing value', 'the local value stays in the welcome topic. booking needs an input or a shared value.'],
      ['passed input', 'the welcome topic passes a copy into booking. other topics do not automatically see it.'],
      ['shared value', 'the global value is available to booking during this chat. a future chat is a separate question.'],
      ['two routes', 'booking has the shared value and a passed copy. pick one route to avoid conflicting updates.'],
    ],
    lanes: [0, 1, 1, 1],
  },
  'tech-release': {
    kind: 'gate',
    ask: 'a new fallback reply should reach visitors on the public booking channel. the team requires a fresh channel session after publishing. what evidence is enough?',
    a: ['revision', 'saved draft', 'published'],
    b: ['new wording seen', 'fresh channel', 'test pane'],
    results: [
      ['check the build', 'a draft alone cannot explain a live change. verify the channel and which version produced the reply.'],
      ['draft only', 'the authoring preview shows the new reply. the release and channel check are still due.'],
      ['verified live', 'the revision was published and a fresh session on the intended channel produced the expected reply.'],
      ['check channel', 'the publish step happened. the test pane cannot confirm what a visitor receives.'],
    ],
    lanes: [0, 0, 1, 0],
  },
  'applied-mcp-transport': {
    kind: 'gate',
    ask: 'a local MCP stdio server sends valid JSON-RPC plus a plain progress note. under the November 2025 rules, which stream layout keeps the exchange readable?',
    a: ['progress note', 'stdout', 'stderr'],
    b: ['JSON-RPC on stdout', 'one line', 'several lines'],
    results: [
      ['stray text', 'the note appears where the receiver expects only protocol messages.'],
      ['two problems', 'the note enters the message stream and the split JSON introduces extra message boundaries.'],
      ['clean framing', 'diagnostics have a separate channel. the receiver gets one complete protocol message followed by a newline.'],
      ['split message', 'the note is out of the way, but literal line breaks still divide the message.'],
    ],
    lanes: [0, 0, 1, 0],
  },
  'applied-instruction-scope': {
    kind: 'gate',
    ask: 'a team wants the same editorial convention in Claude Code and a separate app calling the Messages API. the app never reads repository files. who receives the convention?',
    a: ['shared project instructions', 'absent', 'included'],
    b: ['API system instruction', 'absent', 'included'],
    results: [
      ['neither client', 'neither path supplies the convention. a successful example can still happen by chance.'],
      ['API app only', 'the app sends the convention. the teammates’ project instructions still lack it.'],
      ['Claude Code only', 'the shared project file informs Claude Code. the separate client builds its own request.'],
      ['both clients', 'both paths provide the instruction. test the resulting behavior independently in each.'],
    ],
    lanes: [0, 0, 0, 1],
  },
  'applied-holdout': {
    kind: 'meter',
    ask: 'a routing model gets 88 of 90 routine cases right. the other ten are urgent. release needs 95% overall and all ten urgent cases correct. can the average hide a miss?',
    label: 'urgent cases correct', unit: ' of 10',
    points: [[5, 93], [6, 94], [7, 95], [8, 96], [9, 97], [10, 98]],
    result: 'overall accuracy', suffix: '%', reference: 95,
    note: 'seven urgent cases reach 95% overall while leaving three urgent misses. the critical group passes only at ten. keep these examples separate from development.',
  },
  'applied-parallel-results': {
    kind: 'meter',
    ask: 'a fare query takes four seconds. a seat query starts at the same time. the app needs both before it can answer. ignoring overhead, can it finish within six seconds?',
    label: 'seat query time', unit: ' s',
    points: [[1, 4], [2, 4], [3, 4], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    result: 'wait for both', suffix: ' s', reference: 6,
    note: 'the slower call sets the wait for the pair. use each original call ID even when the order of arrival flips.',
  },
  'applied-policy-sources': {
    kind: 'gate',
    ask: 'a reply promises free returns. the team requires an approved source that explicitly supports the promise. when may the agent make that claim?',
    a: ['source', 'outside blog', 'approved guide'],
    b: ['passage says', 'returns allowed', 'returns free'],
    results: [
      ['two gaps', 'the source is outside the approved set and permission to return an item says nothing about fees.'],
      ['source mismatch', 'the passage says the right thing but the team requires an approved reference. refer the question.'],
      ['claim too broad', 'the guide confirms returns. a fee might still apply. refer the fee question under this rule.'],
      ['claim supported', 'the approved passage covers the exact fee claim. keep the answer within the terms it states.'],
    ],
    lanes: [0, 0, 0, 1],
  },
};
