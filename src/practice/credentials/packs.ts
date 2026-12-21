export type Track = 'AIGP' | 'CSPO' | 'PMP' | 'CPHQ';
type Option = [string, string];
export type Step = {
  chapter: string;
  scene: string;
  ask: string;
  answers: [Option, Option, Option];
  best: number;
  term: string;
  rule: string;
};
function turn(
  chapter: string,
  scene: string,
  ask: string,
  best: number,
  term: string,
  rule: string,
  a: Option,
  b: Option,
  c: Option,
): Step {
  return { chapter, scene, ask, best, term, rule, answers: [a, b, c] };
}
export const trackInfo = {
  AIGP: {
    name: 'AI governance',
    blurb: 'make the call before a model goes live',
    title: 'when a call affects pay',
    guide: 'https://iapp.org/certify/aigp',
    link: 'IAPP · exam blueprint',
  },
  CSPO: {
    name: 'Scrum product owner',
    blurb: 'one pharmacy, one sprint, six calls',
    title: 'the 4:57 rush',
    guide: 'https://scrumguides.org/scrum-guide.html',
    link: 'the Scrum Guide',
  },
  PMP: {
    name: 'project management',
    blurb: 'rescue a launch across 12 sites',
    title: 'the rollout nobody owns',
    guide:
      'https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf',
    link: 'PMI · 2026 exam outline',
  },
  CPHQ: {
    name: 'healthcare quality',
    blurb: 'find what the dashboard missed',
    title: 'green dashboard, full waiting room',
    guide: 'https://cdn.nahq.org/wp-content/uploads/2022/01/2026-US-handbook_V.2026.7.pdf#page=26',
    link: 'NAHQ · US exam outline',
  },
} as const;

