import type { Sample } from '../../lib/demo-links';

// Each option carries the result of applying that specific line of reasoning.
// Keep source indexes stable while the view varies their order on another pass.
type Option = readonly [text: string, feedback: string];
export type Checkpoint = {
  prompt: string;
  ask: string;
  choices: readonly [Option, Option, Option] | readonly [Option, Option, Option, Option];
  answer: number;
  evidence?: readonly [string, string][];
};
function check(
  prompt: string, ask: string, answer: number, a: Option, b: Option, c: Option,
  evidence?: Checkpoint['evidence'], fourth?: Option,
): Checkpoint {
  return { prompt, ask, answer, choices: fourth ? [a, b, c, fourth] : [a, b, c], evidence };
}

const systems = [
  check(
    'A café owes 40 points per order. The app retries order #81. Your account shows two 40-point credits.',
    'What would rule out a double credit for #81 and a missed credit for #82?',
    1,
    ['A delivery receipt for each order', 'Receipts count delivery attempts. The credit could still post twice for the same order.'],
    ['A credit tied to each original order ID', 'The total could hide two mistakes. Match the credits to their orders. Each order should earn exactly 40 points.'],
    ['A separate reference for each credit', 'A duplicate credit can have a reference of its own. Follow each credit back to the order that earned it.'],
    [['Order #81', '2 attempts'], ['Order #82', '1 attempt']],
  ),
  check(
    'A basket contains two boxes. You want three. The store runs each instruction it receives, and the app may send yours twice.',
    'Which instruction works after either one or two deliveries?',
    0,
    ['Replace the quantity with three.', 'Both runs leave three boxes. Setting a value can be safe to repeat even without a request ID.'],
    ['Increase the current count by one.', 'The first run takes you to three. The second takes you to four.'],
    ['Add one if the count is under four.', 'A count of three still satisfies “fewer than four.” The second run adds another box.'],
  ),
  check(
    'A shop records each payment ID once. Mia buys two identical $12 lunches in separate orders. The app retries the first payment once.',
    'In order, which IDs should the first try, retry and second purchase use?',
    2,
    ['17 · 18 · 19', 'Three different IDs would post three charges. The retry still belongs to the first purchase.'],
    ['17 · 17 · 17', 'The second lunch is a separate purchase. Reusing 17 would make the shop treat it as a retry.'],
    ['17 · 17 · 18', 'Both attempts at the first purchase share 17. Order two gets its own ID, even though the amount is identical.'],
  ),
  check(
    'You cancel one booking. The first reply says “Canceled.” A retry says “Already canceled.” There is one refund and no active booking.',
    'Which evidence settles whether the retry changed the intended result?',
    0,
    ['Booking status and total refunded', 'After either run the booking is closed and the rider has one refund. The replies can differ.'],
    ['Number of successful replies', 'A service can report “success” twice while also paying twice. Check the booking and the money.'],
    ['Whether both replies used the same words', 'Different messages can describe the same finished cancellation. Check the actual booking and refund.'],
  ),
  check(
    'Two tenants separately report the same leak. The system creates one ticket per report ID and ignores retries for that ID. There are two tickets.',
    'What would distinguish a repeated request from two separate requests?',
    1,
    ['Compare the room numbers.', 'Two people can report a leak in the same room. Location identifies the problem, not the request.'],
    ['Compare the original report IDs.', 'One report sent twice retains its ID. Two people can send separate reports with different IDs about the same leak.'],
    ['Compare the descriptions.', 'Two identical descriptions can belong to separate reports. The desk tracks each request by its ID.'],
  ),
  check(
    'A server receives “add $5, request 91” twice. It writes 91 in a log each time and adds $5 every time. The log never affects the balance update.',
    'What would protect this balance while allowing future $5 credits?',
    2,
    ['Keep the log in time order.', 'Both entries still run. Ordering the writes does nothing to prevent the second credit.'],
    ['Accept one $5 credit per customer.', 'That blocks a later, legitimate $5 credit with a different ID. The amount cannot identify one purchase.'],
    ['Allow one posting per request ID.', 'The server must enforce the limit as it posts the credit. Writing an ID in a log alone provides no protection.'],
  ),
];

