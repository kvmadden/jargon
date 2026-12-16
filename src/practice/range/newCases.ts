import type { PracticeCase } from '../types';

type Check = PracticeCase['challenges'][number];

function calculate(prompt: string, hint: string, answer: number, unit: string, why: string): Check {
  return { kind: 'number', prompt, hint, answer, unit, why };
}

function choose(prompt: string, hint: string, correct: number, options: [string, string][]): Check {
  return { kind: 'choice', prompt, hint, correct, choices: options.map(([text, why]) => ({ text, why })) };
}

// Fictional projects, datasets and team rules.
export const workCases: PracticeCase[] = [
  // https://git-scm.com/docs/git-merge-base
  {
    id: 'code-branch',
    title: 'find where the histories split',
    topic: 'Git branches and ancestry',
    programIds: [],
    termIds: [],
    concept: 'A branch names a commit. Follow its parent links backward to find its history. A merge base is a shared ancestor with no better shared descendant.',
    example: 'Two teams branch from version 4. Even if one team commits six times before the other starts, version 4 is still their common starting point until their histories rejoin.',
    evidence: {
      kind: 'table',
      caption: 'Git history from oldest to newest, with no merges',
      headers: ['branch', 'commits'],
      rows: [['main', 'J → K → M → N'], ['trial', 'J → K → T → U → V'], ['docs', 'J → D']],
    },
    challenges: [
      calculate('How many commits can you reach from trial that you cannot reach from main?',
        'Cross out every commit that also appears on main.', 3, 'commits',
        'T, U and V occur only on trial. J and K are already in the history of main.'),
      choose('A reviewer wants the changes on trial since it diverged from main. Which commit should anchor that comparison?',
        'Find the most recent commit in both histories. The docs branch is outside this review.', 1, [
          ['J', 'J is shared, but starting there would include the work in K that both branches already have.'],
          ['K', 'Both paths pass through K. Their very next commits differ, making K their merge base.'],
          ['M', 'M belongs to main alone. Comparing M with V would also pick up differences from work on main.'],
        ]),
    ],
    takeaway: 'Trace the two histories backward. Their latest shared point tells you where this review begins.',
  },
  {
    id: 'code-review',
    title: 'who can sign off on this change?',
    topic: 'pull request review',
    programIds: [],
    termIds: [],
    concept: 'A reviewer can be qualified for several parts of a change. The project decides which approvals count and whether the same person may cover multiple parts.',
    example: 'In this project each changed folder needs a different eligible reviewer. The author cannot count. One reviewer who owns two folders can cover either one.',
    evidence: {
      kind: 'table',
      caption: 'Jo wrote a change to billing, reports and export. These are all eligible owners before excluding the author.',
      headers: ['owner', 'folders', 'approved?'],
      rows: [['Jo', 'export', 'yes'], ['Ren', 'billing, reports', 'yes'], ['Kit', 'billing', 'yes'], ['Ari', 'export', 'no'], ['Lin', 'reports', 'no']],
    },
    challenges: [
      calculate('What is the minimum number of additional approvals this change needs?',
        'Set aside the author. Assign each remaining approval to a different folder.', 1, 'approval',
        'Kit covers billing and Ren covers reports. Only export still needs an independent approval.'),
      choose('Kit withdraws approval and Ren stays. Which pair of new approvals would complete the review?',
        'Reserve one independent person for each of the three folders.', 2, [
          ['Jo and Lin', 'Jo wrote the change, so this pair leaves export uncovered.'],
          ['Ari and Jo', 'Both own export. Only Ari counts, leaving Ren to cover two folders alone.'],
          ['Ari and Lin', 'Ari covers export and Lin covers reports. That frees Ren to cover billing.'],
        ]),
    ],
    takeaway: 'Match independent reviewers to the work they can cover before counting the approvals.',
  },
  {
    id: 'code-api',
    title: 'the surprisingly short second page',
    topic: 'API requests, pagination and retries',
    programIds: [],
    termIds: [],
    concept: 'A cursor tells a client where to continue reading. This API returns up to 25 rows at a time and ends the export only when next is empty. Overlap is possible.',
    example: 'A response with six rows and a next cursor still has a sequel. Pass that cursor back unchanged to request the following page.',
    evidence: {
      kind: 'table',
      caption: 'One fixed export. Each repeated ID has already appeared once on an earlier page.',
      headers: ['page', 'rows', 'repeats', 'next'],
      rows: [['1', '25', '0', 'r7'], ['2', '16', '1', 'b9'], ['3', '9', '0', 'empty']],
    },
    challenges: [
      choose('A client saves 41 rows and declares the export complete. What should it do at that point?',
        'The contract gives one end signal. Check that field on page 2.', 0, [
          ['Continue with b9', 'Page 2 supplies b9. A short page can still point to more results.'],
          ['Continue with r7', 'That was the cursor returned by page 1. Reusing it would request page 2 again.'],
          ['Stop after page 2', 'The page size is a ceiling. Only an empty next field ends this export.'],
        ]),
      calculate('After following every cursor, how many unique records should the importer write?',
        'Count all returned rows, then remove the extra occurrences of any ID.', 49, 'records',
        'The pages return 25 + 16 + 9 = 50 rows. One row repeats an earlier ID, leaving 49 unique records.'),
    ],
    takeaway: 'Read the cursor to decide when to stop. Use the record ID to decide what to keep.',
  },
  {
    id: 'code-data',
    title: 'two invoices, one price tag',
    topic: 'SQL joins and totals',
    programIds: [],
    termIds: [],
    concept: 'The grain of a table is what one row represents. Joining invoices to their items repeats an invoice total for every matching item.',
    example: 'A $12 invoice with three items appears on three joined rows. Summing those invoice totals would report $36 for one sale.',
    evidence: {
      kind: 'table',
      caption: 'Complete item detail after a join. Each invoice ID identifies one sale.',
      headers: ['invoice', 'item', 'invoice total'],
      rows: [['P', 'mug', '$40'], ['P', 'lid', '$40'], ['Q', 'bag', '$40'], ['R', 'pin', '$25']],
    },
    challenges: [
      calculate('What was total sales revenue across these invoices?',
        'Include every invoice once, even when a different customer paid the same price.', 105, 'dollars',
        'P and Q each brought in $40. R adds $25. The second item on P brings no additional invoice revenue.'),
      choose('Which calculation stays correct if three more invoices arrive for $40 each?',
        'What distinguishes two purchases that happen to cost the same amount?', 2, [
          ['Sum every item row’s invoice total', 'Each extra item on a multi-item invoice would repeat the full price.'],
          ['Sum distinct invoice amounts', 'Distinct amounts would collapse all the $40 sales into one.'],
          ['Sum one total per invoice ID', 'Group by invoice ID, keep its one consistent total, then sum across invoices.'],
        ]),
    ],
    takeaway: 'Deduplicate by the identity of the sale. Equal dollar amounts can represent different sales.',
  },
  // https://www.rfc-editor.org/rfc/rfc9111#section-4.2
  {
    id: 'code-cache',
    title: 'the clock started upstream',
    topic: 'HTTP caching and freshness',
    programIds: [],
    termIds: [],
    concept: 'For this response, max-age sets the freshness lifetime. Age reports time already spent since generation or validation. A second cache inherits that age.',
    example: 'A menu with a 60-second lifetime arrives 50 seconds old. Even when saved instantly, it has only 10 seconds of freshness left.',
    evidence: {
      kind: 'flow',
      caption: 'A shared inventory response travels to a browser. Ignore transmission time and clock differences.',
      steps: ['Origin sets max-age=180', 'Edge sends Age=105', 'Browser waits 30 seconds'],
    },
    challenges: [
      calculate('At the end of the browser wait, how many seconds of freshness remain?',
        'Subtract both the inherited age and the local wait from the lifetime.', 45, 'seconds',
        'The response is 105 + 30 = 135 seconds old. It reaches its 180-second lifetime in 45 seconds.'),
      choose('A reader returns exactly 75 seconds after the browser first received this response. Stale reuse is prohibited and an ETag is available. What saves a full download if nothing changed?',
        'A response needs a current age strictly below the freshness lifetime to remain fresh.', 1, [
          ['Reuse until the local clock reaches 180 seconds', 'That would give the response a second full lifetime and discard its age at receipt.'],
          ['Validate with the stored ETag', 'Its age is exactly 180 seconds. A conditional request lets the server confirm an unchanged copy with a 304.'],
          ['Fetch the entire response unconditionally', 'This retrieves current data but also transfers the whole body even if it is unchanged.'],
        ]),
    ],
    takeaway: 'A cache handoff preserves the time already spent. At the boundary, freshness has expired.',
  },
  // https://sre.google/workbook/implementing-slos/
  {
    id: 'code-reliability',
    title: 'a green dashboard with a red checkout',
    topic: 'service level indicators',
    programIds: [],
    termIds: [],
    concept: 'A request-based success indicator gives every eligible request equal weight. An objective can apply to the whole service or to each operation separately.',
    example: 'One failed payment out of ten pulls payment success down to 90%. Another 90 successful searches bring the combined figure up to 99%.',
    evidence: {
      kind: 'table',
      caption: 'One reporting window. Every request belongs to exactly one operation.',
      headers: ['operation', 'successes', 'requests'],
      rows: [['browse', '990', '1,000'], ['checkout', '450', '500']],
    },
    challenges: [
      calculate('What percentage of all requests succeeded?',
        'Add the successes and divide by all requests before converting to a percentage.', 96, '%',
        '1,440 of 1,500 requests succeeded. Averaging 99% and 90% would give each operation equal weight despite different traffic.'),
      choose('The launch rule requires at least 95% success on each operation. Which status belongs in the release note?',
        'Check each fraction against the threshold independently.', 0, [
          ['Hold because checkout misses', 'Checkout reaches 450 ÷ 500 = 90%. Browse clears the threshold at 99%.'],
          ['Launch because the combined rate clears 95%', 'Pooling lets the busier browse operation conceal the checkout miss.'],
          ['Hold because both operations miss', 'Compare each success count with its own request volume. Browse had only 10 failures in 1,000 attempts.'],
        ]),
    ],
    takeaway: 'Read the scope of the objective before pooling any data.',
  },
  {
    id: 'code-async',
    title: 'two workers race the clock',
    topic: 'queues and concurrency',
    programIds: [],
    termIds: [],
    concept: 'A first-in, first-out queue sets the order in which waiting jobs start. With parallel workers, a later job can still finish first.',
    example: 'Two workers start a ten-minute export and a two-minute receipt together. The receipt worker can take another job eight minutes before the export ends.',
    evidence: {
      kind: 'bars',
      caption: 'A through D enter in order at minute zero. Two workers take the next job immediately whenever free.',
      max: 8, unit: 'min',
      values: [['A', 8], ['B', 3], ['C', 4], ['D', 2]],
    },
    challenges: [
      choose('At minute 7½, which job is running on the worker that started B?',
        'The worker who starts B can take more work while A is still running.', 2, [
          ['B', 'B needs only three minutes. This worker is already on a later job.'],
          ['C', 'C starts at minute 3 and takes four minutes. It finishes at minute 7.'],
          ['D', 'B finishes at 3 and C finishes at 7. The same worker immediately starts D.'],
        ]),
      calculate('How many minutes elapse before every job has finished?',
        'Draw one timeline per worker. The later finish determines the total wait.', 9, 'minutes',
        'A occupies one worker for 8 minutes. The other processes B, C and D in 3 + 4 + 2 = 9 minutes.'),
    ],
    takeaway: 'Track the next free worker after each completion. Queue order tells you who starts next.',
  },
  // https://scrumguides.org/scrum-guide.html
  {
    id: 'code-sprint',
    title: 'why the burndown went up',
    topic: 'sprint planning and scope',
    programIds: [],
    termIds: [],
    concept: 'A burndown chart tracks the estimated work remaining. A team can complete tasks while discovering additional work needed for its sprint goal.',
    example: 'The goal is a printable receipt. Testing reveals that long names vanish. The team adds a layout fix to its plan and updates the estimate.',
    evidence: {
      kind: 'table',
      caption: 'The receipt team tracks remaining hours. Each change is recorded once.',
      headers: ['when', 'change', 'hours'],
      rows: [['Monday', 'starting work', '30'], ['Tuesday', 'completed', '9'], ['Wednesday', 'layout fix added', '4']],
    },
    challenges: [
      calculate('How many hours remain after the Wednesday update?',
        'Completed work leaves the plan. Newly discovered work enters it.', 25, 'hours',
        '30 − 9 + 4 = 25. The fix increases the remaining estimate even though the team completed nine hours of work.'),
      choose('Thursday ends with 27 hours remaining. The team removed six hours of completed work and made no other changes except adding new tasks. What explains the rise?',
        'First work out the remaining hours before the additions.', 1, [
          ['Two hours of new tasks', 'Two hours would be the net change. Starting from 25 and completing six puts the team at 19 first.'],
          ['Eight hours of new tasks', 'The six completed hours bring the estimate to 19. Adding eight gives the observed 27.'],
          ['Four hours of new tasks', 'Four added hours would bring 19 to 23. The earlier layout fix is already in Wednesday’s balance.'],
        ]),
    ],
    takeaway: 'Read the changes behind a burndown. The line alone cannot tell you how much work the team completed.',
  },
  // https://learn.microsoft.com/en-us/power-query/data-profiling-tools
  {
    id: 'bi-prepare',
    title: 'the first thousand look perfect',
    topic: 'Power Query profiling and merges',
    programIds: ['pl300-power-bi'],
    termIds: ['pl300-storage-mode', 'pl300-column-profiling', 'pl300-merge-append', 'pl300-reference-duplicate', 'pl300-unpivot'],
    concept: 'Column quality in Power Query shows valid, empty and error values. The default profile covers the first 1,000 rows. Sorting can put a whole problem outside that window.',
    example: 'A file is sorted by branch. The first branch supplies 2,000 rows, so the default profile tells you nothing about the remaining branches.',
    evidence: {
      kind: 'table',
      caption: 'A separate audit of the same file, stored in month order',
      headers: ['month', 'rows', 'empty site IDs'],
      rows: [['Jan', '1,000', '0'], ['Feb', '2,000', '60'], ['Mar', '1,000', '20']],
    },
    challenges: [
      choose('Power Query shows 0% empty site IDs. How can you check the audit against the whole file without changing the data?',
        'Look at the scope of the profile before changing any records.', 0, [
          ['Switch profiling to the entire dataset', 'The default window covers January alone. The full profile includes February and March.'],
          ['Sort newest first and keep the default profile', 'This replaces one partial view with another. March alone still omits February.'],
          ['Fill down the missing site IDs before profiling', 'That changes the values being checked and risks assigning sites to the wrong records.'],
        ]),
      calculate('What percentage of site IDs are empty across the full file?',
        'Use the total row count across all three months as the denominator.', 2, '%',
        'The audit found 80 empty IDs in 4,000 rows. February has twice the weight of either other month.'),
    ],
    takeaway: 'Before trusting a clean preview, check which records it covers.',
  },
  // https://learn.microsoft.com/en-us/dax/calculate-function-dax
  {
    id: 'bi-model',
    title: 'count the shelf once',
    topic: 'DAX measures and totals',
    programIds: ['pl300-power-bi'],
    termIds: ['pl300-star-schema', 'pl300-role-playing-dimension', 'pl300-measure-vs-column', 'pl300-calculate', 'pl300-marked-date-table', 'pl300-semi-additive'],
    concept: 'Inventory is a snapshot. You can add stock across sites at the same instant. Adding stock across days can count the same box repeatedly. This makes a closing balance semi-additive.',
    example: 'A site closes Monday with 12 boxes and Tuesday with 10. Its Tuesday closing balance is 10 even if both dates are selected.',
    evidence: {
      kind: 'table',
      caption: 'Both sites report every evening. The report currently selects all three dates.',
      headers: ['date', 'east', 'west'],
      rows: [['Apr 28', '38', '30'], ['Apr 29', '31', '22'], ['Apr 30', '24', '34']],
    },
    challenges: [
      calculate('What closing stock should the total card show for both sites together?',
        'Choose the latest selected date, then add across sites.', 58, 'boxes',
        'April 30 has 24 + 34 = 58 boxes. The older rows describe prior evenings.'),
      choose('A reader selects east only and ends the date range on April 29. Which measure will keep responding correctly as either slicer changes?',
        'The closing date belongs to the selection. Keep the site filter in force.', 2, [
          ['Return the highest stock in the selected range', 'East peaked at 38 on April 28. Its closing stock on April 29 is 31.'],
          ['Use the final date in the entire source', 'That would return 24 for east on April 30 even though the reader excluded it.'],
          ['Sum selected sites on the last selected date', 'A measure can use CALCULATE to restrict the sum to the closing date while retaining the site selection. Here it returns 31.'],
        ]),
    ],
    takeaway: 'For closing stock, choose the date first. Then sum the sites in scope.',
  },
  // https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-analytics-pane
  {
    id: 'bi-read',
    title: 'can the call desk keep up?',
    topic: 'Power BI visuals and forecasts',
    programIds: ['pl300-power-bi'],
    termIds: ['pl300-edit-interactions', 'pl300-drillthrough', 'pl300-key-influencers', 'pl300-paginated-report', 'pl300-forecast'],
    concept: 'A forecast on a Power BI line chart extends a time series. The center gives a point estimate. The shaded band shows uncertainty around that estimate.',
    example: 'A forecast of 100 calls with a band from 80 to 120 lets a manager test a busy scenario at 120. Actual demand could still fall outside that range.',
    evidence: {
      kind: 'table',
      caption: 'Forecast chart tooltips for three upcoming shifts. Each shift can handle 160 calls.',
      headers: ['shift', 'low', 'forecast', 'high'],
      rows: [['Mon', '125', '145', '165'], ['Tue', '130', '158', '186'], ['Wed', '100', '139', '178']],
    },
    challenges: [
      calculate('For a stress test at the upper edge of each band, what is the largest single-shift shortfall?',
        'Compare each high value with the capacity of that same shift.', 26, 'calls',
        'The gaps are 5, 26 and 18 calls. Tuesday has the largest gap at 186 − 160 = 26.'),
      choose('The team updates its slide to describe Wednesday. Which sentence is supported by the chart?',
        'Compare the center with capacity, then check both edges of the band.', 1, [
          ['Wednesday will have exactly 21 spare slots.', 'That is the difference from the point estimate. Wednesday’s actual demand is still unknown.'],
          ['The center fits capacity, but the band includes overload.', 'The center is 139 and capacity is 160. The band extends up to 178, making overload a useful scenario to test.'],
          ['Wednesday cannot exceed 178 calls.', 'The upper edge describes model uncertainty. It does not cap the number of people who can call.'],
        ]),
    ],
    takeaway: 'Keep the forecast, the uncertainty range and the operating limit separate.',
  },
  // https://learn.microsoft.com/en-us/power-bi/guidance/rls-guidance
  {
    id: 'bi-share',
    title: 'the extra sites in the report',
    topic: 'Power BI row-level security',
    programIds: ['pl300-power-bi'],
    termIds: ['pl300-workspace-roles', 'pl300-row-level-security', 'pl300-gateway', 'pl300-endorsement'],
    concept: 'For a Power BI Viewer, row-level security roles can grant access directly or through group membership. Multiple roles are additive. A row is visible if any assigned role allows it.',
    example: 'A Viewer with one role for A and B and another for B and C can see A, B and C. The shared site B appears only once.',
    evidence: {
      kind: 'table',
      caption: 'A Viewer has the three assignments below and no other access. The model has one row per site.',
      headers: ['role', 'access via', 'sites'],
      rows: [['home', 'direct', 'A, B'], ['relief', 'group', 'B, C, D'], ['training', 'group', 'D, E']],
    },
    challenges: [
      calculate('With no report filters applied, how many distinct site rows are visible?',
        'Combine the three lists and count each letter once.', 5, 'sites',
        'The roles together grant A through E. B and D each appear in two lists but identify only one row apiece.'),
      choose('The temporary assignments end. The Viewer should retain only A and B. Which change produces that result?',
        'Identify every membership that still grants any of C, D or E.', 0, [
          ['End both temporary group memberships and keep home', 'Only the home role remains. Verify that the Viewer now sees just A and B.'],
          ['Remove relief and keep training', 'Training still grants D and E, even with relief removed.'],
          ['Keep all memberships and add an A-only role', 'An additional role can grant rows. It cannot subtract the existing grants for C, D and E.'],
        ]),
    ],
    takeaway: 'Trace both direct and inherited role assignments when a Viewer sees unexpected rows.',
  },
];