export const cspo: Step[] = [
  turn(
    'Monday · 4:57 PM',
    'At 4:57 a driver holds up a “ready” text. One of three items is ready. The other two need another hour. Your sponsor wants a phone bot to stop wasted trips.',
    'Which Product Goal would let you judge the bot and a simpler fix by the same standard?',
    1,
    'product goal',
    'A Product Goal describes a future state of the product. Several solutions can compete to reach it.',
    [
      'Help callers reach the pickup team in under a minute.',
      'Faster contact helps callers. A person who trusts the text can still make a wasted trip.',
    ],
    [
      'Let people check the entire order before leaving home.',
      'Both a bot and a better text could do this. Try each with the same partial order and watch whether the person leaves too early.',
    ],
    [
      'Give every customer a choice of voice or text updates.',
      'More channels improve access. Both can still send the same misleading message.',
    ],
  ),
  turn(
    'Tuesday · the receipt',
    'You have one afternoon to test a hunch. People may read “ready” as “everything is ready.” You can recruit people waiting for more than one item.',
    'Which test would give you the strongest evidence about that interpretation?',
    2,
    'discovery and assumptions',
    'Test the assumption behind a feature. Ask people to predict an outcome before you explain the design.',
    [
      'Ask them to rate how clear the current message feels.',
      'A confident reader can still leave too soon. A clarity rating won’t show what the reader thought was ready.',
    ],
    [
      'Compare calls per order for single and multiple items.',
      'Extra calls could reflect more delays or questions about price. The comparison won’t tell you what the text meant to readers.',
    ],
    [
      'Show one message and ask what they expect to collect.',
      'If someone expects three items when only one is ready, you have observed the misunderstanding directly.',
    ],
  ),
  turn(
    'Wednesday · a very small bet',
    'Readers expected three items. Counts in the app are current during staffed hours, but can be stale overnight. You have one store and one week to see if a count changes trips.',
    'Which item belongs first in the Product Backlog for this test?',
    0,
    'product backlog',
    'The Product Owner orders the backlog for value and learning. A useful test can be smaller than a finished feature.',
    [
      'Show counts while fresh and compare trips with a control group.',
      'A small live test can show whether the count changes travel. Keep the standard message whenever data is stale.',
    ],
    [
      'Add a time stamp and track how often customers open the message.',
      'Open rates can test whether people notice an update. They cannot show whether the item count prevented a trip.',
    ],
    [
      'Repair the overnight feed and compare counts with the store log.',
      'That tests accuracy overnight. You already have a safe window to test the effect on trips.',
    ],
  ),
  turn(
    'Thursday · two hours left',
    'Two hours remain in the Sprint. A sponsor asks for an offer on the pickup screen. It would replace a stale-data check needed to keep the Sprint Goal of accurate pickup status.',
    'What should you do as Product Owner?',
    1,
    'sprint goal and sprint backlog',
    'Developers adapt their Sprint Backlog. They can renegotiate scope with the Product Owner while protecting the Sprint Goal.',
    [
      'Swap the tasks and add a follow-up test to the next Sprint.',
      'That would put the goal at risk. The Developers also own the plan for doing the work.',
    ],
    [
      'Discuss scope with the Developers and defer the offer.',
      'Keep the check that protects accurate status. You can order the offer for consideration later.',
    ],
    [
      'Ask the Scrum Master to settle the order of the two items.',
      'The Scrum Master can help resolve the disagreement. Ordering the Product Backlog stays with the Product Owner.',
    ],
  ),
  turn(
    'Friday · demo day',
    'The updated screen passes its acceptance tests. A screen reader says “three ready” instead of “one of three.” Accessible output is part of the team’s Definition of Done.',
    'How should the team handle this work at the Sprint Review?',
    2,
    'definition of done',
    'Acceptance tests check a specific item. The Definition of Done sets the quality standard for the Increment. Passing one set of tests can leave that standard unmet.',
    [
      'Present it as done and hold release until the fix is tested.',
      'Holding release does not change whether the work meets the quality standard. It cannot count toward the Increment.',
    ],
    [
      'Count the visual change and split off a new audio defect.',
      'The quality rule applies to this change. Splitting off the failed check would leave an unusable result for some people.',
    ],
    [
      'Return it to the backlog and discuss the unmet requirement.',
      'The team can explain what blocked completion. Only work that meets the Definition of Done belongs in the Increment.',
    ],
  ),
  turn(
    'Two weeks later · the twist',
    'After the fix, wasted trips fall from 15 to 7 per 100 pickups. People without smartphones wait 12 minutes longer. The team promised no group would wait longer.',
    'Which next test addresses the tradeoff before expansion?',
    0,
    'inspect and adapt',
    'Use the Sprint Review to inspect the outcome with stakeholders and adapt the backlog. Check who paid the cost of an apparent improvement.',
    [
      'Try a phone status check and measure both outcomes by group.',
      'Look for fewer wasted trips without making anyone wait longer. Separate results keep the smaller group visible.',
    ],
    [
      'Add a second pilot site and compare average waits across sites.',
      'A second site tests repeatability. Averages can hide the exact harm that blocked expansion.',
    ],
    [
      'Try new text wording and compare trip rates among app users.',
      'Better wording might help app users more. This test leaves out the people with the longer wait.',
    ],
  ),
];

