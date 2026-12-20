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
    title: 'who can stop a launch?',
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
    'One car is at the window. Six people are in line. The phone rings for the third time in a minute. “Your text said it was ready. Which one?” You own the pickup experience. The sponsor wants an AI phone bot.',
    'What do you put at the top of the team’s plan?',
    1,
    'product goal',
    'The goal describes a future state worth achieving. The product owner orders the work to maximize value. A requested feature is one possible bet.',
    [
      'Answer 80% of calls with a bot.',
      'The bot answers quickly. People still drive over for orders that are partly ready. You measured the channel.',
    ],
    [
      'Make it possible to tell whether the entire order is ready before leaving home.',
      'Now a text change, an app change and a call all have to prove they solve the same problem.',
    ],
    [
      'Reduce phone calls by removing the store number from the first screen.',
      'The phone goes quiet for an hour. The pickup line gets longer.',
    ],
  ),
  turn(
    'Tuesday · the receipt',
    'The team samples 40 callers. Twenty-six had more than one item. Twenty-four say the word “ready” made them think all items were ready. A new call bot takes four weeks. You have one afternoon.',
    'Which experiment buys the most useful evidence today?',
    2,
    'discovery and assumptions',
    'Test the riskiest assumption with a reversible experiment. Describe what people would do and set a success measure before you build.',
    [
      'Ask customers to rank three polished chatbot designs.',
      'You find a favorite design. You still don’t know whether it changes a trip.',
    ],
    [
      'Estimate how much time a bot would save using average call length.',
      'The spreadsheet can tell you the cost of a minute. It can’t tell you why the call happened.',
    ],
    [
      'Show two mock pickup messages and ask people what they would do next.',
      'With “1 of 3 ready”, people ask about the missing two before deciding to leave. You have a testable alternative.',
    ],
  ),
  turn(
    'Wednesday · a very small bet',
    'The team can build one change. A partial-order count is ready to test. A voice assistant needs data access that has no approval date. A director would like a new chart for Friday.',
    'Which item goes first if the goal is fewer wasted trips?',
    0,
    'product backlog',
    'The backlog is an ordered, evolving list. The owner can delegate organizing it but remains accountable. Value, risk, evidence and dependencies all affect order.',
    [
      'Pilot accurate item counts at one store with a clear fallback for stale data.',
      'The first small release tests the trip decision and limits the size of a mistake.',
    ],
    [
      'Build the new chart because the request comes from the most senior stakeholder.',
      'The director sees more data, but nobody gets a clearer pickup message.',
    ],
    [
      'Start the bot because the longest project should always start first.',
      'The team spends the week waiting for a decision it cannot make.',
    ],
  ),
  turn(
    'Thursday · two hours left',
    'Halfway through the sprint, a sponsor wants a loyalty offer added. The sprint goal is to make partial pickups clear. The offer would crowd out a necessary stale-data check.',
    'Who decides how to handle this?',
    1,
    'sprint goal and sprint backlog',
    'Developers own their sprint plan. They can renegotiate scope with the product owner as they learn, while protecting the sprint goal. A new request does not automatically cancel a sprint.',
    [
      'You replace the data check in the sprint backlog and assign the offer to an engineer.',
      'The offer ships. The count now looks convincing when the feed is stale.',
    ],
    [
      'Discuss the tradeoff with the developers, protect the check and order the offer for later.',
      'You keep the promise to customers. The sponsor gets a reason and a place for the request.',
    ],
    [
      'Ask the Scrum Master to rank the two features and tell the team which one to build.',
      'The person helping the team use Scrum has just been asked to make your value decision.',
    ],
  ),
  turn(
    'Friday · demo day',
    'The count looks perfect on the demo phone. The team’s Definition of Done requires an accessible screen-reader check. That test fails. The sponsor offers to accept it for the pilot anyway.',
    'What do you show as completed work?',
    2,
    'definition of done',
    'The shared quality standard defines what counts as a usable increment. A stakeholder cannot waive an unmet requirement into completion.',
    [
      'Count it as complete and add accessibility to the next sprint.',
      'The progress report improves. Some customers still cannot use the count.',
    ],
    [
      'Release to customers who did not report an accessibility need.',
      'The screen-reader failure remains and the team has silently changed its quality rule.',
    ],
    [
      'Keep the item out of the increment and return it to the backlog for completion.',
      'The team can discuss the blocker openly without presenting the item as done.',
    ],
  ),
  turn(
    'Two weeks later · the twist',
    'After the fix, a pilot cuts repeat calls from 40 to 18 per 100 orders. Wasted trips fall from 15 to 7. But customers without smartphones now wait 12 minutes longer at pickup.',
    'What belongs in the sprint review?',
    0,
    'inspect and adapt',
    'The review examines results with stakeholders and adapts what comes next. The retrospective improves how the team works. Here, wait time is a balancing measure.',
    [
      'Show all three measures, hear from affected customers and test a better non-app route before scaling.',
      'A quieter phone was never the whole point. You found who paid for the improvement.',
    ],
    [
      'Roll out to every site because both original measures improved.',
      'Your averages improve while the cost of the change stays with people the app does not reach.',
    ],
    [
      'Save the waiting-time result for the team retrospective and report only the original target.',
      'The people deciding what to fund lose the one fact most likely to change their decision.',
    ],
  ),
];

