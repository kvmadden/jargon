// Original cases. Source checks include the Git Book, GitHub Docs, RFC 9110 and RFC 9111,
// PostgreSQL table expressions, the Google SRE Workbook, Amazon SQS and the 2020 Scrum Guide.
export const code = {
  'code-branch': [
    [
      'main and pilot both point to commit A. a teammate switches to pilot and makes commits B and C in sequence. which pair shows the resulting tips of main and pilot?',
      ['A and C', 'B and C', 'C and C', 'C and A'],
      0, 'a commit advances the current branch. pilot now names C while main still names their common starting point.',
    ],
    [
      'main points to A. the reporting branch adds B and C directly after A. main has no other changes. which history can Git create with a fast-forward merge into main?',
      ['A plus a copy of C alone', 'A plus one squashed commit', 'A, B, C with main at C', 'A, B, C and a merge commit'],
      2, 'the target already lies on the path to C. Git can move the pointer along that path without creating another commit.',
    ],
    [
      'two authors start from the same commit. one adds a billing fix on main and the other a chart fix on pilot. the files never overlap, yet a fast-forward-only merge stops. which fact explains it?',
      ['the commits touch separate files', 'each branch has a unique commit', 'the two branches share a parent', 'the two fixes have different authors'],
      1, 'a fast-forward requires the destination tip to be an ancestor of the incoming tip. independent commits create two lines of history even if their files never overlap.',
    ],
    [
      'feature is behind the local main branch by two commits. from main, which sequence brings both commits onto the existing feature branch while leaving the main tip fixed?',
      ['stay on main, merge feature', 'switch to feature, merge HEAD', 'switch to feature, fetch origin', 'switch to feature, merge main'],
      3, 'the checked-out branch receives the merge. begin on feature to bring the main changes into its history.',
    ],
    [
      'two edits conflict on an invoice formula. one adds a flat $3 fee. the other discounts only the $100 item subtotal by 10%. which result should the merged test expect?',
      ['$92.70', '$90.00', '$93.00', '$103.00'],
      2, 'the item subtotal drops to $90. the fee remains $3. applying the discount after adding the fee would reduce the total to $92.70.',
    ],
    [
      'one branch switches shift lengths to minutes. another adds overtime after eight hours. the edits merge cleanly. which check most directly catches a unit mismatch?',
      ['540 minutes yields one hour overtime', '480 minutes yields eight hours worked', '420 minutes parses as seven hours', '60 minutes yields a one-hour shift'],
      0, 'a 540-minute shift is nine hours. expecting one hour after the cutoff exercises both changes together. a parser check can pass while overtime still uses the wrong units.',
    ],
    [
      'a teammate has local commits on pilot. the branch already exists on the shared remote but lacks those commits. which step makes them available there without merging into main?',
      ['fetch pilot from the shared remote', 'merge the remote pilot into local pilot', 'pull the current version of pilot', 'push the local pilot to the remote'],
      3, 'committing records work in the local repository. the remote needs a separate transfer before teammates can fetch those changes there.',
    ],
    [
      'a feature branch has six commits after its split from main. a hosted service completes a squash merge into main with no other changes. how many commits did main gain?',
      ['0', '1', '6', '7'],
      1, 'squashing records the combined changes in one new commit on main. the feature branch can still show its six original commits.',
    ],
  ],
  'code-review': [
    [
      'a pull request proposes feature into main. the fix must land in release first. which new pairing keeps the author’s work and targets the intended branch?',
      ['head release, base feature', 'head feature, base release', 'head feature, base main', 'head main, base release'],
      1, 'the base is where the proposed changes would land. the head identifies the branch supplying the changes. inspect the diff again after retargeting.',
    ],
    [
      'a fix passes on revision 7. a final edit creates revision 8 while another pipeline is running. release requires a passing full suite on exactly what will ship. which record clears revision 8?',
      ['full suite passes on 7 after the edit', 'latest run on 8 starts but stalls', 'smoke suite passes on 8', 'full suite passes on 8 after the edit'],
      3, 'match the tested revision, suite and result. a green job that finishes after the edit may still have run against the older code.',
    ],
    [
      'a deployment needs both a passing build and passing checkout tests on the same revision. the latest build is green on revision 5. checkout is red on 5, and a rerun on revision 4 just passed. revision 4 already had a green build. which revisions qualify?',
      ['revision 4 alone', 'revision 5 alone', 'both revisions', 'neither revision'],
      0, 'revision 4 has both passing results. revision 5 cannot borrow the older checkout result, even though its build succeeded.',
    ],
    [
      'a dashboard shows zero failures, zero executed tests and a job waiting for an available runner. policy requires passing tests. how should the release gate classify this?',
      ['failed test run', 'successful empty run', 'pending execution', 'skipped test run'],
      2, 'queuing establishes that work is waiting. it supplies no evidence about compilation or test outcomes.',
    ],
    [
      'a test passes alone and sometimes fails after other tests on the same revision. which experiment best isolates shared state as the cause?',
      ['run it alone on the previous commit', 'run the entire suite on a faster host', 'reset fixtures between tests', 'extend the assertion timeout'],
      2, 'intermittent results suggest hidden dependencies such as timing or shared data. a passing rerun alone cannot explain the failure.',
    ],
    [
      'which result pair best demonstrates a regression test for a known rounding error? run the same assertion first on the original revision and then on the proposed fix.',
      ['fail then pass', 'pass then pass', 'fail then fail', 'pass then fail'],
      0, 'the same meaningful assertion should expose the defect before the change and verify the expected behavior afterward.',
    ],
    [
      'three gates apply to a pricing change. the owner has signed off, the style job is green and the calculation suite is waiting for a worker. the author has a green local run, but policy accepts only CI results. which remaining step can clear the release?',
      ['resubmit the style report from CI', 'have the owner attest to the local run', 'attach the local test report to the PR', 'pass the calculation suite in CI'],
      3, 'the calculation suite must run in the accepted environment. a local pass informs the author, but neither it nor the approval establishes the CI result.',
    ],
    [
      'a 400-line formatting change includes a new discount for subtotals of at least $50. which pair of cent-precision test cases best checks the cutoff?',
      ['$49.98 and $49.99', '$49.99 and $50.00', '$50.00 and $50.01', '$49.99 and $50.01'],
      1, '$49.99 must miss and $50.00 must qualify. skipping the exact boundary could hide a strict greater-than test.',
    ],
  ],
  'code-api': [
    [
      'a seat-reservation POST times out. the client keeps the intended booking quantity and can reuse its key. the server treats identical requests with a matching key as one operation for 24 hours. five seconds later, which retry keeps that protection?',
      ['same quantity, new key', 'changed quantity, initial key', 'same quantity, initial key', 'changed quantity, new key'],
      2, 'the key links repeated attempts to one booking only when the payload matches. a new key could create a second booking. the same key with a different quantity is outside this guarantee.',
    ],
    [
      'order A times out, so the client retries. the customer then deliberately makes an identical purchase B. the API deduplicates by key. which key sequence fits the three sends?',
      ['K, K, L', 'K, K, K', 'K, L, L', 'K, L, M'],
      0, 'identical inputs can represent two different intentions. use one key per logical purchase and retain it across retries of that purchase.',
    ],
    [
      'a DELETE gets 204. a retry gets 404. both leave the item absent. which condition decides whether this operation was idempotent?',
      ['same HTTP status', 'same response body', 'same internal log count', 'same intended effect'],
      3, 'repetition leaves the target in the same intended state. the response can differ because the second request finds the item already gone.',
    ],
    [
      'a partner API accepts a request to add five seats. the connection drops before the reply. other customers are also booking and there is no duplicate protection. which evidence would most directly tell you whether to retry?',
      ['the sender’s outbound request log', 'the provider’s ledger for this request', 'the change in total available seats', 'a receipt for accepting the request'],
      1, 'adding five twice could add ten. a missing reply leaves the first outcome unknown, so check the system of record before repeating the change.',
    ],
    [
      'a read fails at 10:02:40 with HTTP 429 and Retry-After of 30 seconds. a local backoff window already running ends at 10:02:50. the data become useless at 10:03:30. which is the earliest acceptable retry?',
      ['10:03:10', '10:02:50', '10:03:00', '10:03:20'],
      0, 'the response asks for a wait through 10:03:10. the local timer runs during that wait, so adding another ten seconds would overshoot.',
    ],
    [
      'a JSON order request returns HTTP 400. the validation report says that the top-level body property delivery_date is required. the sender currently puts the value inside a shipping object. which correction follows that contract?',
      ['move the field into the URL query', 'rename the parent to delivery_date', 'move the field to the body root', 'use deliveryDate inside shipping'],
      2, 'validation checks the property’s name and location. a date nested under shipping or sent as a URL parameter still leaves the required root property absent.',
    ],
    [
      'the client receives HTTP 202 and a link to a job record after submitting 1,000 invoices. what can the dashboard defensibly show before the next check?',
      ['execution started, count pending', 'request received, result still pending', 'queued for guaranteed execution', 'processed, posting time pending'],
      1, '202 acknowledges acceptance for processing. use the job record or a completion event to learn the final outcome.',
    ],
    [
      'a system retries each of 40 independent requests at most twice after the first attempt. every attempt times out. what is the maximum number of requests sent?',
      ['40', '80', '82', '120'],
      3, 'each original can generate two additional attempts. 40 × 3 gives 120 sends, which helps explain why retry limits matter during an outage.',
    ],
  ],
  'code-data': [
    [
      'three stores have 2, 1 and 0 matching sales rows. a SQL inner join matches each sale to its store by unique store ID. how many rows appear before grouping?',
      ['2', '3', '4', '6'],
      1, 'the first store contributes two rows, the second one and the third none. an inner join retains only matches.',
    ],
    [
      'four clinics have 3, 0, 2 and 0 matching appointments. a left join starts with clinics. how many result rows does COUNT(*) see before grouping?',
      ['4', '5', '9', '7'],
      3, 'five appointment matches plus one preserved row for each of two clinics without appointments gives seven.',
    ],
    [
      'a left join preserves a branch with no visits. visit IDs are never null in the visits table. after grouping by branch, which expression gives zero visits for that branch?',
      ['COUNT(visit.id)', 'COUNT(*)', 'COUNT(branch.id)', 'COUNT(DISTINCT branch.id)'],
      0, 'the unmatched row has a null visit ID. COUNT(expression) ignores nulls, while COUNT(*) includes the preserved row.',
    ],
    [
      'one order has three items and two payments. each detail table joins separately to the order on order ID only. how many item-payment combinations appear?',
      ['2', '3', '6', '5'],
      2, 'each item pairs with each payment, creating 3 × 2 rows. aggregate the detail tables separately before joining when totals must stay at order level.',
    ],
    [
      'a report must keep stores with no invoices and stores with only unpaid ones. it should attach only paid invoices. which filter works on a left join by store?',
      ['WHERE status = \'paid\'', 'WHERE paid or status IS NULL', 'ON includes status = \'paid\'', 'HAVING paid count > 0'],
      2, 'a condition in ON keeps the store even when all its invoices fail the test. a WHERE filter allowing nulls still drops a store that matched only unpaid invoices.',
    ],
    [
      'a purchase table contains customer IDs 7, 7, 9, null and 12. what does COUNT(DISTINCT customer_id) return?',
      ['3', '4', '5', '2'],
      0, 'the three distinct known IDs are 7, 9 and 12. the repeated 7 counts once and null contributes nothing.',
    ],
    [
      'a manager wants only branches with more than 30 completed visits. the query already filters to completed visits and groups by branch. which clause filters the resulting groups?',
      ['WHERE COUNT(*) > 30', 'HAVING COUNT(*) >= 30', 'ORDER BY COUNT(*) DESC', 'HAVING COUNT(*) > 30'],
      3, 'HAVING tests the aggregate result of each group. WHERE selects individual input rows before the count is available.',
    ],
    [
      'delivery durations are 4 days, 6 days and a SQL NULL. which pair gives AVG(duration) and COUNT(duration)?',
      ['3.33 days, 3', '5 days, 2', '5 days, 3', 'null, 2'],
      1, 'both aggregates skip NULL values. ten total days divided by the two observed durations gives five. COUNT(*) would still count all three rows.',
    ],
  ],
  'code-cache': [
    [
      'a price is cached at 9:00 for ten minutes. the source changes at 9:02. with no eviction or early refresh, what can the cache serve at 9:06 and when does the entry expire?',
      ['new price, 9:10', 'old price, 9:12', 'old price, 9:10', 'new price, 9:16'],
      2, 'the copy is still within its allowed lifetime. a source update can precede cache expiry by several minutes.',
    ],
    [
      'a dashboard can tolerate at most two minutes of stale data. assume immediate source updates, expiry measured from retrieval and no other delay. which fixed lifetime minimizes refresh work while meeting that bound?',
      ['120 seconds', '30 seconds', '180 seconds', '300 seconds'],
      0, '120 seconds is the longest interval permitted by the two-minute bound. shorter intervals refresh more often than this requirement demands.',
    ],
    [
      'two clinics in one city share a time zone and have different Monday hours. the cache uses weekday alone. what is the smallest addition that lets repeat users share accurate entries?',
      ['time zone', 'city code', 'request time', 'clinic ID'],
      3, 'the same weekday maps multiple clinics to one entry. include every input that changes the answer, starting with the branch.',
    ],
    [
      'a web cache may store a response, but it must validate the response before every reuse. which HTTP response directive matches this rule?',
      ['no-store', 'no-cache', 'must-revalidate', 'private'],
      1, 'no-cache permits storage but requires validation before reuse. no-store forbids storing the response.',
    ],
    [
      'the cache holds English and French copies of a guide. it validates the French ETag and receives 304 Not Modified. what supplies the response body?',
      ['cached French copy', 'the 304 payload', 'latest copy in either language', 'a second unconditional GET'],
      0, 'the origin has validated the stored representation. a 304 response carries no replacement body.',
    ],
    [
      'a dashboard receives 2,500 requests. 2,000 are served entirely from cache. each miss makes exactly one origin request. how many origin requests occur?',
      ['2,000', '2,500', '500', '625'],
      2, 'subtract the 2,000 hits from total traffic. the remaining 500 requests are misses, giving an 80% hit rate.',
    ],
    [
      '300 viewers request one expired report during its five-second rebuild. which approach limits that burst to one rebuild for this key?',
      ['add jitter to client retries', 'coalesce concurrent misses', 'double the next entry’s lifetime', 'spread expiry across report keys'],
      1, 'coalescing simultaneous misses lets one worker refresh the value while the others wait for that result. a shorter lifetime can increase misses.',
    ],
    [
      'an hours cache is keyed by branch and local service date. a change filed Monday evening at north applies to the following morning only. the cache already holds the next week of entries. which one needs immediate invalidation?',
      ['north, Monday', 'north, Wednesday', 'south, Tuesday', 'north, Tuesday'],
      3, 'the date identifies the service day. a change submitted on Monday for Tuesday morning affects Tuesday’s record. evict it as soon as the update succeeds.',
    ],
  ],
  'code-reliability': [
    [
      'a service targets 99.9% successful requests. the evaluation window contains 200,000 eligible requests. how many failures can the service allow and still meet that target?',
      ['20', '200', '2,000', '1,998'],
      1, 'the remaining 0.1% is 0.001 of 200,000, or 200 failures. a 201st would put the result below the target.',
    ],
    [
      'a 30-day window has a time-based availability objective of 99.95%. count every minute. what is the downtime budget?',
      ['43.2 minutes', '216 minutes', '14.4 minutes', '21.6 minutes'],
      3, '30 × 24 × 60 gives 43,200 minutes. multiply by 0.0005, the allowed fraction of downtime.',
    ],
    [
      'a monthly error budget permits 400 failed requests. one incident consumes 120 and another consumes 80. there are no other errors. how much remains?',
      ['50%', '20%', '30%', '80%'],
      0, '200 of 400 failures have occurred. half the budget remains even though the two incidents may differ in duration.',
    ],
    [
      'the search objective is 98% under two seconds. yesterday 970 of 1,000 searches met that threshold. which value is the observed service level indicator?',
      ['98%', '2%', '97%', '3%'],
      2, '970 divided by 1,000 is 97%. the 98% figure is the target. the other percentages describe allowed and observed misses.',
    ],
    [
      'users need completed reports within an hour of submission. the service rarely goes offline but reports wait in a queue. which interval should be compared with the objective?',
      ['pickup to report delivery', 'submission to worker pickup', 'original submission to delivery', 'assignment to job completion'],
      2, 'an available endpoint can accept work faster than the system completes it. measure the outcome users experience from submission through delivery.',
    ],
    [
      '10% of the month has elapsed and 35% of a fixed monthly budget is gone. at this pace, how quickly is the budget burning relative to an even plan?',
      ['3.5 times', '0.35 times', '2.5 times', '0.29 times'],
      0, 'divide the budget fraction used by the time fraction elapsed. 0.35 ÷ 0.10 gives a burn rate of 3.5 times the even pace.',
    ],
    [
      'out of 10,000 eligible requests, 9,980 return successfully. 40 of those successes miss the latency threshold. the objective requires both success and timely response. what share qualifies?',
      ['99.8%', '99.6%', '99.2%', '99.4%'],
      3, '9,980 successes minus 40 late successes leaves 9,940 good requests. divide by all 10,000 eligible requests.',
    ],
    [
      'a service has spent its entire monthly error budget. the incident review found an unbounded loop that compounded a brief partner outage. policy now permits only changes that directly prevent the same amplification. which patch fits?',
      ['increase the worker pool size', 'limit attempts per operation', 'lengthen request timeouts', 'raise the alert sensitivity'],
      1, 'more workers can send even more requests. changing when the team is paged or how long it waits still leaves the number of attempts unbounded.',
    ],
  ],
  'code-async': [
    [
      'a queue holds 90 jobs. another 12 arrive per minute and workers finish 15 per minute. assuming steady rates, when will the backlog first reach zero?',
      ['6 minutes', '7.5 minutes', '30 minutes', '45 minutes'],
      2, 'new arrivals consume 12 of the 15 completions each minute. the backlog shrinks by three per minute, so 90 takes 30 minutes.',
    ],
    [
      'four identical workers each finish six jobs per minute. arrivals average 26 per minute. ignoring startup time, what is the expected change in backlog after ten busy minutes?',
      ['20 more jobs', '20 fewer jobs', '2 more jobs', '60 more jobs'],
      0, 'together the workers finish 24 per minute, two below demand. ten minutes add 20 jobs to the waiting line.',
    ],
    [
      'one order can request multiple distinct receipts. the queue may redeliver each request with a fresh delivery ID. which key should an atomic issuance check use?',
      ['message delivery ID', 'billing customer ID', 'original order ID', 'receipt request ID'],
      3, 'repeated delivery can occur even when both workers function correctly. record the logical request atomically with the issuance so repeats cannot create another receipt.',
    ],
    [
      'a queue treats acknowledgment as final. workers sometimes crash between computing a result and saving it. when should they acknowledge to avoid losing unsaved work?',
      ['after computing the answer', 'after saving the result durably', 'after queuing the write', 'after reading the message'],
      1, 'make the result durable before signaling completion. if a crash occurs between these steps, make repeated processing safe as well.',
    ],
    [
      'an independent catalog check takes five seconds. a price check takes three seconds and then a discount calculation takes four. both checks start together. what is the earliest time all three finish?',
      ['7 seconds', '5 seconds', '9 seconds', '12 seconds'],
      0, 'one path takes five seconds. the dependent path takes 3 + 4 = 7 seconds. completion waits for the longer path.',
    ],
    [
      'a queue hides a received job for 30 seconds. it takes 50 seconds to finish and acknowledge. which single change keeps it hidden throughout that run?',
      ['raise polling time to 60 seconds', 'delay initial delivery by 60 seconds', 'set visibility to 60 seconds', 'reset expiry to second 40'],
      2, 'a timeout at second 40 exposes the job ten seconds before completion. 60 seconds covers the full run. polling and initial delay do not extend that window.',
    ],
    [
      'a malformed job fails twelve times and delays healthy work. the team needs the original payload for later inspection without repeated processing. what should happen at the retry limit?',
      ['requeue it with longer backoff', 'move it to a dead-letter queue', 'save the error code and discard it', 'pause the entire queue for review'],
      1, 'a dead-letter queue or similar holding area isolates repeated failures for inspection. bounded retries give temporary errors a chance to clear.',
    ],
    [
      'a consumer receives an address update before the order-creation event. both have the same order ID and a publisher-assigned sequence number. it must preserve both operations in intended order. which strategy fits?',
      ['apply events by receipt time', 'retain the highest sequence only', 'delay each arrival by one second', 'buffer events until gaps close'],
      3, 'arrival time can differ from event order. version information lets the consumer detect gaps and recover the missing context before applying dependent changes.',
    ],
  ],
  'code-sprint': [
    [
      'a team’s sprint goal is to let a customer reschedule a pickup. a nonessential color picker threatens that goal. under Scrum, what should the team discuss with the product owner?',
      ['extend the sprint deadline', 'revisit the optional scope', 'defer required quality checks', 'substitute a new sprint goal'],
      1, 'the sprint goal anchors the plan. developers and the product owner can adjust the work as they learn while preserving the goal and quality.',
    ],
    [
      'a feature is coded but lacks the integration check required by the team’s definition of done. how should it be handled at sprint end?',
      ['add it to the increment provisionally', 'reserve it for the next sprint by default', 'classify the missing check as follow-up', 'return it to the product backlog'],
      3, 'work must meet the definition of done to belong to an increment. incomplete work returns for future consideration.',
    ],
    [
      'a team wants customers and operations staff to inspect the latest outcome and discuss what to build next. which Scrum event fits?',
      ['sprint review', 'sprint retrospective', 'daily scrum', 'sprint planning'],
      0, 'the review examines the outcome with stakeholders and informs future priorities. the retrospective concentrates on how the team works.',
    ],
    [
      'deployments keep slipping because reviews pile up on Fridays. the team wants to agree on an experiment to improve collaboration next sprint. which event is designed for this?',
      ['sprint review', 'sprint planning', 'sprint retrospective', 'daily scrum'],
      2, 'the retrospective examines team practices and chooses improvements. one experiment might assign review time each day and track waiting time.',
    ],
    [
      'four people each have eight working days available. training consumes six person-days in total. the team reserves four more person-days for support. what capacity remains for planned work?',
      ['18 person-days', '26 person-days', '22 person-days', '28 person-days'],
      2, 'start with 4 × 8 = 32 person-days. subtract six for training and four for support. this is a capacity estimate, not guaranteed output.',
    ],
    [
      'a team averages 30 points per sprint. half its members are away next week and one dependency is unresolved. what is the most defensible forecast approach?',
      ['estimate from remaining people and unblocked work', 'forecast the rolling three-sprint average', 'scale the average by the available headcount', 'use the result from the most recent short sprint'],
      0, 'past delivery informs a forecast. current availability, uncertainty and dependencies change how much work is realistic.',
    ],
    [
      'the team limits active work to four items including review. two are in progress and two await review. a fifth arrives with no exception. which action creates a slot within the limit?',
      ['move a waiting task to review', 'assign the new task to a free person', 'split an active task into two', 'complete an item under review'],
      3, 'waiting work still occupies capacity. finish an existing item to free a slot before pulling more work into the system.',
    ],
    [
      'a dependency threatens the sprint goal this morning. which question fits the developers’ daily scrum?',
      ['which items belong in the next sprint?', 'how should today’s work change?', 'which process experiment worked best?', 'what did users think of the increment?'],
      1, 'the daily scrum helps developers inspect progress and adapt the sprint backlog. obstacles matter because they can change what the team needs to do next.',
    ],
  ],
} as const;