export const aigp: Step[] = [
  turn(
    'a new use',
    'A tool approved to draft support notes will now feed the same summaries into employee rankings. The vendor, model version and stored records are unchanged.',
    'Which change most directly makes the earlier assessment insufficient?',
    1,
    'intended purpose',
    'An intended purpose includes who uses the output, who is affected and what decision follows. A new purpose can call for a fresh assessment.',
    [
      'Supervisors will need new access to the call archive.',
      'Permissions matter, but the scenario does not establish a change in access. Even an existing supervisor could use the notes in this new way.',
    ],
    [
      'A draft will now influence decisions about a person’s work.',
      'An error a clerk could correct in a note may now damage an employee’s rating. Assess the proposed use and the people affected.',
    ],
    [
      'The vendor will need new examples to tune the language model.',
      'Ranking people can change the stakes even if the supplier never touches the model. No new training is described.',
    ],
  ),
  turn(
    'the audit sample',
    'The tool scores 98% of calls correctly overall. One language group accounts for half the complaints but only 12 of the 2,000 audited calls. You need to estimate serious errors in that group.',
    'Which follow-up would give the most useful estimate?',
    2,
    'subgroup validation',
    'Subgroup validation tests performance in the population at risk. Check how cases entered the sample before trusting an error rate.',
    [
      'Independently rescore a random sample of complaints in that language.',
      'Complaint reviews reveal failures, but quiet successes and unreported failures never get sampled. There is no reliable rate for all calls.',
    ],
    [
      'Double the overall random sample and narrow the overall error interval.',
      'A precise overall estimate can still rest on very few calls in the group. The question concerns serious errors in that group.',
    ],
    [
      'Ask fluent reviewers to grade harm in a random sample of that group.',
      'Draw from the full group, resolve disagreements and report uncertainty. This estimates harm without relying on who complained.',
    ],
  ),
  turn(
    'before payday',
    'A supervisor has six seconds to accept a rating. The rating goes into payroll immediately. The review committee can advise on appeals but cannot change a payment.',
    'Which safeguard gives a reviewer control before a questionable rating affects pay?',
    0,
    'human oversight',
    'Meaningful human oversight takes evidence, time and authority to act at the point where harm can still be prevented.',
    [
      'Let a supervisor hold the score, replay the call and override it.',
      'A reviewer can now inspect context and prevent a bad score from reaching payroll. Check that holding a score is practical under workload.',
    ],
    [
      'Give a second reviewer the recording after each payroll run.',
      'A retrospective audit can expose errors and guide recovery. The current payment still goes through before the review.',
    ],
    [
      'Require a written reason for every supervisor disagreement.',
      'This gives an audit trail. A documented objection alone cannot interrupt the transfer to payroll.',
    ],
  ),
  turn(
    'two assignments',
    'An auditor needs requirements for the company’s AI management system. A separate team must assess how an employee ranking tool affects workers before its release.',
    'Which ISO/IEC documents fit those two assignments, in that order?',
    1,
    'ISO/IEC 42001 and 42005',
    'Match the deliverable to the document. Requirements support an audit, risk guidance supports ongoing work, and an impact assessment follows a system’s effects.',
    [
      '42001 for the auditor, 23894 for the team',
      '23894 helps manage AI risks across activities. The second assignment asks for a focused assessment of effects on people.',
    ],
    [
      '42001 for the auditor, 42005 for the team',
      '42001 supplies management system requirements. 42005 guides the assessment of this system’s impacts on workers.',
    ],
    [
      '23894 for the auditor, 42005 for the team',
      'The impact guide fits. Risk management guidance alone does not supply the management system requirements the auditor requested.',
    ],
  ),
  turn(
    'after the update',
    'After an update, the share of low ratings drops from 12% to 7%. The report no longer lists incomplete calls. You need to know whether fewer calls are being scored.',
    'Which check isolates a change in coverage?',
    2,
    'coverage',
    'Coverage is the share of eligible cases that reach the reported result. Reconcile the denominator before interpreting a trend.',
    [
      'Rescore a fixed set of calls with both versions and compare ratings.',
      'A fixed set isolates changes in scoring on the same examples. It cannot find calls that stopped reaching the model.',
    ],
    [
      'Compare appeal rates for low scores before and after the update.',
      'Appeals describe disputed ratings. Calls without a score cannot generate an appeal about their rating.',
    ],
    [
      'Match logged calls to scored calls by version and language.',
      'Count the calls missing from each report. A group may appear to improve because its harder calls were left out.',
    ],
  ),
];