const quality = [
  check(
    'Both labs usually have 10% late results. With 100 tests the upper limit is 19%.',
    'Where, if anywhere, is the rate above the upper limit?',
    3,
    ['Both labs', 'Both rose above 10%. Lab A is still under its 19% limit. The 10% baseline is the average.'],
    ['Neither lab', '19% applies to Lab A. Lab B checked four times as many tests, so its limit is closer to 10%.'],
    ['Lab A only', 'The smaller audit has the wider band. At 100 tests, 15% is below the 19% limit.'],
    [['Lab A · 100 tests', '15% late'], ['Lab B · 400 tests', '15% late']],
    ['Lab B only', 'The gap is 19 − 10 = 9 points. With four times the tests it halves to 4.5. Lab B’s upper limit is 14.5%, so 15% crosses it.'],
  ),
  check(
    'A service normally has 10% errors. Its limits are 4% and 16%. This week the team finds 3% errors. The manager’s target is 5% or less.',
    'What do you report?',
    0,
    ['Met the target, check for a change.', '3% is better than the 5% goal and below the 4% lower edge. Confirm the records and look for a useful change.'],
    ['Met the target, within normal variation.', 'The target was met, but 3% crossed the lower limit. An unusually good result still merits a look.'],
    ['Missed the target, check for a change.', '3% meets a goal of at most 5%. The limit is a signal to investigate, not a minimum required error rate.'],
  ),
  check(
    'A clinic aims for at most 5% late visits. Its baseline is 9%, with limits of 6% and 12%. This week 7% ran late.',
    'What can the team say about this point?',
    1,
    ['Met the target and stayed inside the band.', 'A 7% rate improves on the 9% average but exceeds the 5% target.'],
    ['Missed the target and stayed inside the band.', '7% is above the goal and between the limits. The routine process can miss the goal.'],
    ['Missed the target and crossed a limit.', '7% exceeds the goal, but the lower edge is 6%. Missing a goal does not establish a change in the process.'],
  ),
  check(
    'A service with a baseline of 20% has an upper limit of 32% at 100 checks. The next week 104 of 400 orders fail.',
    'Which comparison is correct?',
    0,
    ['26% is on the new limit.', '104 ÷ 400 = 26%. Halve the original 12-point gap. Add 6 points to 20% to get 26%. Touching a line doesn’t cross it.'],
    ['26% is above the new limit.', 'The 12-point gap halves to 6. At 400 checks the upper edge is exactly 26%.'],
    ['26% is below the new limit.', '32% applied at 100 checks. At 400 the upper edge moves down to 26%.'],
  ),
  check(
    'A team’s upper limit is exactly 15%. The first audit has 30 failures in 200 independent orders. The next one has 31 in 200.',
    'Which audit crosses the line under the single-point rule?',
    2,
    ['Both audits', '30 out of 200 is exactly 15%. Touching the boundary is different from going beyond it.'],
    ['Neither audit', '31 out of 200 is 15.5%. One additional failure is enough to move past this exact boundary.'],
    ['The second audit only', '30 ÷ 200 = 15%. The next point is 15.5%. Only the second point is above 15%.'],
  ),
  check(
    'A contract cuts the maximum acceptable error rate from 8% to 6%. The team has the same baseline data, audit size and process.',
    'What should move on the chart today?',
    1,
    ['The upper limit and the target', 'The upper limit describes variation expected from the process. A tighter contract changes the goal.'],
    ['The target line alone', 'The contract sets the target. Existing data and audit size still give the same center and limits.'],
    ['The average and both limits', 'No new performance data came in. The contract changes what is acceptable, not what the process has done.'],
  ),
  check(
    'At 400 orders, the baseline is 20% and limits are 14% to 26%. Next week only 100 orders will be checked.',
    'With the same baseline, what range should you expect?',
    2,
    ['17% to 23%', 'That halves the gap. A smaller sample increases ordinary fluctuation, so the band gets wider.'],
    ['0% to 44%', 'That multiplies the gap by four. A quarter of the observations doubles the gap.'],
    ['8% to 32%', 'Checking a quarter as many orders doubles the gap from 6 to 12 points on each side of 20%.'],
  ),
  check(
    'The upper limit is 11%. This week’s 12% rate follows a software update. The records are accurate. No one has compared other changes that week.',
    'What does the chart support?',
    1,
    ['The update increased the rate by one point.', 'One point is the distance above the limit. It cannot tell you how much the update contributed.'],
    ['This week warrants a look at possible causes.', 'The point crossed the limit. Timing makes the update worth checking, but the chart cannot identify a cause.'],
    ['The baseline has shifted to 12% after the update.', 'A single unusual point cannot tell you where the process will settle.'],
  ),
];

