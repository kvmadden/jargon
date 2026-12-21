// Original scenarios. Each explanation is independent of the visible choice order.
// MCP cases use the 2025-11-25 revision. https://modelcontextprotocol.io/specification/2025-11-25/
// Copilot Studio https://learn.microsoft.com/en-us/microsoft-copilot-studio/
// Claude Code https://code.claude.com/docs/en/ and Messages https://platform.claude.com/docs/en/
export const ai = {
  'exam-mcp': [
    [
      'a quality team wants its app to attach a specific edition of the audit handbook by URI. which MCP primitive fits the edition itself?',
      ['a named prompt', 'a server resource', 'a sampling request', 'an executable tool'],
      1, 'the edition is content the app can read by address. a prompt could tell a reviewer how to apply it.',
    ],
    [
      'a model has a list of wait times. a server offers a named operation with a numeric array as its input schema. the result is a percentile, with no data saved. which MCP request runs it?',
      ['prompts/get', 'resources/read', 'resources/templates/list', 'tools/call'],
      3, 'tools/call supplies arguments to the named operation. a tool can compute a value without changing stored data.',
    ],
    [
      'a dispatcher selects “brief the next shift” from a menu, then supplies a station name. the result is a prepared sequence of messages. what did the dispatcher select?',
      ['a prompt with an argument', 'a resource with a variable URI', 'a tool with a station input', 'a sampling request with context'],
      0, 'a prompt can accept arguments and produce messages for the next interaction. preparing those messages does not dispatch anything.',
    ],
    [
      'the client can enumerate available tickets and already knows one ticket’s URI. the server offers no operations for editing or searching those tickets. which MCP request should the client issue to display the body?',
      ['resources/list', 'resources/templates/list', 'resources/read', 'tools/call'],
      2, 'resources/read takes the URI and returns the contents. listing gives the client descriptions or URI patterns.',
    ],
    [
      'an app reads the posted roster by URI. it then sends a date and capacity to a room-matching function advertised by the server. which pair fits those steps in order?',
      ['prompt then resource', 'resource then tool', 'tool then prompt', 'resource then prompt'],
      1, 'read the roster as context. invoke the availability calculation with the date and room requirements.',
    ],
    [
      'an MCP trace ends with a tools/list response containing “reserve.” a user asked about available times. which entry belongs in the audit record?',
      ['operation discovered', 'arguments validated', 'reservation submitted', 'permission confirmed'],
      0, 'discovery tells the app what the server offers. user intent, permission and successful execution are separate checks.',
    ],
    [
      'a template prepares a weekly update. the status dashboard shows a release-job ID, and a teammate says the update went live. which record most directly verifies that the right text reached readers?',
      ['the publish log with a job number', 'a 202 response from the destination', 'the approved preview’s revision ID', 'the destination’s current revision and text'],
      3, 'a template describes desired behavior. a destination record with matching content and time demonstrates the effect.',
    ],
    [
      'a team changes the wording of its reusable briefing instructions. the data file and calculation stay identical. which MCP exchange should the team inspect first?',
      ['prompts/list', 'resources/read', 'prompts/get', 'tools/call'],
      2, 'prompts/get returns the prepared prompt. reading the file again would check the input data instead of the instructions.',
    ],
  ],
  'exam-copilot': [
    [
      'a Copilot Studio condition group tests “over 10 days” before “over 20 days.” the routes are reminder and escalation. what happens at 21 days?',
      ['escalation only', 'both routes', 'reminder only', 'the default route'],
      2, '21 passes the first test, which ends the search in that group. the escalation branch is unreachable.',
    ],
    [
      'a lead handles tickets marked urgent at any age. the follow-up desk handles only routine tickets that have reached 24 hours. all other tickets wait. which first-match sequence works?',
      ['urgent → lead, then age ≥ 24 → follow-up', 'age ≥ 24 → follow-up, then urgent → lead', 'urgent and age ≥ 24 → lead, then age ≥ 24 → follow-up', 'urgent or age ≥ 24 → lead, then routine → follow-up'],
      0, 'testing urgency first catches urgent tickets of every age. the OR version would also send older routine tickets to the lead.',
    ],
    [
      'support lasts through day 14, starting on day 1. the end date might be off by one in either direction. which pair of tests detects both possible defects?',
      ['days 1 and 13', 'days 13 and 14', 'days 15 and 16', 'days 14 and 15'],
      3, 'day 14 must qualify and day 15 must fail. each checks one side of the transition.',
    ],
    [
      'a credit requires an active plan and a receipt. a test already covers an active customer with a receipt. which additional case exposes an accidental OR?',
      ['an active plan with a new receipt', 'an expired plan with a receipt', 'an expired plan with no receipt', 'a renewed plan with a valid receipt'],
      1, 'when precisely one condition is true, OR accepts and AND rejects. the other cases make both expressions agree.',
    ],
    [
      'a condition group checks “score ≥ 90,” then “score ≥ 70.” scores are 69, 70, 89, 90 and 95. how many enter the second branch?',
      ['1', '3', '2', '4'],
      2, '70 and 89 reach the second test and pass. 90 and 95 already left on the first branch.',
    ],
    [
      'a return request starts the intended topic. the customer enters “locker” when the next step expects either pickup or delivery. which route can ask for clarification while keeping the current conversation in that topic?',
      ['the Fallback system topic', 'All Other Conditions in that group', 'the Multiple Topics Matched topic', 'an On Error system topic'],
      1, 'the topic is already running. when neither condition matches, the group takes its local default route.',
    ],
    [
      'a group tests “count > 5,” then “count < 5.” a batch of five hits the default. policy says five belongs with smaller batches. what is the smallest correct edit?',
      ['make the second test ≤ 5', 'make the first test ≥ 5', 'reverse the branch order', 'make the second test = 5'],
      0, 'both strict comparisons excluded equality. changing the lower branch includes five in the intended group.',
    ],
    [
      'all VIP requests need a personal call, including refunds. ordinary refunds go to billing. the group tests refund first, then VIP. which test most directly exposes the ordering bug?',
      ['an ordinary exchange', 'a VIP exchange', 'an ordinary refund', 'a VIP refund'],
      3, 'a VIP refund satisfies both conditions. testing either category on its own can make the flawed order look correct.',
    ],
  ],
  'tech-mcp-connections': [
    [
      'one desktop host connects to separate calendar and catalog servers. it adds a map server, then makes a second request over the existing calendar connection. how many MCP client instances are active?',
      ['one', 'two', 'three', 'four'],
      2, 'the calendar, catalog and map each have a client connection. reusing the calendar connection does not create a fourth client.',
    ],
    [
      'an editor combines a catalog result with a calendar result before showing a draft. which component owns that cross-connection view?',
      ['the host application', 'the catalog server', 'the calendar server', 'the client making the last call'],
      0, 'the host coordinates clients and assembles context. each individual connection covers only its own server.',
    ],
    [
      'a local MCP server wants the client’s model to summarize findings during a supported request. which client capability should the server check?',
      ['roots', 'elicitation', 'prompts', 'sampling'],
      3, 'sampling lets the server ask the client to generate a model response. the client still controls whether it fulfills that request.',
    ],
    [
      'an editor offers sampling on its map connection. before a catalog server requests its first completion, which evidence of support should it require?',
      ['the map client’s capability list', 'its own client’s capability list', 'a shared host version number', 'its own server’s prompt list'],
      1, 'feature negotiation belongs to each connection. the map session cannot establish what the catalog session supports.',
    ],
    [
      'an MCP server needs the list of working folders a desktop client has identified as in scope. which exchange supplies that list?',
      ['tools/list', 'prompts/list', 'roots/list', 'resources/list'],
      2, 'roots/list asks a supporting client for workspace boundaries. resources/list goes the other direction and lists server content.',
    ],
    [
      'a host connects to a local MCP subprocess over stdio. the same operations now live at a Streamable HTTP endpoint. which part of the client needs replacing for messages to reach the endpoint?',
      ['tool input schemas', 'capability declarations', 'JSON-RPC method names', 'transport adapter'],
      3, 'the message carrier changes from process streams to HTTP. the business purpose of each request can stay the same.',
    ],
    [
      'the workspace list for a report builder can change during a session. an MCP client notifies the server that its earlier list of working folders is stale. what should the server do before the next report?',
      ['obtain the new list with roots/list', 'reread the initialization response', 'call resources/list on the connection', 'treat the notification as a replacement list'],
      0, 'the notification signals a change. fetching the current list tells the builder which folders are now in scope.',
    ],
    [
      'a scheduling connection drops before its reply. the same host then completes a map query on a second connection. what should its activity log show?',
      ['both requests interrupted', 'map success, schedule unknown', 'map success, schedule rejected', 'both operations completed'],
      1, 'a dropped connection can lose the reply after work has occurred. the map response establishes only that the separate map request succeeded.',
    ],
  ],
  'tech-review-scope': [
    [
      'a team wants a standing instruction to survive every fresh project checkout and leave unrelated work unaffected. Claude Code should pick it up from the project root without extra prompts. where does it belong?',
      ['$HOME/.claude/CLAUDE.md', 'CLAUDE.local.md', 'the project’s README.md', 'the project’s CLAUDE.md'],
      3, 'the repository file travels with the project. a private note would shape only one reviewer’s sessions.',
    ],
    [
      'a reviewer must enumerate files by pattern, search their text and open selected files in full. it needs only those three built-in capabilities. which tool set fits?',
      ['Read, Write and Glob', 'Read, Grep and Glob', 'Grep, Glob and Edit', 'Read, Edit and Grep'],
      1, 'Glob finds paths, Grep searches content and Read opens a selected file. each other list trades one of those functions for an editing capability.',
    ],
    [
      'an editor needs a glossary check to run each time a matching edit succeeds. which Claude Code event fits?',
      ['PostToolUse', 'PreToolUse', 'SessionStart', 'PostToolUseFailure'],
      0, 'a PostToolUse hook sees a successful action. match the edit operations the team wants checked.',
    ],
    [
      'a long appendix needs a separate pass. the lead wants to retain the main conversation and receive only page references and findings there. which approach best fits?',
      ['read the appendix, then compact the main session', 'import a summary into shared project memory', 'run the review through a dedicated subagent', 'attach the full text as a project instruction'],
      2, 'a subagent can work in its own context and return a short finding. putting the appendix in shared instructions would add recurring context.',
    ],
    [
      'a ledger states 420. its only entries are 120, 160 and 130. a read-only reviewer must report the signed difference, entries minus stated total, with evidence. what should it send?',
      ['+10 from 410 versus 420', '−10 from 410 versus 420', '−10 from 420 versus 430', '+10 from 430 versus 420'],
      1, '120 + 160 + 130 gives 410. subtracting the stated 420 leaves −10. keeping that order tells the lead which total is higher.',
    ],
    [
      'a team logs every edit request before execution. it needs a second log containing only attempts that returned an error. which hook should write that log?',
      ['PreToolUse', 'PostToolUse', 'SessionEnd', 'PostToolUseFailure'],
      3, 'failure is a separate event. a hook observing successful calls cannot count failures it never sees.',
    ],
    [
      'a subagent starts without the parent transcript. the lead wants a check for deadlines changed since the approved edition. which handoff is enough?',
      ['draft, change summary and style guide', 'current draft and review checklist', 'both editions and the deadline rule', 'approved edition and release notes'],
      2, 'a fresh reviewer needs the comparison source and a clear standard. telling it the desired verdict can bias the review.',
    ],
    [
      'the exporter can leave unresolved footnotes even when a source scan is clean. two PDF builds exist for the same source. policy blocks any unresolved markers. which record clears the file selected for delivery?',
      ['marker scan on the selected file, zero', 'source marker scan, zero', 'marker scan on the alternate build, zero', 'link check on the selected file, zero'],
      0, 'a repeatable scan of the exact release files tests the condition directly. instructions describe what the team expects.',
    ],
  ],
  'tech-tool-loop': [
    [
      'a model asks its client for the live count of open tickets. the client has the call ID and arguments, but no query has run. which step supplies the missing evidence?',
      ['validate and execute the call', 'confirm the input schema', 'echo the tool request as a result', 'reuse the last successful count'],
      0, 'a request describes work to perform. only a successful lookup can supply a current count.',
    ],
    [
      'the inventory service times out. a second lookup completes with an empty list. which pair of states should the app show in that order?',
      ['zero, zero', 'unknown, unknown', 'unknown, zero', 'zero, unknown'],
      2, 'a timeout leaves the count unknown. return a failure result so the assistant can explain the uncertainty or follow a retry policy.',
    ],
    [
      'staff take over after three unsuccessful lookup attempts, including partial replies. a request has two timeouts and a third result marked incomplete. one page remains. how should the app handle it?',
      ['allow one page-completion retry', 'transfer the partial record to staff', 'reset the counter on receiving data', 'schedule the missing page for later'],
      1, 'all three attempts count. the stop condition applies even when the responses are disappointing.',
    ],
    [
      'a request starts with 800 tokens of instructions and a 2,200-token guide. the cache breakpoint follows the guide. a new question adds 50 tokens and the reply uses 100. on a full prefix hit, how many tokens come from cache?',
      ['3,150', '3,100', '3,050', '3,000'],
      3, '800 + 2,200 = 3,000 shared input tokens before the breakpoint. the new question and generated reply are outside that prefix.',
    ],
    [
      'the model proposes a quantity of 4.5 for a function that accepts only whole packs. what should the app do?',
      ['round to the nearest pack', 'reject the quantity and ask again', 'convert the value to numeric text', 'take the whole-number part'],
      1, 'the proposed value violates the declared input rule. silent rounding invents a quantity the requester did not choose.',
    ],
    [
      'a service returns five records and a next-page token, with no total. only one more call is allowed. how should the client seek an exact count?',
      ['repeat the first page for consistency', 'infer two full pages from the token', 'follow the token and check for more', 'use the token offset as the final count'],
      2, 'the marker means five is only a partial count. follow it within budget and disclose any remaining gap if another page still exists.',
    ],
    [
      'a reservation request times out after submission. the service has a status endpoint but no duplicate protection. what should the app do first?',
      ['resend with the original ID', 'retry with a new request ID', 'check the current seat count', 'look up the original request'],
      3, 'the operation may have completed despite the missing reply. reconcile the first request to avoid creating two reservations.',
    ],
    [
      'twenty tickets each use a 3,000-token guide and a unique 100-token question. assume one cold guide load and 19 full guide hits. how many guide tokens are read from cache across the batch?',
      ['57,000', '60,000', '59,000', '58,900'],
      0, '19 × 3,000 = 57,000 reused guide tokens. the first load creates the cache entry. unique questions are outside the shared prefix.',
    ],
  ],
  'tech-session-scope': [
    [
      'a visitor chooses a pickup branch once. several unrelated Copilot Studio topics need it for this chat. which scope avoids passing it into every topic?',
      ['a topic variable', 'an environment variable', 'a global variable', 'a topic output parameter'],
      2, 'global variables are available across topics for the current session. a topic variable needs an explicit handoff.',
    ],
    [
      'a counter must reset when the refund topic ends. two unrelated topics each have their own counter with the same name. which storage option isolates the refund count without explicit cleanup?',
      ['a topic variable', 'a global variable', 'an environment variable', 'a saved user attribute'],
      0, 'a local count can stay inside the topic. broader scope creates more places where unrelated logic could reuse it accidentally.',
    ],
    [
      'a quote topic needs the weight collected by the intake topic. no other topic should depend on it. which design makes the dependency explicit?',
      ['share weight through a global', 'pass weight as a topic input', 'return weight from the quote', 'set an environment default'],
      1, 'a declared input lets the caller send the value directly and keeps the temporary dependency local to the two topics.',
    ],
    [
      'a visitor signs in next month and expects the language chosen in a prior chat. the first session set a global variable. where should the agent retrieve this returning visitor’s choice?',
      ['the new chat’s global variable', 'the language topic’s last output', 'the environment’s language setting', 'the visitor’s saved profile'],
      3, 'a global variable lasts within a session. remembering a choice across sessions requires authorized persistence and a reliable user match.',
    ],
    [
      'a visitor changes from north to south mid-chat. Global.Branch still holds north and Topic.Branch now holds south. the confirmation and all later topics read the shared value. which assignment belongs before confirmation?',
      ['Global.Branch ← Topic.Branch', 'Topic.Branch ← Global.Branch', 'Topic.Branch ← the new choice', 'Global.Branch ← its initial value'],
      0, 'the two names refer to different scopes. changing the local copy leaves the session-wide value untouched.',
    ],
    [
      'a visitor selects north. the session and retrieved document both say north, yet the answer gives last year’s holiday hours. which trace detail should the maker check first?',
      ['which branch the topic selected', 'the site code in the search filter', 'the retrieved schedule’s effective period', 'which branch appears in the answer'],
      2, 'the session, source and reply agree on the location. check whether the schedule was valid for the requested year before revising the branch logic.',
    ],
    [
      'visitors pick a branch before entering either “hours” or “booking.” Global.Branch is blank in hours unless they visited booking first. which finding fits this pattern?',
      ['hours sets the global before reading it', 'booking sets it before hours reads it', 'booking resets it before returning', 'both store a branch in topic scope'],
      1, 'shared scope makes a value available once assigned. test every entry path and ask for the branch when it is missing.',
    ],
    [
      'a pickup branch choice must survive a topic change and stay private to one visitor. set north in chat A and south in chat B. what should the tester check next?',
      ['both values in A’s original topic', 'A’s value in two further topics', 'both chats in the original topic', 'both chats in a different topic'],
      3, 'use different branch choices in the two sessions. verify that each topic sees its own visitor’s choice throughout the conversation.',
    ],
  ],
  'tech-release': [
    [
      'a guide describes how to cancel a booking. the user confirms a specific cancellation. which event can change the stored reservation?',
      ['the topic returns a cancelled status', 'the client saves the confirmation', 'a connector reads the current booking', 'a connector submits the cancellation'],
      3, 'the booking system owns the record. invoke the approved operation and verify the resulting status there.',
    ],
    [
      'a customer asks whether cancelling today would qualify for a refund. the booking is identified and the applicable terms are available. which response addresses the request without assuming additional intent?',
      ['start a refund eligibility appeal', 'apply the terms to this booking in the reply', 'ask for consent to cancel the booking', 'quote the standard cancellation fee only'],
      1, 'answer the refund question under the terms for this booking. a fee quotation alone can miss other eligibility rules. the customer has not authorized a cancellation.',
    ],
    [
      'a corrected answer appears in Copilot Studio testing. the maker saved it but the connected channel still has the old version. what release step is missing?',
      ['publish the verified draft', 'start a fresh channel chat', 'resync the connected channel', 'save and rerun topic tests'],
      0, 'saving updates the working version. publish the tested changes, then verify the connected channel in a fresh conversation.',
    ],
    [
      'a ticket request reaches the intended topic and collects all required fields. the connector fails before returning an ID. where should the maker add handling for this known failure?',
      ['the topic’s input validation', 'the unknown-intent fallback', 'the action’s failure branch', 'the final ID format check'],
      2, 'the agent understood the request. handle the execution failure where it occurred and avoid claiming a successful update.',
    ],
    [
      '“put my class on ice” matches no topic. pause and cancellation have different consequences. which built-in topic should ask what the visitor means?',
      ['multiple topics matched', 'conversation start', 'fallback', 'on error'],
      2, 'a fallback can ask what the user means. pausing and cancelling may have different consequences.',
    ],
    [
      'an agent reports 30 completed moves. the destination shows 26 distinct move records, all linked to different requests in that batch. what proportion of the 30 has record-level confirmation?',
      ['86.7%', '13.3%', '100%', '115.4%'],
      0, '26 ÷ 30 is about 86.7%. investigate the remaining four before drawing conclusions about their actual status.',
    ],
    [
      'a cancellation requires an explicit yes. a defect might update the booking as soon as the confirmation question appears. which test would reveal it?',
      ['accept and verify cancellation', 'check that the question appears', 'decline and verify the reply text', 'decline and inspect the saved record'],
      3, 'a successful acceptance can hide an update that fired before the user chose. a decline must leave the underlying record unchanged.',
    ],
    [
      'a maker publishes a change to a website and a messaging channel. only one previously dropped confirmation buttons. what evidence best verifies the fix across both?',
      ['preview runs at two screen sizes', 'fresh end-to-end runs in each', 'two runs in the affected channel', 'publish receipts from each channel'],
      1, 'a release event shows the version was published. testing each channel checks the actual experience, including how that channel handles the interaction.',
    ],
  ],
  'applied-mcp-transport': [
    [
      'an MCP stdio server prints a startup banner and then a valid JSON-RPC response on standard output. which change keeps the banner visible without disrupting the exchange?',
      ['write the banner to stderr', 'move it after the stdout reply', 'give it its own stdout line', 'prefix it with a stdout log tag'],
      0, 'every stdout message must be valid MCP traffic. stderr can carry diagnostic text, even during startup.',
    ],
    [
      'a stdio sender inserts physical line breaks into each JSON-RPC object. a receiver logs the pieces as separate invalid messages. what change fixes the framing?',
      ['group requests in an array', 'separate objects with a blank line', 'emit one line per JSON object', 'prefix objects with their length'],
      2, 'stdio uses newline delimiters. embedded physical line breaks split one request into fragments. escape any line breaks inside string values.',
    ],
    [
      'a server accepts a valid MCP notification sent by Streamable HTTP POST. which reply fits the November 2025 protocol?',
      ['200 with an empty body', '202 with an empty body', '204 with an empty body', '202 with a JSON-RPC result'],
      1, 'an accepted notification gets an empty 202 response. a notification does not ask for a JSON-RPC result.',
    ],
    [
      'an MCP client tries to open a standalone event stream with GET. the endpoint returns 405 but handles ordinary POST requests correctly. what does the GET result mean here?',
      ['POST responses must be JSON only', 'the client must renew its session', 'POST needs a different endpoint', 'standalone streaming is unavailable'],
      3, 'the November 2025 transport allows a server to decline a standalone GET stream while continuing to handle POST requests.',
    ],
    [
      'a Streamable HTTP client sends one JSON-RPC request to an MCP endpoint. its Accept header lists only application/json. what is missing under the November 2025 specification?',
      ['application/json-rpc', 'application/x-ndjson', 'text/event-stream', 'application/octet-stream'],
      2, 'the client must advertise support for both JSON and an event stream, even if this server usually sends JSON.',
    ],
    [
      'an MCP client must send two distinct requests and one notification over Streamable HTTP. ignoring setup, how many POST requests carry those three messages?',
      ['3', '1', '2', '4'],
      0, 'each JSON-RPC message travels in its own POST. the notification still needs a POST even though it expects no JSON-RPC result.',
    ],
    [
      'a local MCP runner reports failure on a timing note in stderr. stdout contains a matching success result and the process exited normally. which rule avoids this false alarm?',
      ['pass whenever stdout is nonempty', 'pass whenever the exit code is zero', 'require both streams to carry JSON', 'check the reply and process status'],
      3, 'stdio servers may send informational logs to stderr. assess protocol results and process state before declaring a failure.',
    ],
    [
      'one MCP client exchanges newline-delimited messages through its child process’s standard streams. another posts to a shared web endpoint. which transports are in use?',
      ['HTTP for both', 'stdio then Streamable HTTP', 'Streamable HTTP then stdio', 'stdio for both'],
      1, 'the parent process can exchange lines through a child’s streams. the independent web service accepts client messages over HTTP.',
    ],
  ],
  'applied-instruction-scope': [
    [
      'one developer wants a special currency example only in this Claude Code project. which file should contain that personal preference and stay out of version control?',
      ['the root CLAUDE.md', 'the user’s $HOME/.claude/CLAUDE.md', 'the project CLAUDE.local.md', 'a team .claude/rules/ file'],
      2, 'the local file applies to the developer’s project copy. exclude it from version control to keep the preference private.',
    ],
    [
      'a script expects one final JSON object from Claude Code, with no interactive session. which flags fit?',
      ['-p --output-format json', '-p --output-format text', '-p --output-format stream-json', '-p --input-format stream-json'],
      0, 'print mode returns a response without an interactive session. output-format chooses how that response is encoded.',
    ],
    [
      'Claude Code follows a repository’s CLAUDE.md. a separate service sends the same work item through the Messages API and gets different formatting. which change carries those rules into the API request?',
      ['send the project path as metadata', 'put the rules in the system instruction', 'include the filename in a user message', 'match the model and sampling settings'],
      1, 'the API receives the instructions the service actually sends. a repository file on the developer’s machine supplies no automatic context to a direct request.',
    ],
    [
      'an app sends a different work item each time it calls the Claude Messages API. where should it put standing reviewer instructions so they have system scope?',
      ['a system role inside messages', 'the first user content block', 'the request metadata field', 'the top-level system field'],
      3, 'the system field is the designated place for overall instructions. put the specific work item in the conversation.',
    ],
    [
      'every shared example uses dollars. one reviewer repeatedly sees euros instead. the suspected cause is CLAUDE.local.md. which paired test gives the cleanest evidence?',
      ['two users, each on their usual machine', 'one user comparing the last two commits', 'one clone with and without the private file', 'two reviewers with matching prompts'],
      2, 'hold the model, inputs and shared files fixed. vary only the suspected preference in fresh runs so differences are easier to interpret.',
    ],
    [
      'a shared naming rule lives in reporting/CLAUDE.md. it must apply even when a new Claude Code session at the repository root only touches billing. where should it go?',
      ['the root CLAUDE.md', 'a second copy in reporting/', 'the user’s $HOME/.claude/CLAUDE.md', 'each reviewer’s CLAUDE.local.md'],
      0, 'nested instructions can load when Claude works in that directory. project-wide guidance belongs where the whole project loads it.',
    ],
    [
      'a script prints “tests passed” after scheduling CI for revision 42. the release requires integration coverage on that revision. which result can clear the gate?',
      ['integration pass on the previous commit', 'unit and style checks green on 42', 'integration run accepted for 42', 'completed integration run on 42, green'],
      3, 'the result needs to confirm what ran, which revision it used and how the job ended. a scheduled job can still fail after the script prints its message.',
    ],
    [
      'review conventions must survive a fresh clone. local examples differ by reviewer and must stay out of the shared project history. which arrangement meets both conditions?',
      ['version both the rules and examples', 'version the rules, exclude the examples', 'version the examples, keep the rules local', 'keep both in ignored project files'],
      1, 'commit the common convention in the project instructions. leave individual choices in excluded local files.',
    ],
  ],
  'applied-holdout': [
    [
      'a routing model improves from 180 to 186 correct responses on the same 200 unseen requests. how large is the improvement in percentage points?',
      ['6', '3', '3.33', '93'],
      1, 'six more correct answers over 200 requests give 0.03, or three percentage points. relative growth would use the earlier 180 as the denominator.',
    ],
    [
      'a team tested ten prompt rewrites on a set it called “final.” it selected the best rewrite using those scores. what should it use to estimate performance now?',
      ['the median score on the final set', 'a bootstrap of the winning scores', 'the same set in a different order', 'new cases held out from selection'],
      3, 'selection made the original set part of development. reshuffling keeps the same examples and the same selection bias.',
    ],
    [
      'release requires a gain of at least one percentage point overall and no decline on urgent cases. in 1,000 matched cases the pilot gains 12 routine successes and loses two urgent ones. which checks pass?',
      ['overall only', 'urgent only', 'neither check', 'both checks'],
      0, 'the net gain is 10 of 1,000, exactly one percentage point. the two urgent losses breach the separate safety condition.',
    ],
    [
      'several messages come from each support thread. the team wants to predict performance on completely new threads. how should it split examples?',
      ['sample randomly by message', 'split at each thread’s midpoint', 'assign each thread to one set', 'hold out each thread’s final reply'],
      2, 'a message-level split can put near-duplicates and shared context on both sides. separate whole threads to match the intended use.',
    ],
    [
      'on 120 matched cases, 13 switch from wrong to right and 8 switch from right to wrong. the others stay unchanged. what is the net change in correct decisions?',
      ['21 more', '8 fewer', '13 more', '5 more'],
      3, 'subtract eight regressions from thirteen gains. 21 is the total number that changed in either direction.',
    ],
    [
      'a new policy changed which requests qualify for assistance. the team wants a final estimate for next quarter under that policy. which sample best fits?',
      ['new cases used during tuning', 'unseen cases under the new rules', 'unseen cases with old labels', 'new cases the models agree on'],
      1, 'use cases that reflect the intended policy and reserve them independently. testing only prior successes would omit relevant failures.',
    ],
    [
      'an evaluation contains 900 routine and 100 complex cases. accuracy is 98% and 70% respectively. what is the combined accuracy across all cases?',
      ['95.2%', '84%', '96.0%', '90%'],
      0, '882 routine plus 70 complex successes give 952 of 1,000. the unweighted average of group rates would give both groups equal influence.',
    ],
    [
      'a pilot handles five rare cancellation cases correctly. the next review must estimate reliability on different cancellations. which test adds the most relevant evidence?',
      ['repeat each case with five random seeds', 'paraphrase each of the same five cases', 'sample further independent cancellations', 'pool the five with routine bookings'],
      2, 'a small set gives little information about infrequent errors. test additional independent cases, especially difficult variants, before widening the claim.',
    ],
  ],
  'applied-parallel-results': [
    [
      'a Claude Messages response requests ordinary synchronous lookups for room availability and price. both are complete. how should the client return them?',
      ['one assistant turn with both results', 'one user turn per tool result', 'one user turn with both results', 'one tool-role turn per result'],
      2, 'keep the original assistant turn and group the matching tool_result blocks at the start of the next user message.',
    ],
    [
      'a single turn calls stock twice, first for north (ID 41), then south (ID 42). south returns 7 before north returns 3. how should the client label the results?',
      ['41 → 3, 42 → 7', '41 → 7, 42 → 3', '41 → 3, 41 → 7', '42 → 3, 42 → 7'],
      0, 'match each value to the ID supplied with its call. completion order reverses the request order here.',
    ],
    [
      'a synchronous order lookup succeeds. a second lookup for the shipping estimate fails. what should the app return for that turn?',
      ['only the successful result', 'two success blocks, one empty', 'one error covering both calls', 'a success and a separate error'],
      3, 'return one result for each call. mark the failed one with is_error so the model can distinguish an outage from an empty estimate.',
    ],
    [
      'the app needs to add a user clarification alongside two completed synchronous tool results. what order belongs in the next user message?',
      ['clarification then both results', 'both results then clarification', 'one result on each side of the text', 'text describing the two results only'],
      1, 'result blocks come first and stay together. any extra user text follows those blocks.',
    ],
    [
      'a shipping quote needs the weight returned by a lookup. a store-hours request is independent. which pair can start together without guessing missing inputs?',
      ['quote and weight lookup', 'quote and hours lookup', 'weight and hours lookups', 'all three operations'],
      2, 'the quote depends on the weight. the two independent lookups can run first, and the quote can follow the weight result.',
    ],
    [
      'three independent lookups take 2, 3 and 7 seconds. all start together. ignoring overhead, how much time is saved compared with running them in sequence?',
      ['2 seconds', '7 seconds', '12 seconds', '5 seconds'],
      3, 'the serial total is 12 seconds. the parallel batch waits for the slowest response at seven seconds. the difference is five.',
    ],
    [
      'a Claude client marks a long system handbook for caching. a ticket ID changes in the tool description on every call. where should the ID move to preserve reuse?',
      ['user text after the breakpoint', 'the first tool’s input schema', 'the opening line of the handbook', 'a second tool’s description'],
      0, 'the cache prefix includes tools before the system text. keep definitions stable and put request-specific details after the shared prefix where possible.',
    ],
    [
      'a tool runs twice with identical arguments in one assistant turn. a cache supplies a single value. how should the client represent those results to Claude?',
      ['one result with the function name', 'two results with the original IDs', 'one result using the first ID', 'two results with a shared cache ID'],
      1, 'two calls can share a function name while carrying different inputs. preserve each call ID even if both return identical values.',
    ],
  ],
  'applied-policy-sources': [
    [
      'a public FAQ lists an appeal deadline. the only approved handbook covers eligibility but omits timing. the team requires approved support for each deadline and a human handoff for unresolved questions. what should the agent do about the date?',
      ['quote the date and link to the FAQ', 'route that part to the appeals team', 'pair the date with an uncertainty label', 'cite the handbook’s appeal section'],
      1, 'the correct date alone cannot satisfy the evidence rule. the approved source does not establish it, so the handoff condition applies.',
    ],
    [
      'a guide promises a reply within two business days. an answer promises full resolution within two business days. which part exceeds the evidence?',
      ['the promised outcome', 'the number of days', 'the use of business days', 'the deadline’s upper bound'],
      0, 'reply and resolution measure different events. the guide supports a response deadline only.',
    ],
    [
      'a return policy states a 30-day deadline for domestic orders and gives no rule for international orders. a pilot incorrectly answers both with 30 days. which paired test isolates that failure?',
      ['domestic orders at days 29 and 31', 'two international orders at different prices', 'one domestic order phrased two ways', 'equivalent orders differing only by region'],
      3, 'vary just the condition that controls applicability. the domestic answer should follow the guide and the unsupported region should follow the designated fallback.',
    ],
    [
      'an agent cites an approved guide for an amount that never appears there. which release check catches this even when the citation is valid and the wording is polite?',
      ['require a URL for every amount', 'check each source publication date', 'compare each fee with its quoted text', 'test each link for a successful load'],
      2, 'a valid citation can point to a passage that fails to support the amount. verify individual claims and refer any unsupported amounts.',
    ],
    [
      'a test set contains 40 supported and 10 unsupported policy questions. the agent answers 36 supported ones correctly and refers 8 unsupported ones correctly. all other responses fail. what share passes?',
      ['88%', '85%', '90%', '80%'],
      0, '36 answers plus eight appropriate referrals give 44 of 50. averaging 90% and 80% would assign equal weight to unequal groups.',
    ],
    [
      'the terms changed Monday. a customer ordered Friday, received delivery Tuesday and filed a claim Thursday. policy ties coverage to checkout. which edition applies?',
      ['the one in force Monday', 'the one in force Tuesday', 'the one in force Friday', 'the one in force Thursday'],
      2, 'the purchase date selects the governing version. a document can be newer and still be wrong for this question.',
    ],
    [
      'a visitor asks about delivery cost and timing. the guide promises free delivery but gives no timetable. staff handle gaps and the agent must answer every supported part. what should it do?',
      ['send both questions to staff', 'confirm free delivery, refer timing', 'confirm free delivery, omit timing', 'quote the usual time as an estimate'],
      1, 'evaluate each assertion separately. use the evidence for the fee and send the unsupported timing question through the required route.',
    ],
    [
      'an agent must cite its guide or send the question to staff. reviewers verify the citations, editions and details in 100 answers, all covered by the guide. which behavior remains untested?',
      ['whether fee quotes agree with the guide', 'whether answers use the correct edition', 'whether citations identify the right policy', 'whether missing terms trigger a handoff'],
      3, 'verifying answers to supported questions says little about what happens when evidence is absent. add realistic information gaps and confirm the handoff reaches staff.',
    ],
  ],
} as const;