export const pmp: Step[] = [
  turn(
    'people · kickoff',
    'Twelve sites will share one appointment service. The vendor calls installation a success. The sponsor counts bookings. Site leaders count completed visits. The charter has room for all three.',
    'What would settle whether the project produced the business result?',
    2,
    'shared vision',
    'A shared vision connects deliverables to an intended result. Make agreement explicit before the project is authorized.',
    [
      'Use vendor acceptance tests to define a successful installation.',
      'That settles what the vendor must deliver. A working system could still leave the number of missed visits unchanged.',
    ],
    [
      'Agree on common reporting dates for all three measures.',
      'Dates make a dashboard easier to compare. The parties still disagree on what would count as success.',
    ],
    [
      'Agree on one intended outcome and name who will track it.',
      'Work backward from that outcome. Installation and booking can then serve as milestones on the way to a completed visit.',
    ],
  ),
  turn(
    'people · the night shift',
    'Night staff will handle failed bookings. No one at kickoff has worked that shift. You have two evenings before the team fixes the handoff design.',
    'What would best expose a gap between the written procedure and actual night work?',
    0,
    'stakeholder engagement',
    'Choose an engagement method that makes the missing experience visible while the decision can still change.',
    [
      'Follow a night handoff and review it with the crew.',
      'Watch how a failed booking changes hands. Ask the people who did the work where the written procedure broke down.',
    ],
    [
      'Review the night procedure with the regional managers.',
      'Managers can explain the intended process. They may miss the workarounds the night crew actually uses.',
    ],
    [
      'Compare overnight failure counts across all twelve sites.',
      'Counts can point to a busy site. They do not tell you who picked up a missed booking or how the transfer worked.',
    ],
  ),
  turn(
    'process · launch date',
    'Setup takes 4 days. Then training takes 6 days while validation takes 8. Launch takes another 2 days and needs both branches finished. All days are workdays and the teams are independent.',
    'What are the earliest finish and the total float for training?',
    1,
    'critical path and float',
    'The critical path sets the earliest project finish. Total float is how far an activity can slip without delaying that finish.',
    [
      'Day 20 with 0 days of float',
      'Adding every duration treats the two branches as sequential. They start together after setup.',
    ],
    [
      'Day 14 with 2 days of float',
      'The longer route takes 4 + 8 + 2 days. Training ends on day 10 and can finish as late as day 12 without moving launch.',
    ],
    [
      'Day 14 with 4 days of float',
      'The finish is right. The final two days belong to launch, so training cannot use them as slack.',
    ],
  ),
  turn(
    'process · one day back',
    'Training ends on day 10 and validation on day 12. Launch follows both. Each offer below is feasible, but the sponsor requires one day back with the task sequence unchanged.',
    'Which offer shortens the project and counts as crashing?',
    2,
    'crashing versus fast tracking',
    'Crashing adds resources to shorten work. Fast tracking overlaps work. Either technique must affect the path that controls the finish.',
    [
      'Pay $300 to cut training by two days.',
      'Training already finishes first. It can end earlier without changing the date when launch can start.',
    ],
    [
      'Overlap the last test day with launch setup.',
      'Overlap could save time. It changes the sequence and is called fast tracking.',
    ],
    [
      'Spend $900 to cut one day from validation.',
      'Validation would end on day 11, still after training. Extra resources buy a full day on the controlling path.',
    ],
  ),
  turn(
    'business environment · a late request',
    'The approved scope covers reminders. A director requests identity matching at every site. The change plan requires a cost and schedule analysis before a board vote, even for small additions.',
    'What should the project manager do with the request?',
    0,
    'integrated change control',
    'Integrated change control follows the project’s agreed decision rights. Assess effects across the plan before changing a baseline.',
    [
      'Log it and prepare the cost and timing analysis for the board.',
      'The board can now weigh the cost of the addition against the benefit. Change the approved plan only after authorization.',
    ],
    [
      'Ask the director to trade out an equal amount of work.',
      'A swap might help the budget. It still changes scope and requires the board’s review.',
    ],
    [
      'Seek the board’s initial approval before pricing the work.',
      'That reverses the agreed sequence. The board needs the impact analysis to decide whether to authorize the change.',
    ],
  ),
  turn(
    'people · the argument',
    'One lead predicts enough staff using average hourly calls. The other predicts a shortage using the busiest hour. The launch target is to answer 90% of calls in two minutes in each hour.',
    'Which analysis should the project manager facilitate first?',
    1,
    'conflict resolution',
    'Resolve a disagreement by finding the decision criterion and testing both claims against it.',
    [
      'Average both forecasts and compare the result with daily staffing.',
      'A blended average hides the exact hour when the service target could fail.',
    ],
    [
      'Test hourly demand and staffing against the response target.',
      'Put both leads’ assumptions on the same clock. Agreement on the hourly test can turn the dispute into a staffing decision.',
    ],
    [
      'Use the busiest day’s total to estimate the staffing reserve.',
      'A daily total leaves open how demand clusters within that day. The target applies to each hour.',
    ],
  ),
  turn(
    'process · the milestone',
    'The plan called for $120k of work by today. The team finished work budgeted at $90k and spent $100k. The total budget is $300k.',
    'Which cost and schedule indexes describe progress?',
    2,
    'CPI and SPI',
    'Earned value goes on top of both indexes. Divide by actual cost for CPI and by planned value for SPI.',
    [
      'CPI 1.20, SPI 0.75 · under budget and behind',
      '120 ÷ 100 compares the plan with spending. For cost performance, compare the value actually earned with spending.',
    ],
    [
      'CPI 0.90, SPI 1.33 · over budget and ahead',
      'That schedule ratio is upside down. You earned 90 of the 120 planned, so progress is below 1.',
    ],
    [
      'CPI 0.90, SPI 0.75 · over budget and behind',
      '90 ÷ 100 gives 0.90. 90 ÷ 120 gives 0.75. Spending is below plan because even less work was completed.',
    ],
  ),
  turn(
    'process · the forecast',
    'The total budget is $300k. Work worth $90k has cost $100k. The sponsor expects the same cost efficiency on all remaining work.',
    'To the nearest thousand dollars, what is the estimate at completion?',
    0,
    'estimate at completion',
    'With stable cost efficiency, divide the full budget by the cost performance index. A one-time overrun calls for a different assumption.',
    [
      '$333,000',
      'Each dollar spent buys $0.90 of budgeted work. At that rate, $300,000 ÷ 0.90 is about $333,000.',
    ],
    [
      '$310,000',
      'Adding the $10,000 overrun to the original budget assumes future work comes in exactly on budget. The sponsor expects the shortfall to continue.',
    ],
    [
      '$270,000',
      'Multiplying by 0.90 would reduce the forecast. Earning less than a dollar of value per dollar spent makes the final cost higher.',
    ],
  ),
  turn(
    'business environment · delivery',
    'A translation vendor missed yesterday’s delivery. Training is blocked. The risk plan authorizes an alternate vendor as soon as a deadline is missed. The backup also has a capacity risk.',
    'How should the manager handle today’s blockage?',
    1,
    'risk versus issue',
    'A risk is uncertain. An issue has occurred. Use the agreed response when its trigger is met and track any remaining risks.',
    [
      'Increase the risk score and ask for a new delivery forecast.',
      'A forecast helps you plan recovery. The event is already blocking training, so treating it only as a possibility misses the trigger.',
    ],
    [
      'Record the issue and activate the approved backup supplier.',
      'The delay has happened. Give its resolution an owner and keep tracking uncertainty about the backup separately.',
    ],
    [
      'Request another approval before calling the backup supplier.',
      'The response is already authorized for this trigger. A fresh approval would add delay without resolving the current issue.',
    ],
  ),
  turn(
    'people · the trainer',
    'A functional manager reassigns the only trainer. The manager controls staffing. Your project owns the launch date. The two of you may negotiate coverage, with the sponsor available for unresolved conflicts.',
    'What should you do first?',
    2,
    'negotiation in a matrix',
    'In a matrix, authority is shared. Negotiate with the person who controls the resource before escalating a conflict you can still resolve.',
    [
      'Escalate the missed commitment with the launch impact.',
      'Escalation is available if the managers cannot agree. The resource owner has not yet had a chance to offer cover.',
    ],
    [
      'Replan the launch around the trainer’s next opening.',
      'You may need a schedule change. Check whether equivalent coverage is available before treating a delay as necessary.',
    ],
    [
      'Negotiate replacement coverage using the schedule impact.',
      'The resource owner can restore the trainer or assign a qualified substitute. Take a specific unresolved choice to the sponsor if needed.',
    ],
  ),
  turn(
    'business environment · two teams',
    'A new accessibility requirement applies before launch. A signed contract specifies the vendor’s tests. The product team changes the booking screen every two weeks. Both sets of tests now need revision.',
    'What would keep the two approval processes aligned?',
    0,
    'hybrid governance',
    'Hybrid governance connects work that follows different approval rules. Track the dependency without treating one approval as a substitute for the other.',
    [
      'Link the contract revision to the team’s backlog and test updates.',
      'Use the contract’s change process and update the team’s work in parallel. Check both against the same acceptance evidence.',
    ],
    [
      'Accept the next increment and use its test report as an amendment.',
      'A passing product test provides useful evidence. It cannot by itself amend a signed agreement.',
    ],
    [
      'Revise the contract and use vendor sign-off as team acceptance.',
      'The vendor’s sign-off covers the contract. The product team still needs to update the screen and verify the new requirement.',
    ],
  ),
  turn(
    'process · the handoff',
    'All sites have accepted the service. Missed visits should fall from 14% to 9% in six months. The project team disbands next week. Operations will continue to own the service.',
    'What is the most useful handoff for checking the promised benefit?',
    1,
    'benefits realization',
    'Benefits can outlast a project. Hand off a defined outcome, a measure, an owner and a review date before closing.',
    [
      'Give the sponsor the install report and acceptance records.',
      'Acceptance confirms delivery. It leaves no one responsible for comparing missed visits after the team leaves.',
    ],
    [
      'Assign an operations owner and schedule the missed-visit review.',
      'Agree on the data source, baseline and review date with someone who can act if the benefit falls short.',
    ],
    [
      'Ask the vendor to report monthly uptime against the contract.',
      'Uptime may support attendance. A reliable service can still fall short of the promised reduction in missed visits.',
    ],
  ),
];