const evaluation = [
  check(
    'A reviewer checks 120 claims, including claims the model cleared.',
    'Which calculation tells staff how often a claim in their flagged queue really needs a fix?',
    1,
    ['24 ÷ 40 = 60%', 'That measures recall. It includes the 16 errors outside the queue. Staff are asking about the 30 flags they see.'],
    ['24 ÷ 30 = 80%', 'The queue holds 30 flags. Subtract the 6 false alarms to get 24 real errors. Precision is 24 out of 30.'],
    ['30 ÷ 120 = 25%', 'That measures how much work enters the queue. It says nothing about how many of those flags are correct.'],
    [['Flags', '30'], ['False alarms among flags', '6'], ['Errors missed', '16']],
  ),
  check(
    'A team checks all 80 messages its filter blocked. Exactly 60 were spam. It never checked the inbox.',
    'What can the team report from this review?',
    2,
    ['Recall of 75%, precision still unknown', 'The team knows the contents of the blocked queue. It has no count of spam that reached the inbox.'],
    ['Both rates are 75%', 'The 80 blocked messages include 20 false alarms. There is no evidence that 80 is also the total amount of spam.'],
    ['Precision of 75%, recall still unknown', '60 of 80 blocks were right. To calculate recall you also need the spam the filter missed.'],
  ),
  check(
    'A new rule adds ten flags to the same audited batch. Four catch previously missed errors and six are false alarms. No previous flag is removed.',
    'The old flag queue was 70% correct. What happens to the two rates?',
    0,
    ['Precision falls and recall rises.', 'The new flags are 40% correct, pulling down a 70% average. Four more of the fixed set of real errors are now caught.'],
    ['Both precision and recall rise.', 'Four extra hits improve recall. The ten added flags are less accurate than the original queue, so precision falls.'],
    ['Precision falls and recall stays flat.', 'The number of real errors stays fixed. Four more are caught, so the numerator for recall rises.'],
  ),
  check(
    'Two systems are tested on the same 50 defective orders plus 150 good ones. A catches 40 defects and raises 10 false alarms. B catches 36 and raises 4 false alarms.',
    'The team can review 50 flags. Which system catches more defects within that capacity?',
    1,
    ['B, which has 90% precision', 'B sends 40 flags and catches 36 defects. Its queue is cleaner, but A fits the limit and catches four more.'],
    ['A, which reaches 80% recall', 'A sends 50 flags and catches 40 of 50 defects. B sends 40 flags but finds only 36. The goal is to catch the most within capacity.'],
    ['Both, with the same recall', 'The denominator for recall is 50 defects for both systems. A finds 40 and B finds 36.'],
  ),
  check(
    'During an audit, reviewers reclassify five false alarms as real errors. The list of flags stays fixed. Some other real errors were missed.',
    'What changed about precision and recall?',
    2,
    ['Precision rose and recall fell.', 'The five additional real errors were all flagged. Adding five hits to both parts of the recall fraction increases it when some errors were missed.'],
    ['Precision rose and recall stayed fixed.', 'Recall can change even when the model stays fixed. Five more confirmed errors now count among both hits and all errors.'],
    ['Precision rose and recall rose too.', 'Precision gained five hits in the same queue. Recall gained five hits and five total errors. With some misses remaining, the share caught also rises.'],
  ),
];

