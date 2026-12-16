// Fictional exercises with supplied thresholds. Background on method definitions:
// https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf
// https://www.ihi.org/library/model-for-improvement/establishing-measures
export const field = {
  'coverage': [
    [
      'a refill report starts at the first fill on day 21 and ends on day 120, inclusive. a person has 74 covered days. which PDC belongs in this report?',
      ['61.7%', '74%', '74.7%', '80%'],
      1, '120 − 21 + 1 gives 100 observed days. the days before the first fill stay outside this window.',
    ],
    [
      'a 14-day fill on day 1 is followed by another on day 11. carry unused supply of this same drug forward. when does the next uncovered day begin?',
      ['day 25', 'day 28', 'day 29', 'day 32'],
      2, 'the first fill covers days 1–14. shift the refill to days 15–28. using the second claim date alone would lose four days.',
    ],
    [
      'an audit counts a day once if any qualifying drug is available. drug A covers days 1–20, drug B days 16–30. neither supply shifts. how many days count?',
      ['30', '35', '25', '29'],
      0, 'the overlap on days 16–20 contributes five days only once. the union runs from day 1 through day 30.',
    ],
    [
      'there are 12 days left in a 100-day window. a member has 69 covered days and no supply left. at most how many more days can be uncovered while still reaching 80%?',
      ['zero', 'two', 'three', 'one'],
      3, 'the member needs 11 more covered days. one of the 12 remaining days can be uncovered.',
    ],
    [
      'in a 60-day audit ending today, a new 30-day supply starts on day 54. the prior supply ended on day 45. how many days does the new fill add to this audit?',
      ['6', '7', '15', '30'],
      1, 'days 54–60 count, including both endpoints. later supply cannot repair earlier gaps or extend this audit.',
    ],
    [
      'a 30-day claim is reversed. its replacement, paid on the same date, supplies 15 days. the report uses final paid records and the full supply fits the window. what survives?',
      ['two fills and 45 days', 'one fill and 30 days', 'one fill and 15 days', 'no fills or supply'],
      2, 'pair the reversal with the claim it canceled. the replacement remains a separate valid fill.',
    ],
    [
      'an apparent 40-day gap begins on a plan switch. what check separates a lapse in supply from a lapse in observation?',
      ['compare past gap lengths', 'restart at the next paid fill', 'compare daily dose estimates', 'reconcile enrollment with both feeds'],
      3, 'a gap in observation can look like a gap in supply. check the enrollment dates and claims captured across the change.',
    ],
    [
      'two members each have 85 covered days in a 100-day period. the team needs to identify breaks of more than a week. what should it compare?',
      ['longest uncovered stretch', 'total uncovered days', 'mean days between paid fills', 'number of distinct gaps'],
      0, 'the same 15 uncovered days can occur in one block or several short gaps. the longest run tests the one-week limit directly.',
    ],
  ],
  'stars': [
    [
      'a practice measure requires individual PDC of at least 80%. four eligible members have 79%, 80%, 81% and 100%. what rate enters the contract calculation?',
      ['80%', '85%', '75%', '60%'],
      2, 'three of four meet the rule, including the member exactly at 80%. averaging the four PDC values answers a different question.',
    ],
    [
      'one contract has 9 of 10 members at goal in a small site and 63 of 90 in a large site. the groups are disjoint. what is the contract rate?',
      ['72%', '80%', '70%', '90%'],
      0, 'combine members first. 72 of 100 meet the goal. the simple average of site percentages gives the small site too much weight.',
    ],
    [
      'a mock rating awards four stars at 82% and five at 89%. the rate moves from 83% to 88%. what changed?',
      ['5 points and one star gained', '6% relative and one star gained', '5% relative and no star change', '5 points and no star change'],
      3, 'the rate rises five percentage points inside the same band. the next cut point remains out of reach.',
    ],
    [
      'a fictional summary uses two measures. access has 5 stars at weight 1 and adherence has 3 at weight 3. what is the unrounded summary?',
      ['4.00', '3.50', '3.25', '4.50'],
      1, 'the weighted total is 5 + 9 = 14. divide by the total weight of four. averaging the two stars equally would give four.',
    ],
    [
      'a practice contract has 82 of 100 members meeting a target. an audit removes ten ineligible records, all previously counted as successes. what is the corrected rate?',
      ['72%', '82%', '91.1%', '80%'],
      3, 'remove ten from both counts. 72 of 90 is 80%. removing only denominator records would overstate performance.',
    ],
    [
      'a mock four-star floor is exactly 85%. 50 of 59 qualify so the display rounds to 85%. holding enrollment fixed, what is the minimum number of additional successes needed?',
      ['0', '2', '1', '3'],
      2, '0.85 × 59 = 50.15. the first whole number clearing that floor is 51. the display can round a rate up without making another member eligible for the numerator.',
    ],
    [
      'a weighted score has fixed total weight 10. one measure at weight 3 gains a star. another at weight 2 loses a star. what is the net change?',
      ['+0.30', '+0.10', '0.00', '+0.50'],
      1, 'one weighted point remains after the loss cancels two of the three gained. divide by ten.',
    ],
    [
      'a mock contract has a rate of 84% in both years. the four-star cutoff moves from 83% to 86%. three starts at 78% and five at 92%. which pair of ratings follows?',
      ['4 then 3', '3 then 3', '4 then 4', '3 then 4'],
      0, '84% cleared the old four-star floor and misses the new one. the same rate can earn different ratings under different cutoffs.',
    ],
  ],
  'launch': [
    [
      'a launch team wants to shorten pickup delays. payer approval and ordering both work. stock sits unopened for two days after delivery at one location. who can test the bottleneck first?',
      ['the site ordering lead', 'the distribution dispatcher', 'the pickup service lead', 'the site receiving lead'],
      3, 'the lag begins after delivery. trace the steps from the receiving scan to available stock with the person who controls that queue.',
    ],
    [
      'orders ship and scan correctly. denials begin immediately after a coverage update and follow one payer across all pharmacies. which item should the launch team check first?',
      ['the common product identifier', 'the payer’s new coverage edits', 'the wholesaler’s item crosswalk', 'the chain’s submission format'],
      1, 'a common rejection within one plan points upstream to coverage or claim processing. product and delivery faults would usually cross plans at a site.',
    ],
    [
      'a distributor says a new item is now orderable. which evidence best verifies the full path to a pilot pharmacy?',
      ['match a test order to site receipt', 'check the active catalog', 'verify distributor dispatch', 'confirm the branch account'],
      0, 'a successful order and matching receipt test both ordering and delivery. a visible catalog entry establishes only one step.',
    ],
    [
      'a pilot tracks first pickup within seven days of receipt. all 120 prescriptions have a full week of follow-up. 100 claims pay, 96 are ready, 84 leave by day seven. what is the result?',
      ['84%', '80%', '70%', '87.5%'],
      2, '84 ÷ 120 is 70%. limiting the denominator to paid or ready orders removes earlier barriers.',
    ],
    [
      'the payer, distributor and pharmacy each report 98% success, using different order lists. what would most directly test where people stall across the handoffs?',
      ['compare rejections by stage', 'rank stages by mean wait', 'multiply the stage success rates', 'link stage dates in one cohort'],
      3, 'trace the same cases through each step. multiplying success rates requires compatible conditional denominators that these reports lack.',
    ],
    [
      'patients say they cannot leave work before the pharmacy closes. their prescriptions are already paid and ready. which pilot best tests that explanation without changing outreach?',
      ['send reminders later', 'add a noon express lane', 'try an evening window', 'prepare orders earlier'],
      2, 'an evening option changes access after work. noon staffing and faster preparation can shorten waits without helping someone unable to come in.',
    ],
    [
      'four pilot sites need 12 starter units each. the distributor has 45. what is the maximum number of fully supplied sites and how many units remain?',
      ['3 sites, 9 units', '3 sites, 3 units', '4 sites, 0 units', '2 sites, 21 units'],
      0, 'three sites consume 36 units and leave nine. the fourth would need three more units.',
    ],
    [
      'a pilot authorizes each shift separately after a skills check. day staff passed it. evening staff attended training but have not completed the check. the manager who trained both can cover evenings. what is the widest launch permitted today?',
      ['both shifts after training', 'day shift under its own clearance', 'both with the manager on duty', 'wait for a joint launch'],
      1, 'day staff meet the condition. attendance or a supervisor cannot substitute for an individual check, and shifts can start independently.',
    ],
  ],
  'support': [
    [
      'an outreach pilot counts people reached at least once. 72 live conversations include 12 repeat contacts beyond the first. 100 people qualified. what was reach?',
      ['72%', '60%', '83.3%', '88%'],
      1, 'remove the 12 extra conversations. 60 distinct people out of 100 had a live contact.',
    ],
    [
      'a store shifts phone staff to outreach. first pickups get faster. which balancing measure checks whether other callers still get through to a person?',
      ['mean wait for answered calls', 'call duration by service team', 'same-day callback completion', 'share hanging up before service'],
      3, 'callers who hang up before service reveal a possible cost of the staffing change. outreach volume and pickup speed describe the intended work.',
    ],
    [
      'a program enrolls everyone who answers the first outreach call. 92% of enrollees pick up. to estimate pickup for the original eligible roster, whose pickup outcomes must be added?',
      ['all first-call nonresponders', 'everyone reached on a later try', 'only people never reached', 'matched enrollees from other sites'],
      0, 'the denominator includes everyone initially eligible. later responders and people never reached both belong in it.',
    ],
    [
      'a program allows six minutes per eligible person on average. 50 people qualify. staff spend 240 minutes calling and 90 documenting. both count. how much time must they recover?',
      ['90 minutes', '60 minutes', '30 minutes', 'zero minutes'],
      2, 'the allowance is 300 minutes. calls plus documentation use 330. overlooking notes would hide the overrun.',
    ],
    [
      'pilot sites start support on day three. comparison sites offer none. what comparison of days three through seven best targets people who could still benefit at first contact?',
      ['all referrals versus all referrals', 'responders versus all controls', 'reached versus unreached at pilot sites', 'those waiting at day three in each arm'],
      3, 'apply the same starting condition in both arms. including prior pickups dilutes the question, and selecting responders can bias the comparison.',
    ],
    [
      'two support teams reach 80% and 60% of their eligible rosters. among people reached, 50% and 75% pick up, respectively. which team has the higher share both reached and picked up?',
      ['first by 20 points', 'second by 5 points', 'first by 10 points', 'second by 25 points'],
      1, 'multiply each reach rate by its conditional pickup rate. the joint shares are 40% and 45%. this leaves pickups among unreached people unknown.',
    ],
    [
      'the pilot pauses if either complaints exceed 3 per 100 or unresolved cases exceed 10%. there are 6 complaints among 200 people and 24 unresolved cases. which condition triggers?',
      ['complaints only', 'both conditions', 'unresolved cases only', 'neither condition'],
      2, 'six per 200 equals three per 100, exactly at the allowed limit. 24 ÷ 200 is 12%, above the unresolved-case limit.',
    ],
    [
      'an intake team promises a warm handoff. the next team must accept each case before intake closes it. what record best tests that promise?',
      ['acceptance and closure times by ID', 'daily transfers versus acceptances', 'message delivery time by case ID', 'time from initial call to closure'],
      0, 'compare the two events on each case. equal totals could still hide missing or late acceptances.',
    ],
  ],
  'economics': [
    [
      'a program has a $360 setup cost plus $4 for each of 60 eligible people. it generates 15 extra pickups worth $50 each. what is the modeled net ROI?',
      ['125%', '25%', '108.3%', '20%'],
      1, 'cost is $360 + $240 = $600. the $750 benefit leaves $150 net. divide net benefit by the full cost.',
    ],
    [
      'a sponsor requires at least 20% net ROI on a $1,000 pilot. each extra pickup contributes $40. what is the minimum number of additional pickups that will qualify?',
      ['25', '26', '30', '35'],
      2, 'a 20% return requires $1,200 in total benefit. divide by $40. 25 extra pickups would only break even.',
    ],
    [
      '72 of 100 people in a pilot pick up. under usual care, 120 of 200 do. applying the usual-care rate to the pilot group, how many incremental pickups does the model assign to the pilot?',
      ['12', '24', '48', '60'],
      0, 'usual care converts 60%. expect 60 pickups per 100 without the pilot. the difference is 72 − 60.',
    ],
    [
      'a program reports $2,000 gross benefit and $1,500 in vendor fees. finance adds 20 hours of staff time at $30 per hour. what is the revised net benefit?',
      ['+$500', '+$100', '−$600', '−$100'],
      3, 'staff time adds $600 to cost. $2,000 − $1,500 − $600 leaves a loss of $100.',
    ],
    [
      'eight additional pickups require $320 in setup and $30 in labor per extra pickup. what minimum contribution per pickup before these costs breaks even?',
      ['$30', '$40', '$70', '$80'],
      2, 'allocate $320 across eight additional pickups for $40 each, then add $30 in variable labor. $40 covers setup alone.',
    ],
    [
      'a pilot site completes 30 more pickups than its comparator. each extra pickup is worth $40 and the pilot costs $900. if only half of that difference comes from the pilot, what is net ROI to the nearest percent?',
      ['+33%', '−33%', '−50%', '+67%'],
      1, '15 attributable pickups create $600. the $300 loss divided by $900 is about −33%. using all 30 pickups would reverse the result.',
    ],
    [
      'two feasible projects each fit the budget but only one can run. A earns 50% net ROI on $400. B earns 25% on $1,200. which maximizes net dollars?',
      ['A by $100', 'A by $200', 'they tie at $300', 'B by $100'],
      3, 'multiply each cost by its net ROI. A adds $200 and B adds $300. maximizing return per dollar can produce a different ranking.',
    ],
    [
      'a model counts $60 per extra pickup and a separate $20 dispensing margin. finance confirms the $60 already contains that margin. how should 25 extra pickups be valued?',
      ['$1,500', '$2,000', '$1,000', '$500'],
      0, 'count the $60 once. adding the embedded margin again would inflate projected benefit by $500.',
    ],
  ],
  'mc-pdc': [
    [
      'this exercise requires two distinct fill dates and at least 91 days from first fill through day 180, inclusive. which history clears both checks?',
      ['days 91 and 160', 'two fills on day 80', 'days 90 and 170', 'one fill on day 60'],
      2, 'day 90 through day 180 spans 91 days. day 91 starts a 90-day period. multiple transactions on one date still give only one date.',
    ],
    [
      'a simplified 100-day statin audit has 30-day fills of the same ingredient on days 1, 21 and 76. carry early supply forward. what is PDC?',
      ['75%', '80%', '90%', '85%'],
      3, 'the first two fills supply days 1–60. the last adds days 76–100, just 25 days. the 15-day gap stays uncovered.',
    ],
    [
      'a roster contains 120 people. 20 are excluded. of those remaining, 76 exceed 80% PDC and eight hit exactly 80%. the measure uses at least 80%. what rate goes on the report?',
      ['84%', '70%', '76%', '63.3%'],
      0, 'count the eight at the boundary along with the 76 above it. after exclusions, 84 of 100 eligible members qualify.',
    ],
    [
      'a 120-day treatment period has 95 covered days. the exercise applies an exact 80% threshold. how many additional days within that period would reach it?',
      ['zero', 'one', 'four', 'five'],
      1, '0.80 × 120 = 96. the current 79.17% falls short by one day.',
    ],
    [
      'a statin dashboard displays 80% after rounding 99 covered days out of 124. the practice rule compares the exact fraction with 80%. which classification fits?',
      ['meets at exactly 80%', 'meets after display rounding', 'falls short by two days', 'falls short by one day'],
      3, 'the target is 99.2 days. covered days are whole days, so it takes 100. a rounded display can hide this boundary.',
    ],
    [
      'a 30-day refill moves from day 27 to day 23. the first supply covers days 1 through 30. with same-drug carry-forward, how many days through day 60 does that change add or remove?',
      ['add four days', 'lose four days', 'no change', 'add eight days'],
      2, 'either early refill begins contributing on day 31. moving the claim changes overlap at pickup but leaves the last covered day at 60.',
    ],
    [
      'a plan compares two otherwise eligible members. one has 90 covered days of 100 and the other 90 of 120. what share meets an 80% PDC threshold?',
      ['50%', '75%', '81.8%', '100%'],
      0, 'the two PDC values are 90% and 75%. classify each person before calculating the plan rate. pooled days answer a different question.',
    ],
    [
      'a member’s paid-claims report shows 98% PDC over 100 days. which statement follows without observing actual use?',
      ['98 doses were taken', '98 days had modeled supply', '98% of fills were collected', 'the longest gap was two days'],
      1, 'a claims model estimates availability. two uncovered days can be separate or consecutive, and the transactions alone cannot establish ingestion.',
    ],
  ],
  'ai-review': [
    [
      'a filing assistant labels every one of 2,000 packets complete. independent review finds 20 incomplete packets. what are accuracy and sensitivity for finding incomplete packets?',
      ['99% and 99%', '100% and 0%', '99% and 0%', '1% and 100%'],
      2, '1,980 complete packets were correctly passed. none of the 20 incomplete packets was flagged. common cases dominate accuracy.',
    ],
    [
      'reviewers confirm 36 incomplete packets among 60 alerts. another four incomplete packets passed. what is the positive predictive value of an alert?',
      ['90%', '60%', '40%', '66.7%'],
      1, 'positive predictive value uses all flags as its denominator. 36 ÷ 60 = 60%. 36 ÷ 40 would answer how many incomplete packets were caught.',
    ],
    [
      'all flagged packets have verified outcomes. the team wants to estimate the total number of missed incomplete packets without assuming the model works equally well across channels. which additional sample fits?',
      ['disputed alerts across all channels', 'unflagged packets from the busiest queue', 'unflagged packets near the threshold', 'a random sample of all unflagged packets'],
      3, 'false negatives sit among unflagged packets. independently check a representative sample and use its sampling fraction to estimate the missed count.',
    ],
    [
      'a silent trial compares predictions with routine decisions. which arrangement keeps the model from influencing the reference decision?',
      ['show scores once decisions lock', 'show flags after initial review', 'show final reviewers the scores', 'sort the queue by model risk'],
      0, 'hiding outputs through the final decision preserves the routine comparison. even changing queue order can influence what reviewers see first.',
    ],
    [
      'the pilot needs at least 90% sensitivity in each channel. it catches 95 of 100 incomplete uploads and 7 of 10 incomplete scans. with fixed denominators, how many more catches are required?',
      ['none, pooled performance clears', 'one more scan', 'two more scans', 'five more uploads'],
      2, 'nine of ten scans are needed. uploads already pass. pooling 102 of 110 hides the scan shortfall.',
    ],
    [
      'an assistant flags 12% of 500 packets daily. each flag requires four staff minutes. the team has three hours available. how far over capacity is review?',
      ['60 minutes', '20 minutes', '45 minutes', 'zero minutes'],
      0, '60 flags require 240 minutes. three available hours give 180 minutes. a workflow can fail even if the model classifies well.',
    ],
    [
      'several packets reappear with new IDs after minor corrections. which split gives the cleanest test of a model on entirely new cases from the same sites?',
      ['reserve the latest submission per case', 'reserve random rows across all sites', 'split by the day each copy arrived', 'reserve complete case histories before tuning'],
      3, 'split by underlying case so that a nearly identical resend cannot appear on both sides. a new row ID alone provides no separation.',
    ],
    [
      'flags double after a scanner change. what comparison separates more genuinely incomplete packets from more false alarms?',
      ['flag rates by scanner model', 'audit flagged and passed cases by period', 'average review times in both periods', 'compare alert scores before and after'],
      1, 'independent labels in both periods reveal true prevalence and false positive rates. an alert-only sample misses unflagged cases.',
    ],
  ],
  'ops-capacity': [
    [
      'two people have 14 and 16 free minutes. each callback takes six uninterrupted minutes and must stay with one caller. how many complete calls fit?',
      ['5', '4', '3', '6'],
      1, 'each person fits two calls. the spare two minutes and four minutes belong to different people, so they cannot form another call.',
    ],
    [
      'a team starts with 18 requests. 7 more arrive and 16 are completed. two of the completed requests reopen. how many remain open?',
      ['7', '9', '11', '13'],
      2, '18 + 7 − 16 + 2 = 11. reopening work adds it back to the queue.',
    ],
    [
      'in steady operation, intake can prepare 20 packets per hour, review clears 12 and dispatch sends 16. a change raises review to 18. what is the maximum sustained gain in completed packets per hour?',
      ['4', '6', '8', '2'],
      0, 'the original bottleneck was review at 12. after the change, dispatch limits output to 16, so only four of the six extra review slots add throughput.',
    ],
    [
      'of 60 minutes, the first 20 are protected counter time and the next ten are for handoff. six calls each take six minutes. how much uninterrupted relief covers the calls that cannot fit?',
      ['zero minutes', '12 minutes', '10 minutes', '6 minutes'],
      3, '30 minutes remain together, enough for five calls. the sixth requires six minutes of relief.',
    ],
    [
      'north has 20 calls pending, four due by noon and capacity for four before noon. south has eight pending, six due by noon and capacity for three. where do three extra call slots prevent the most misses?',
      ['two north, one south', 'all three south', 'all three north', 'one north, two south'],
      1, 'north can handle every imminent promise. south has three more due than it can finish. total workload alone would point the wrong way.',
    ],
    [
      'a queue receives 15 requests per hour and completes 18 per hour. both rates stay constant while work is available. how long to clear a backlog of 24?',
      ['80 minutes', '3 hours', '8 hours', '6 hours'],
      2, 'only three completions per hour reduce the backlog after absorbing arrivals. 24 ÷ 3 = 8 hours.',
    ],
    [
      'an analyst can process six renewals or four new applications in 30 minutes. tasks have fixed lengths. how long will two new applications and three renewals take?',
      ['30 minutes', '25 minutes', '35 minutes', '37.5 minutes'],
      0, 'two new applications take 15 minutes at 7.5 each. three renewals take 15 minutes at five each. a single blended rate would ignore task mix.',
    ],
    [
      'one caller starts at 11:30. five calls take five minutes each. a ten-minute briefing starts at 11:43. calls cannot straddle the briefing. how many finish by noon?',
      ['two', 'four', 'five', 'three'],
      3, '13 minutes before the briefing fit two calls. seven minutes after it fit one. the leftover three and two minutes cannot be combined.',
    ],
  ],
  'customer-pbr': [
    [
      'a customer tracks one group of 200 orders. 172 are paid, 150 ready and 123 picked up by the deadline. where is the largest loss in count?',
      ['receipt to payment', 'payment to ready', 'ready to pickup', 'the last two steps tie'],
      0, 'subtract adjacent counts. the losses are 28, 22 and 27. the largest headcount loss can differ from the largest percentage loss.',
    ],
    [
      'of 100 first orders, 80 pay, 64 are ready and 48 are picked up. which step loses the largest share of those entering that step?',
      ['receipt to payment', 'payment to ready', 'ready to pickup', 'all three lose the same share'],
      2, 'losses are 20/100, 16/80 and 16/64. the last two lose the same number, but the final step loses 25% of its entrants.',
    ],
    [
      'a monthly review shows 70 of 100 prescriptions picked up last month and 84 of 140 this month. which headline is accurate?',
      ['14 more pickups and a 14-point gain', '14 more pickups and a 10-point drop', '10 fewer pickups and a 14-point drop', '14 more pickups and a 10% relative drop'],
      1, 'the count rose by 14. the rate fell from 70% to 60%, down ten percentage points. report volume and conversion together.',
    ],
    [
      'the same intake cohort has 120 prescriptions ready but 126 first pickups. each order must pass through both steps in sequence. what most directly tests the contradiction?',
      ['audit unique activity dates', 'compare totals by location', 'match patient IDs across steps', 'link ready and pickup events by order ID'],
      3, 'match on the order ID, check event order and look for repeated first pickups. a patient can have multiple orders, so patient counts can mask the defect.',
    ],
    [
      'both months start with 100 orders. paid, ready and collected counts go from 90, 80, 70 to 95, 75, 68. where did the number lost between steps increase, and by how much?',
      ['paid to ready by 10', 'received to paid by 5', 'ready to collected by 3', 'paid to ready by 5'],
      0, 'paid but unready rose from 10 to 20. the ready total fell by five, but five more orders also arrived at that step.',
    ],
    [
      'a buyer says unaffordable copays explain ready prescriptions left on the shelf. which evidence most directly checks that explanation?',
      ['average copay across paid claims', 'pickup rate among high copays only', 'barriers and pickup by copay band', 'copays for people who collected'],
      2, 'include orders left behind and those collected. pair patterns in cost with reported reasons. a price difference alone cannot establish the cause.',
    ],
    [
      'a reporting quarter ends Friday. the customer wants seven-day pickup for every referral received that quarter. which approach gives the last referral a fair chance?',
      ['score all open cases as missed on Friday', 'follow the same group for seven more days', 'exclude all referrals from the final week', 'roll the intake window forward seven days'],
      1, 'allow the final referral seven days. the intake period stays fixed even when observation extends into the next quarter.',
    ],
    [
      'a buyer tests ready alerts for 14 days against comparison sites. which day-21 review tests the goal of increasing collection within a week for all trial orders?',
      ['compare seven-day pickup among readers', 'compare time to pickup by arm', 'compare pickup among those reached', 'compare seven-day pickup by arm'],
      3, 'day 21 allows the last order a full week. include all trial orders in each arm. opening an alert and eventually collecting are both post-enrollment filters.',
    ],
  ],
  'customer-time-to-fill': [
    [
      'four referrals fill after 1, 2, 8 and 20 days. six more remain open at day 21. what is the median time among completed fills?',
      ['2 days', '5 days', '7.75 days', '8 days'],
      1, 'average the two central completed times, 2 and 8. the result describes four completers. six people remain outside that calculation.',
    ],
    [
      'of 90 referrals, 45 fill by day three and 63 by day ten. none leave observation. among those waiting after day three, what fraction fill by day ten?',
      ['20%', '28.6%', '70%', '40%'],
      3, '18 additional fills occurred among 45 still waiting. dividing by all 90 gives the change in overall completion.',
    ],
    [
      'A fills 35 of 100 referrals by day seven and B fills 150 of 200. A’s median among completed referrals is two days and B’s is four. which comparison of seven-day completion rates is accurate?',
      ['B by 40 percentage points', 'A by 50% relative', 'B by 115 percentage points', 'B by 40% relative'],
      0, 'convert counts to 35% for A and 75% for B. the shorter median among A’s completed cases cannot make up for the 40-point completion gap.',
    ],
    [
      'a vendor changes time zero from referral receipt to authorization. the customer still wants the median total wait from referral to dispensing. with all timestamps available, how should the analyst compare quarters?',
      ['add the median delays at each step', 'add the mean authorization delay', 'rebuild each referral’s full interval', 'use only postapproval waits in both'],
      2, 'the target includes time awaiting approval. recompute individual elapsed times from one origin. adding an average delay to a median cannot recover the total median.',
    ],
    [
      '80 referrals arrived two weeks ago. of 20 arriving yesterday, six have already filled. which group gives a fully observed seven-day completion rate today without selecting on outcome?',
      ['all 100 referrals', 'the 80 older plus six filled', 'all referrals already filled', 'the 80 earlier referrals'],
      3, 'include everyone in the fully observed intake group, whether filled or open. apply the same intake cutoff even to recent referrals already filled.',
    ],
    [
      'last week a pharmacy focused on the oldest open referrals. the median among fills completed that week rose and the old backlog shrank. what best tests whether newer referrals slowed down?',
      ['compare day-seven rates by intake week', 'compare longest waits completed', 'drop late fills from each median', 'compare counts of open cases'],
      0, 'clearing old cases changes the mix of finished work. following comparable arrivals for the same duration addresses the experience of new referrals.',
    ],
    [
      'a study ends on day 14. a referral remains unfilled and observable through day 14. in a time-to-first-fill analysis, how should it enter the data?',
      ['as an event at day 14', 'as left-censored at day 14', 'as right-censored at day 14', 'as excluded from all risk sets'],
      2, 'the record contributes observed waiting time through day 14. the eventual fill time is unknown, so no fill event is assigned.',
    ],
    [
      'a referral arrives Monday at 3 p.m. and fills Wednesday at 9 a.m. the report measures elapsed hours with no clock changes. how long did it take?',
      ['18 hours', '42 hours', '48 hours', '66 hours'],
      1, 'Monday afternoon to Tuesday afternoon takes 24 hours. another 18 reaches Wednesday morning. calendar-date subtraction would lose the time of day.',
    ],
  ],
  'customer-outreach': [
    [
      'attendance rises from 30% to 42% at pilot sites and 35% to 44% at comparison sites. what is the pilot’s change minus the comparison change?',
      ['−2 points', '+12 points', '+3 points', '+9 points'],
      2, 'the gains are 12 and 9 points. subtracting final rates would describe the end-of-period gap, a different quantity.',
    ],
    [
      'pilot attendance falls from 62% to 57%. comparison attendance falls from 65% to 55%. what can the review fairly say about the observed changes?',
      ['pilot fell 5 points less', 'pilot rose 5 points', 'pilot fell 2 points more', 'pilot fell 10 points less'],
      0, 'both sites declined. the pilot’s change was −5 versus −10, so the relative change favors the pilot by five points despite the absolute drop.',
    ],
    [
      'pilot sites start lower, include more stores and gain four points per month before launch. comparison sites stay flat. which observation most challenges a difference-in-differences interpretation?',
      ['the difference in baseline rates', 'the imbalance in number of sites', 'the common monthly reporting cycle', 'the pilot’s distinct prelaunch trajectory'],
      3, 'the comparison should approximate how the pilot would have changed without launch. a preexisting climb weakens that assumption even if the baseline gap is adjusted away.',
    ],
    [
      'the agreement allows four staff minutes per invitation. 240 invitations use 18 hours of staff time. how much time must the team save at that volume?',
      ['60 minutes', '120 minutes', '180 minutes', '240 minutes'],
      1, 'the limit is 960 minutes. actual work consumed 1,080. saving 30 seconds per invite would recover the two hours.',
    ],
    [
      'two teams use the same script but different documentation software. one takes twice as long entering data. which design best separates worker speed from software effects?',
      ['compare median times on matched shifts', 'match users by tenure and role', 'have each user try both systems', 'compare entry time by software group'],
      2, 'use equivalent tasks in counterbalanced order. the same callers serve as their own comparison, making a persistent software delay easier to spot.',
    ],
    [
      'coaching asks staff to offer two appointment times whenever both are available. which rate measures adoption of that skill?',
      ['both offered per eligible call', 'bookings per completed call', 'both offered per booked visit', 'visits kept per invitation'],
      0, 'count offers across all eligible calls, including people who decline. restricting to bookings can make adoption look better than it was.',
    ],
    [
      'a comparison store starts using the pilot script halfway through. the script helps both groups equally while in use. what bias does this introduce in the full-period pilot advantage?',
      ['exaggerates the advantage', 'shrinks the advantage', 'leaves the advantage unchanged', 'reverses the advantage'],
      1, 'the comparison group receives part of the intervention. its improvement subtracts from the contrast that would have been observed without crossover.',
    ],
    [
      'callers book 40 of 100 invitees and 30 attend. after coaching, they book 50 of 100 and 30 attend. what changed?',
      ['attendance per invite rose 10 points', 'attendance per booking stayed flat', 'both attendance rates rose', 'attendance per booking fell 15 points'],
      3, '30/40 is 75% and 30/50 is 60%. attendance per invite stayed at 30%. extra bookings did not produce more visits.',
    ],
  ],
  'customer-review': [
    [
      'a clearance covers one message and its placement together. the team keeps the same wording but adds email to the approved portal plan. how can it use the existing clearance in full?',
      ['use both channels for current members', 'resubmit the portal and email together', 'pilot email with existing portal users', 'run portal copy and seek email clearance'],
      3, 'the approved scope includes one channel. identical text does not extend that scope. the existing portal option remains available.',
    ],
    [
      'the vendor charges the full fee at 4 p.m. releasing the slot takes 15 minutes. the team requires another ten minutes of buffer. what is the latest decision time?',
      ['3:35 p.m.', '3:45 p.m.', '3:50 p.m.', '3:25 p.m.'],
      0, 'work backward 25 minutes from 4 p.m. a 3:45 decision would leave time for processing but none for the required buffer.',
    ],
    [
      'the customer shortens a two-day response promise to one day. operations must approve the capacity behind a faster promise. which record clears the revised commitment?',
      ['operations’ two-day staffing plan', 'customer consent to the new copy', 'service lead’s one-day authorization', 'a pilot’s one-day response report'],
      2, 'the service owner must authorize capacity for the new commitment. a pilot result informs that decision but cannot authorize the promise.',
    ],
    [
      'approval applies to one exact file. two files have the same title in the vendor folder. what check best confirms which version may run?',
      ['compare upload timestamps', 'match the approved file hash', 'match file type and byte count', 'compare the visible page text'],
      1, 'a matching content hash links the release candidate to the approved file. titles, dates and sizes can coincide across versions.',
    ],
    [
      'release requires editorial and privacy clearance on one version. editorial cleared v3, privacy cleared v2. the only change was formatting. which file is ready?',
      ['v3 based on recency', 'v2 as the source', 'both with identical copy', 'neither under this rule'],
      3, 'the two approvals attach to different files. reconcile versions and obtain the missing review for the selected copy.',
    ],
    [
      'an unapproved draft is already queued for 200 live addresses. ten sends finish before discovery. the vendor stores queued copies separately from templates. what is the priority?',
      ['suspend the live delivery job', 'suppress the next scheduled batch', 'withdraw the source template', 'request recall of the first ten'],
      0, 'stop the active queue so the remaining 190 do not go out. preserve the log and assess the ten completed sends. withdrawing the template may leave queued copies untouched.',
    ],
    [
      'three versions have completed design review. accessibility cleared v1 and v2. editorial cleared v2 and v3. all three approvals must apply to the released file. which version can ship?',
      ['v1 only', 'v2 only', 'v3 only', 'v2 and v3'],
      1, 'v2 appears on all three approval lists. v1 lacks editorial approval, and v3 lacks accessibility clearance. an approval for an earlier file cannot cover a different release.',
    ],
    [
      'clearance covers 300 named members only. the vendor’s 300-row file swaps 80 members for prospects. policy requires approval for new audiences. how many listed people can receive the message now?',
      ['300', '80', '220', '0'],
      2, '220 listed recipients remain inside the approved group. keeping the row count constant cannot transfer approval to replacements.',
    ],
  ],
} as const;