export const aigp: Step[] = [
  turn(
    'intake',
    'A supplier proposes using a support-call summary to rank the performance of individual staff. The transcription service was approved for drafting customer records.',
    'What changed most?',
    1,
    'intended purpose',
    'The same model can move from drafting to a consequential use. Document who is affected, what decision changes and when the new use needs approval.',
    ['The model’s modality', 'Both workflows still consume the same speech and text.'],
    [
      'The people affected and the consequence of the output',
      'A worker can now lose a shift because of a summary. Reassess before activation.',
    ],
    ['The underlying learning method', 'Nothing says the model was retrained.'],
  ),
  turn(
    'evidence',
    'Reviewers report 98% overall accuracy. Only 12 calls in the audit involve the language group responsible for half the complaints.',
    'What evidence would change your mind?',
    2,
    'subgroup validation',
    'Check sample counts, error severity and uncertainty for consequential groups. Averages can conceal a sparse slice.',
    [
      'A confidence interval around the overall rate',
      'A precise global estimate can still hide subgroup uncertainty.',
    ],
    [
      'An extra 500 calls drawn exclusively from the majority group',
      'The total grows. The disputed evidence does not.',
    ],
    [
      'Adjudicated examples in the affected language with uncertainty and severity',
      'Now you can tell both what goes wrong and how much evidence you have.',
    ],
  ),
  turn(
    'responsibility',
    'The review committee can advise but cannot accept risk. A supervisor must sign off within six seconds and cannot reverse the rating.',
    'Which change gives the supervisor meaningful control?',
    0,
    'human oversight',
    'People need time, relevant evidence, authority to intervene and a route to escalate. Naming a human is not enough.',
    [
      'Allow replay, exceptions and escalation before the score is used.',
      'A reviewer can now prevent an incorrect change.',
    ],
    [
      'Record a second click for each accepted score.',
      'You added a record of consent to the interface, without new power.',
    ],
    ['Publish monthly score distributions for the supervisor.', 'The information arrives after the decision.'],
  ),
  turn(
    'governance',
    'The company wants to know if it can govern AI across divisions. A separate team needs to know how a proposed ranking affects workers.',
    'Which pairing fits?',
    1,
    'ISO/IEC 42001 and 42005',
    '42001 addresses the management system. 42005 addresses impacts of an AI system. A certification of the former is not a verdict on the latter.',
    ['22989 for governance, 42001 for individual impacts', '22989 supplies concepts and terminology.'],
    [
      '42001 for the organization, 42005 for the proposed system',
      'Match the scope of the evidence to the question.',
    ],
    ['42005 for the organization, 22989 for the proposed system', 'The second reference is a vocabulary standard.'],
  ),
  turn(
    'monitoring',
    'The percentage of poor ratings falls after a software update. Incomplete calls have disappeared from the evaluation report.',
    'What would you test first?',
    2,
    'coverage',
    'Check who enters and leaves the measurement pipeline before interpreting the result.',
    ['Rebalance the classes and retrain the ranker.', 'A different model cannot restore the missing denominator.'],
    [
      'Reduce the threshold until the old percentage returns.',
      'Matching the old result hides the reason for the change.',
    ],
    [
      'Reconcile all calls against processed calls by group and version.',
      'A stable denominator is a prerequisite for comparing the rates.',
    ],
  ),
];
export const pmp: Step[] = [
  turn(
    'people · kickoff',
    'Twelve sites are moving to one appointment service. The sponsor calls a booking a success. Site leaders count completed visits. The vendor counts installations.',
    'What should happen before signing off on the charter?',
    2,
    'shared vision',
    'Agree on the business outcome, the baseline, the measure and who owns it. A deliverable can be accepted without a benefit being realized.',
    [
      'Adopt the contract’s installation count.',
      'That tells you whether equipment arrived. It cannot settle the sponsor’s question.',
    ],
    [
      'Let each site keep its own success measure.',
      'Local detail helps. Twelve definitions still give no answer about the rollout.',
    ],
    [
      'Bring the three groups together to agree on the intended result and ownership.',
      'The sponsor chooses completed visits with waiting time as a guardrail. The vendor still owes installations.',
    ],
  ),
  turn(
    'people · the missing voice',
    'The night crew will handle failed bookings after launch. The kickoff has one representative per region, all from the day shift.',
    'What is the best next move?',
    0,
    'stakeholder engagement',
    'A stakeholder can have little formal power and still determine the outcome. Engagement should match impact and the information needed.',
    [
      'Observe a night handoff and invite those staff to design the exception process.',
      'A night technician points out that the escalation contact signs off at six.',
    ],
    [
      'Email the slide deck to the site managers.',
      'Information moved in one direction. The workflow assumption is still untested.',
    ],
    ['Wait for training to collect staff reactions.', 'Late feedback makes a simple correction more expensive.'],
  ),
  turn(
    'process · the dependency',
    'Configuration takes four days. After that, training takes six days and validation takes eight days. Both run in parallel. Launch takes two days after both finish. No resource conflicts exist.',
    'How long is the schedule, and how much total float does training have?',
    1,
    'critical path and float',
    'The longest dependent path sets the finish. A branch can slip until it affects the join. Here 4 + 8 + 2 = 14 days. Training can consume 8 − 6 = 2 days of float.',
    ['20 days, zero float', 'That schedules the two independent branches one after another.'],
    ['14 days, two days of float', 'Training finishes on day ten. Validation ends on day twelve.'],
    [
      '14 days, four days of float',
      'The join waits two extra days after training. Configuration is on both paths.',
    ],
  ),
  turn(
    'process · the expensive shortcut',
    'The sponsor needs one day back. Only validation is on the critical branch after configuration. A qualified extra tester costs $900 and cuts validation by one day. A trainer costs $300 and cuts training by two. Scope must stay fixed.',
    'Which is an example of crashing that actually helps?',
    2,
    'crashing versus fast tracking',
    'Crashing adds resources to shorten critical work. Fast tracking overlaps normally sequential tasks, often adding rework risk. Recheck the critical path after each change.',
    ['Add the extra trainer.', 'The cheaper branch finishes even earlier. Launch remains blocked by validation.'],
    ['Begin launch before validation ends.', 'That is fast tracking and it violates the stated dependency.'],
    ['Add the extra validation tester.', 'The critical branch drops to seven days. Launch can advance one day.'],
  ),
  turn(
    'business environment · the change',
    'The approved predictive baseline covers appointment reminders. A director requests identity matching at every site. The approved change plan requires review for scope additions.',
    'What should you do next?',
    0,
    'integrated change control',
    'Assess scope, cost, time, risk and benefits together before the authorized decision. Approval precedes rebaselining.',
    [
      'Log the request, analyze the impact and route it to the designated authority.',
      'The director sees what would have to move or be funded.',
    ],
    [
      'Add the item to the development queue and let the team absorb it.',
      'The scope moved without examining the other commitments.',
    ],
    [
      'Reject the change because the baseline was approved.',
      'A baseline controls change. It does not forbid improvement.',
    ],
  ),
  turn(
    'people · the argument',
    'Two leads disagree about whether the call center can handle launch. One cites average demand, the other the peak hour. You have time to investigate.',
    'What should the project manager do first?',
    1,
    'conflict resolution',
    'Work the disagreement at its source when practical. Distinguish a conflict of evidence from a conflict of authority.',
    [
      'Split the difference between the two forecasts.',
      'A compromise number can still leave peak demand unserved.',
    ],
    [
      'Facilitate a joint review of peak demand, service expectations and staffing.',
      'They discover that they were trying to protect different service levels.',
    ],
    [
      'Ask the sponsor to choose a lead’s forecast.',
      'Escalation before clarifying assumptions wastes the sponsor’s time.',
    ],
  ),
  turn(
    'process · earned value',
    'At a milestone, planned value is $120k, earned value is $90k and actual cost is $100k. The budget at completion is $300k.',
    'How is the project performing?',
    2,
    'CPI and SPI',
    'Earned value is the budgeted value of completed work. CPI = EV / AC. SPI = EV / PV. A ratio below 1 is unfavorable.',
    [
      'Under budget and behind schedule because cost is below plan.',
      'Actual spend below planned value ignores how little work has been earned.',
    ],
    ['Over budget but ahead of schedule with SPI of 1.33.', 'That reverses the schedule ratio.'],
    [
      'Over budget for work completed and behind plan. CPI is 0.90 and SPI is 0.75.',
      'Every dollar spent earned 90 cents of budgeted work. The team earned three quarters of plan.',
    ],
  ),
  turn(
    'process · forecast',
    'The budget is $300k, actual cost is $100k and earned value is $90k. Cost efficiency is expected to continue unchanged.',
    'What is the estimate at completion?',
    0,
    'estimate at completion',
    'When the current cost performance persists, EAC = BAC / CPI. If the remaining work can instead be done at its original budgeted rate, use AC + BAC − EV.',
    ['About $333k', 'CPI is 0.90. Dividing $300k by 0.90 gives about $333k.'],
    ['$310k', 'That assumes future work is performed at the originally budgeted rate.'],
    ['$270k', 'Multiplying by CPI predicts lower cost when efficiency worsens.'],
  ),
  turn(
    'business environment · supplier',
    'The risk register says a language vendor might miss a deadline. The deadline passed yesterday and launch preparation is now blocked.',
    'What changed?',
    1,
    'risk versus issue',
    'A risk is uncertain. An issue has occurred. Link the records, enact the agreed response and name the person responsible for resolution.',
    ['Increase probability and reconsider it at the monthly risk review.', 'The event is no longer uncertain.'],
    [
      'Log an issue, activate the agreed fallback and update the related risk.',
      'The fallback owner can act now while the team reassesses downstream exposure.',
    ],
    [
      'Close the risk and wait for the revised contract.',
      'The trigger fired, but the blocker has no resolution owner.',
    ],
  ),
  turn(
    'people · shared authority',
    'A functional manager takes back the only trainer without notice. Your matrix arrangement gives you no unilateral authority over assignments.',
    'How do you protect the goal?',
    2,
    'negotiation in a matrix',
    'Use the resource plan and shared priorities to negotiate. Escalate unresolved tradeoffs using the agreed governance path.',
    ['Assign the trainer back and issue a new task list.', 'A schedule is not authority over a shared employee.'],
    [
      'Delay training and announce the new schedule without discussion.',
      'The decision may be avoidable and can create new commitments.',
    ],
    [
      'Review the commitment with the manager and negotiate coverage using the schedule impact.',
      'The manager can now compare the competing needs and offer an alternative.',
    ],
  ),
  turn(
    'business environment · a new rule',
    'A new accessibility requirement will apply before launch. Predictive work covers contracts. An agile team owns the booking screen.',
    'What is the best coordinated response?',
    0,
    'hybrid governance',
    'Match the control to the work. One business change can require contract review, updated acceptance evidence and reordered development work.',
    [
      'Confirm applicability, assess the impact and coordinate contract changes with backlog and test updates.',
      'The legal owner, supplier and team work against the same acceptance evidence.',
    ],
    [
      'Place a new story in the backlog and consider the contractual impact after release.',
      'The contract and sign-off may fail even if the screen works.',
    ],
    [
      'Freeze every iteration until the complete project plan is rewritten.',
      'The requirement calls for control and evidence. It does not necessarily block unrelated learning.',
    ],
  ),
  turn(
    'process · the handoff',
    'All sites are installed. The sponsor expects fewer missed visits over six months. The project team disbands next week.',
    'What is the strongest closeout step?',
    1,
    'benefits realization',
    'Closeout transfers operational ownership. A benefits plan identifies a baseline, target, decision owner and schedule for measuring value after delivery.',
    [
      'Close the project once the final invoice and lessons learned are filed.',
      'A record exists but no one is responsible for observing value.',
    ],
    [
      'Confirm acceptance, assign a benefits owner and schedule baseline-to-target checks.',
      'The outcome will still have a named owner after the team leaves.',
    ],
    [
      'Keep the project staffed until every long-term benefit is verified.',
      'Long-term tracking can be owned by operations without keeping the entire team.',
    ],
  ),
];