const scrum = [
  check(
    'Six patients make a second trip to collect medicines missing from their first pickup. The team adds an order checklist to the pickup text.',
    'Which measure best tests whether the checklist solved that problem?',
    2,
    ['Share of visits where staff open the full order', 'Staff might check the order more often while patients still have to come back.'],
    ['Share of orders collected within one day', 'Patients can collect everything in a day and still need to make two trips.'],
    ['Share of orders collected in one visit', 'One visit is the outcome patients need. You could also check whether more orders go uncollected.'],
  ),
  check(
    'A plan adds a missing-page notice to fax receipts. Repeat faxes fall. Staff suspect some members gave up after seeing the notice.',
    'What would best test that concern?',
    1,
    ['Compare resends per completed application.', 'Looking only at completed cases removes the people who may have given up.'],
    ['Track completion among all cases that started.', 'Keep unfinished cases in the denominator. Compare similar groups over the same window and inspect where members stopped.'],
    ['Count receipts opened before the second fax.', 'That leaves out members who read the message and never sent the missing page.'],
  ),
  check(
    'The sponsor wants a dashboard. A small test suggests a one-line “page missing” notice could prevent more repeat faxes. Both options are feasible.',
    'In Scrum, who is accountable for deciding which item comes first in the Product Backlog?',
    0,
    ['The Product Owner, after weighing evidence', 'Ordering the Product Backlog is the Product Owner’s accountability. The team and sponsor can both inform the choice.'],
    ['The Developers, after comparing effort', 'Developers size the work and decide how to build it. That estimate informs the ordering decision.'],
    ['The sponsor, after checking the funding', 'The sponsor can define funding constraints and share priorities. The Product Owner remains accountable for the order.'],
  ),
  check(
    'Two receipt designs tell members which page is missing. The team needs to know whether people understand the instructions.',
    'What should the team try before building either design in full?',
    2,
    ['Compare how much each design would cost.', 'Cost can help choose between effective designs. It cannot tell you whether members understand the instruction.'],
    ['Ask staff which layout reads more clearly.', 'Staff already know the process. They may infer steps that a first-time member would miss.'],
    ['Watch members choose what to resend.', 'Show a sample receipt and a packet. Seeing which pages people pick tests their understanding directly.'],
  ),
];

const projects = [
  check(
    'Three figures come in at the end of the month.',
    'How is the project performing against the plan?',
    1,
    ['Under budget and behind schedule', 'Spending less than $80,000 can reflect unfinished work. You paid $70,000 for what was budgeted at $60,000.'],
    ['Over budget and behind schedule', 'The work done is worth less than both the cost and the planned work. Both performance ratios are below one.'],
    ['Over budget and ahead of schedule', 'The $60,000 earned is below the $80,000 planned by today, so the project is behind.'],
    [['Work planned by now', '$80,000'], ['Actual spending', '$70,000'], ['Budget for finished work', '$60,000']],
    ['Under budget and ahead of schedule', 'You paid $70,000 for $60,000 of work and finished less than the $80,000 planned. Both comparisons point to a shortfall.'],
  ),
  check(
    'Work worth $90,000 is done. The plan called for $75,000. A late invoice raises actual cost from $80,000 to $100,000 without changing the work.',
    'Which pair of revised indexes fits?',
    0,
    ['CPI 0.90 · SPI 1.20', 'Cost performance uses 90 ÷ 100. Schedule performance stays at 90 ÷ 75 because neither the completed work nor the plan changed.'],
    ['CPI 1.13 · SPI 0.90', '1.13 uses the old cost. The invoice changes the cost index alone. Schedule still compares 90 with 75.'],
    ['CPI 1.11 · SPI 0.83', 'Both fractions are upside down. The budgeted value of completed work goes on top of each ratio.'],
  ),
  check(
    'A team planned to finish five upgrades by today, each budgeted at $8,000. It finished four and spent $36,000. Only completed upgrades earn value.',
    'Which amount goes on top of both performance ratios?',
    2,
    ['$40,000', 'Five upgrades were planned. Their budget is planned value, the bottom of the schedule ratio.'],
    ['$36,000', 'That is the actual cost. It goes on the bottom of the cost ratio.'],
    ['$32,000', 'The four completed upgrades earn 4 × $8,000. Both ratios start with the budgeted value of finished work.'],
  ),
  check(
    'A report shows a schedule performance index of 0.80. You have no activity dates or information about which steps determine the finish date.',
    'Which statement can you defend from the index alone?',
    0,
    ['The team earned 80% of the value due by now.', 'The index compares work completed at budget prices with work planned by today. It cannot translate the gap into days.'],
    ['The team finished 80% of the whole project.', 'The denominator covers work planned by this date. It may be only a small part of the full project.'],
    ['The project will finish 20% later than planned.', 'The ratio measures work value. A finish date also depends on the timing of the remaining tasks.'],
  ),
];

export const samplesByTopic: Record<Sample, Checkpoint[]> = {
  systems, AIGP: evaluation, CPHQ: quality, PMP: projects, CSPO: scrum,
};