export const cphq: Step[] = [
  turn(
    'leadership · the green dashboard',
    'A network reports 96% of pickups ready on time, but complaints about wasted trips have doubled. Some sites start the timer at the request. Others start after a staff review.',
    'What must the council settle before it compares sites?',
    2,
    'operational definition',
    'An operational definition specifies exactly what counts, when timing starts and stops, and which cases are eligible.',
    [
      'Use a larger sample from every site and report confidence intervals.',
      'That improves precision. Even very precise results still describe different parts of the wait.',
    ],
    [
      'Separate urgent pickups from routine pickups before ranking sites.',
      'Case mix matters, but two sites can still time the same routine pickup differently.',
    ],
    [
      'Trace the pickup process and agree on start and stop events.',
      'Follow a few requests through both systems. A common clock gives every site the same interval to measure.',
    ],
  ),
  turn(
    'analytics · two sites',
    'Site A recorded 8 wasted trips in 40 pickups. Site B recorded 12 in 360. Each pickup counted once and could have at most one wasted trip.',
    'If you select a pickup at random from both sites combined, how many per 100 involved a wasted trip?',
    0,
    'pooled proportion',
    'Pool counts by adding the numerators and the denominators separately. A simple average of site rates answers a different question.',
    [
      '5.0 per 100',
      'The sites had 20 wasted trips among 400 pickups. Divide 20 by 400, then multiply by 100.',
    ],
    [
      '11.7 per 100',
      'Averaging 20% and 3.3% gives a small site as much weight as a site nine times its size. The question gives every pickup equal weight.',
    ],
    [
      '3.3 per 100',
      '12 ÷ 360 gives the rate at the larger site. The smaller site adds 8 wasted trips and 40 pickups to the network totals.',
    ],
  ),
  turn(
    'improvement · repeated calls',
    'Callers repeat their story to three people. The routing policy describes a single transfer. No one knows when the caller’s notes disappear from view.',
    'Which first step would locate the point where information is lost?',
    1,
    'current-state process map',
    'A current-state process map records what actually happens. Build it with the people who do the work, then compare it with the intended path.',
    [
      'Group complaint descriptions by the most common reason for calling.',
      'Frequency can help prioritize call types. It won’t identify where a note stopped traveling with a caller.',
    ],
    [
      'Follow a few calls and map what each person sees at handoff.',
      'Compare the screen at each handoff with what the previous person entered. Mark the first point where the information differs.',
    ],
    [
      'Time each team’s transfers and rank them by average duration.',
      'Long waits can expose a bottleneck, but a fast transfer can still drop the notes.',
    ],
  ),
  turn(
    'patient safety · the printer',
    'A new printer will serve every site. In a simulation, two paused jobs resumed in the wrong order. The council wants a systematic search for other ways the entire workflow could fail before rollout.',
    'Which review best answers that request?',
    2,
    'FMEA versus root cause analysis',
    'Failure mode and effects analysis (FMEA) looks forward across a process. Root cause analysis works back from a particular event.',
    [
      'Reconstruct the simulated mix-up and identify its contributing causes.',
      'That can explain one event. The council wants to anticipate other failures as well, including ones you have never observed.',
    ],
    [
      'Run more simulated jobs and track the rate of out-of-order labels.',
      'That estimates the frequency of one known problem. It leaves the other steps unexplored.',
    ],
    [
      'Examine each step and prioritize possible failures by effect and risk.',
      'At every step, ask what could go wrong, what might happen next and which safeguards could prevent or detect it.',
    ],
  ),
  turn(
    'population health · missing voices',
    'Surveys shifted from translated phone interviews to an English-only app. Ratings rose. Many people who use interpreters never sign in.',
    'Which study best tests whether the improvement reached those customers?',
    0,
    'selection bias and equity',
    'Selection bias can start with the invitation. Compare who could take part with everyone your conclusion is meant to cover.',
    [
      'Sample eligible customers by language and offer translated phone interviews.',
      'Start from everyone eligible, including people outside the app. Compare changes within language groups using equivalent questions.',
    ],
    [
      'Translate the in-app survey and increase the number of invitations.',
      'Translation removes a language barrier. It still misses people who never open the app.',
    ],
    [
      'Adjust the app results for site size and the use of interpreters.',
      'Weighting cannot recover experiences that are entirely absent from the sample. You need a route to those customers.',
    ],
  ),
  turn(
    'care transitions · the handoff',
    'A referral counts as sent when it leaves the first queue. The receiving team must accept responsibility within one day. An automated receipt only confirms delivery.',
    'Which rate directly measures whether the handoff met that policy?',
    1,
    'closed-loop referral',
    'A delivery receipt, acceptance of responsibility and completion of care are separate milestones. Match the measure to the milestone in the policy.',
    [
      'Referrals with a delivery receipt in one day ÷ all eligible referrals',
      'A server can acknowledge delivery without anyone accepting responsibility for the patient’s next step.',
    ],
    [
      'Referrals accepted by a named team in one day ÷ all eligible referrals',
      'This checks both ownership and timeliness. Include missing acknowledgments in the denominator.',
    ],
    [
      'Referrals accepted in one day ÷ referrals eventually accepted',
      'Removing unaccepted referrals hides the handoffs most likely to have failed. Start with all referrals that needed acceptance.',
    ],
  ),
  turn(
    'analytics · weekly pickups',
    'Each week the network checks 80 to 500 pickups. It records a single yes or no for each pickup, even when several steps ran late. The dashboard must show the fraction delayed.',
    'Which chart matches the unit of analysis and the changing audit size?',
    2,
    'p chart',
    'A p chart follows a proportion. An np chart follows a count of affected units. A u chart follows the number of events per unit.',
    [
      'A u chart of delay events per pickup',
      'A u chart can count several delays on a pickup. This audit discards that count and keeps just one yes or no.',
    ],
    [
      'An np chart of delayed pickups per week',
      'A count of delayed pickups tends to grow as more are checked. It does not display the fraction the dashboard needs.',
    ],
    [
      'A p chart of the share delayed each week',
      'Each pickup contributes once to the denominator and at most once to the numerator. Recalculate the limits for that week’s sample size.',
    ],
  ),
  turn(
    'quality review · the outlier',
    'One site reports twice the network’s error rate. Its audit deliberately samples three times as many complex orders. Other sites choose orders at random.',
    'What would best test whether the site performs worse on comparable work?',
    0,
    'comparability and case mix',
    'Sampling determines whose work enters a comparison. Case mix describes how hard that work is. Check both before judging a difference.',
    [
      'Compare error rates within complexity groups using a shared sampling plan.',
      'Look at like orders first. To compare totals, give each site the same mix of complex and routine work.',
    ],
    [
      'Expand each site’s sample and compare new confidence intervals.',
      'More data can narrow uncertainty while preserving the original difference in the mix of orders.',
    ],
    [
      'Give each site the same number of audits and compare its overall percentage.',
      'The same number of audits does not guarantee the same kinds of orders. Oversampling complex orders can still distort the result.',
    ],
  ),
  turn(
    'accreditation · the missing receipt',
    'Every site has a signed handoff policy and a training record. One referral was never acknowledged. Staff say the escalation process closed the gap.',
    'Which evidence most directly shows whether the escalation worked in that case?',
    1,
    'tracer',
    'A tracer follows an actual case across people and systems. Use several sources to confirm whether the intended process occurred.',
    [
      'Compare the unit’s monthly escalation rates with its target.',
      'An aggregate rate can suggest a trend. It cannot show whether someone acted on this referral.',
    ],
    [
      'Trace that referral from the missed receipt to confirmed ownership.',
      'Match the time stamps, ask both teams what happened and find the record that shows who took responsibility.',
    ],
    [
      'Ask both teams to demonstrate the escalation steps in a simulation.',
      'Simulation checks what people can do now. The question is what happened to one particular referral.',
    ],
  ),
  turn(
    'improvement · the pilot',
    'For every 100 pickups, repeat contacts fell from 14 to 7 with a new text. Counter waits rose from 8 to 20 minutes. The trial covered one afternoon with extra staffing.',
    'Which next test would show whether fewer calls came at the cost of longer waits under normal staffing?',
    2,
    'PDSA and balancing measures',
    'In a Plan, Do, Study, Act (PDSA) cycle, compare the test with a prediction, then adapt. A balancing measure checks for harm elsewhere.',
    [
      'Repeat the trial on extra-staffed shifts and compare calls and waits.',
      'That checks repeatability in the original conditions. It still leaves ordinary staffing untested.',
    ],
    [
      'Use matched routine shifts to compare repeat calls and staff time per call.',
      'This tests the effect on calls. Without measuring waits too, you cannot tell whether work moved to the counter.',
    ],
    [
      'Compare calls and waits on matched routine shifts with and without the text.',
      'The comparison includes normal staffing and measures both sides of the tradeoff. Predict the changes before the next test.',
    ],
  ),
];

export const packs = { AIGP: aigp, CSPO: cspo, PMP: pmp, CPHQ: cphq };

// Store choices by their original index. Display them in a stable mixed
// order so a learner can return to a decision without a shifting answer.
export const displayOrder = [
  [2, 0, 1],
  [1, 2, 0],
  [1, 2, 0],
  [1, 2, 0],
  [1, 2, 0],
  [0, 2, 1],
  [2, 1, 0],
  [0, 2, 1],
  [2, 1, 0],
  [1, 2, 0],
  [2, 1, 0],
  [2, 1, 0],
];