export const cphq: Step[] = [
  turn(
    'leadership · a green dashboard',
    'A network reports 96% of pickups ready on time. Complaints about wasted trips have doubled. Each site can choose when its timer starts.',
    'What should the quality lead bring to the council first?',
    2,
    'operational definition',
    'Make performance comparable before setting incentives. Agree on the start, end, denominator, exceptions, owner and connection to what people experience.',
    [
      'Rank all sites and coach the bottom three.',
      'The ranking rewards the most generous definition of “on time.”',
    ],
    ['Raise the target from 95% to 98%.', 'You have made an inconsistent measure more consequential.'],
    [
      'Trace a sample from request to pickup and agree on one shared measure.',
      'The sites discover one starts its clock only after the order is ready.',
    ],
  ),
  turn(
    'analytics · the impressive average',
    'Site A had 8 wasted trips in 40 pickups. Site B had 12 in 360. Each pickup can generate at most one wasted trip in this exercise.',
    'What is the combined rate per 100 pickups?',
    0,
    'pooled proportion',
    'Pool the numerator and denominator when the question concerns all eligible pickups. Averaging the site rates gives a tiny site equal weight.',
    ['5.0', '20 / 400 = 5%. Site A still deserves attention at 20%.'],
    ['11.7', 'That is the unweighted average of the two site rates.'],
    ['3.3', 'That is the rate for the larger site alone.'],
  ),
  turn(
    'improvement · the bottleneck',
    'Staff say a caller routinely tells the same story to three different people. Management suspects poor training but nobody has watched a handoff.',
    'What would you do first?',
    1,
    'current-state process map',
    'Observe work as it happens. A process map exposes queues and handoffs. A fishbone organizes possible causes after the failure has been defined.',
    [
      'Build a Pareto chart of employee names in complaints.',
      'The chart highlights who answered at the end of the chain.',
    ],
    [
      'Follow several real workflows and map handoffs with frontline staff.',
      'The transfer screen discards the original message at the second desk.',
    ],
    [
      'Start a mandatory training series about call ownership.',
      'The team can follow the instructions and still lose the message.',
    ],
  ),
  turn(
    'patient safety · a near miss',
    'A new label printer is due at every site. During simulation, two jobs can be confused if one pauses. No incident has occurred.',
    'Which approach best anticipates failure across the process before rollout?',
    2,
    'FMEA versus root cause analysis',
    'Failure mode and effects analysis looks forward. Root cause analysis reconstructs how a particular event happened. Both can support system redesign.',
    [
      'Use a control chart to estimate the current error rate.',
      'There is no operating series for the proposed process yet.',
    ],
    [
      'Reconstruct one past incident to assign responsibility.',
      'That would not identify every vulnerable step in the new setup.',
    ],
    [
      'Map the steps, failure modes, effects and safeguards, then test the priority fixes.',
      'The team finds a second failure at reprint and can test both before release.',
    ],
  ),
  turn(
    'population health · invisible arrivals',
    'Online confirmations improved. People who use an interpreter rarely appear in the survey because it is sent in one language through an app.',
    'What evidence would best address the possible gap?',
    0,
    'selection bias and equity',
    'Start with the eligible population, compare reach and outcomes across relevant groups and deliberately seek people absent from the feedback channel.',
    [
      'Compare all eligible pickups by language and invite feedback through accessible routes.',
      'Now differences in reach can be separated from differences in reported experience.',
    ],
    [
      'Send the same survey to twice as many app users.',
      'The sample can get larger without including the missing population.',
    ],
    [
      'Exclude incomplete responses and adjust the final average for site size.',
      'That changes the calculation, not who could respond.',
    ],
  ),
  turn(
    'care transitions · the missing handoff',
    'A referral system says “sent” when a message leaves the first queue. The receiving team reports it sometimes has no record.',
    'Which measure most directly checks whether responsibility actually transferred?',
    1,
    'closed-loop referral',
    'Define a completed transfer in terms of acceptance by a receiving owner, with a deadline and escalation for exceptions. A dispatch receipt covers only the sending step.',
    ['Messages sent per hour by the referring team', 'Higher volume can coexist with missing messages.'],
    [
      'Eligible referrals acknowledged by a named receiving team within the agreed time',
      'You can now locate silent failures and route unresolved cases.',
    ],
    [
      'Average time to create a referral note at the originating site',
      'Faster documentation improves a different part of the process.',
    ],
  ),
  turn(
    'analytics · the chart',
    'Each week the team tracks the proportion of pickups with at least one delay. Weekly sample sizes vary between 80 and 500. Each pickup is classified once as delayed or on time.',
    'Which control chart fits the data best?',
    2,
    'p chart',
    'A p chart tracks a proportion with a denominator that can vary. A u chart tracks counts of defects per unit, where one unit may have multiple defects. An individuals chart fits one continuous observation per interval.',
    ['u chart', 'The outcome here is binary per pickup. Counting all separate delays would change the question.'],
    ['individuals chart of wait time', 'That needs a time value. The current data record only delayed or on time.'],
    [
      'p chart with limits reflecting the weekly denominator',
      'Small weeks legitimately have wider limits than large weeks.',
    ],
  ),
  turn(
    'quality review · the outlier',
    'One location has twice the network’s reported error rate. Its internal audit samples three times as many difficult orders as other locations.',
    'What should happen before inferring a performance problem?',
    0,
    'comparability and case mix',
    'Review definitions, ascertainment, sampling and case mix before attributing an observed difference to performance.',
    [
      'Validate with common sampling and compare equivalent groups of orders.',
      'The quality lead can separate selection effects from a remaining gap.',
    ],
    [
      'Publish the ranking because both figures are percentages.',
      'A percentage does not adjust for different sampling rules.',
    ],
    [
      'Exclude the outlier until its result is close to the network average.',
      'That hides potentially useful evidence.',
    ],
  ),
  turn(
    'accreditation · the record',
    'Every site has a signed policy for resolving missing handoffs. Survey preparation shows all staff attended training.',
    'Which activity provides stronger evidence of daily implementation?',
    1,
    'tracer',
    'Follow a case across people, records and transitions. A policy establishes an expectation. A tracer tests what actually happened.',
    ['Ask leaders to sign the same policy again.', 'Signatures confirm awareness of a document.'],
    [
      'Trace a recent handoff through both teams and verify how an exception was closed.',
      'You can see whether the rule survived contact with the workflow.',
    ],
    ['Count the training certificates stored in the learning system.', 'Attendance leaves execution untested.'],
  ),
  turn(
    'improvement · scale or learn',
    'In one afternoon trial, a new text reduced repeat contacts from 14 to 7. Counter waits rose from 8 minutes to 20. The trial used one unusually well-staffed location.',
    'What next step best fits an improvement cycle?',
    2,
    'PDSA and balancing measures',
    'Plan, do, study, act. Make a prediction, test on a small scale, study intended and unintended results, then adapt. A balancing measure checks whether a gain moved a burden elsewhere.',
    [
      'Standardize the text immediately and make repeat contacts the incentive.',
      'One favorable measure can hide a cost elsewhere.',
    ],
    [
      'Reject the idea because the result does not prove causation.',
      'A small test can guide learning without being a definitive trial.',
    ],
    [
      'Revise the workflow and retest across shifts, predicting both repeat calls and wait time.',
      'Now the team can see whether the gain survives ordinary staffing.',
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
