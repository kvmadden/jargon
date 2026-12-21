import { chapter, page, type Course, type Reference } from './reader.ts';
import { ref } from './course-sources.ts';
import { trackInfo } from './packs.ts';
const pmi: Reference = [trackInfo.PMP.link, trackInfo.PMP.guide];
const terms = ref('PMI · lexicon', 'PMI');
const earn = ref('PMI · earned value', 'ev');
const chart = ref('PMI · critical path', 'path');
const agile = ref('Agile Manifesto', 'agile');
const risk = ref('PMI · risk responses', 'risk');
const raci = ref('PMI · stakeholders and RACI', 'raci');
export const pmpCourse: Course = {
  outline: pmi,
  edition: 'PMI · July 2026 examination content outline',
  focus:
    'Follow a claims rollout from approval to handoff. Keep the names of the documents, decision rights and formulas straight. The worked numbers use one small budget.',
  chapters: [
    chapter(
      'who can decide',
      'People · 33% plus governance',
      page(
        'map pmi pmp pmbok',
        'the exam has three domains',
        'Longer bars mean more questions on the July 2026 exam. Tap a domain to see what it covers.',
        [
          [
            'People · 33%',
            'Vision, team leadership, conflict, stakeholder engagement, communication and knowledge transfer.',
            'Team conflict and knowledge transfer belong to which domain? What’s its exam share?',
          ],
          [
            'Process · 41%',
            'Integrated plans, scope, value, resources, procurement, finance, quality, schedule, status and closure.',
            'Which domain covers procurement and scheduling? What’s its exam share?',
          ],
          [
            'Business Environment · 26%',
            'Governance, compliance, changes, issues, risk, continuous improvement and the environment around the work.',
            'Which domain includes governance and compliance? What’s its exam share?',
          ],
        ],
        'A conflict over who gets a specialist is a People question. Building the staffing schedule is Process. A regulation limiting staff hours is Business Environment.',
        [pmi, ref('PMBOK Guide', 'book')],
        [
          'delivery approaches and older exams',
          'The Project Management Institute (PMI) sets the outline. About 40% of questions use predictive approaches. The other 60% cover agile and hybrid approaches. An older 42/50/8 exam split and lists of 49 processes belong to earlier material. The PMBOK Guide, now in its eighth edition, is a reference. Its chapters are a different organizing scheme from the exam domains.',
        ],
      ),
      page(
        'organization pmo pmi charter',
        'project, program or portfolio?',
        'Look for the reason the work is grouped. A shared customer or a shared spreadsheet tells you very little.',
        [
          [
            'Project → unique result',
            'Temporary work to launch the new claims flow. Running it indefinitely belongs to operations.',
            'Launching a new claims process and running it afterward are different kinds of work. Which is the project?',
          ],
          [
            'Program → shared benefits',
            'Coordinate related projects for benefits such as reducing claim delays across intake, review and appeals.',
            'Why would intake, review and appeals projects be managed as one program?',
          ],
          [
            'Portfolio → strategy',
            'Choose and balance investments against priorities and capacity. They need not depend on each other.',
            'What do you call a group of investments chosen to serve a strategy, even if they don’t depend on one another?',
          ],
          [
            'PMO → support or authority',
            'A project management office can offer guidance, require standards or directly run projects. Check the mandate.',
            'An office sends scheduling guidance. What would tell you whether it can require the team to follow it?',
          ],
        ],
        'A sponsor can secure funding. A project manager integrates delivery. Name a business owner who remains accountable for measuring benefits after the project closes.',
        [pmi, terms, ref('PMI · sponsorship', 'sponsor')],
      ),
      page(
        'authorize charter wbs opa',
        'what authorizes the work?',
        'A business case explains why. A charter authorizes. A plan explains how to deliver and control the work.',
        [
          [
            'Business case and benefits plan',
            'Justify the investment against alternatives. Name the outcome, owner, baseline, target and measurement date.',
            'Where would you look for the investment rationale and the plan for checking benefits later?',
          ],
          [
            'Project charter',
            'Sponsor or initiating authority formally authorizes the project and gives the project manager authority to apply resources within that mandate.',
            'Which document lets a project manager apply resources to the work? Who issues it?',
          ],
          [
            'Integrated plan',
            'Coordinate scope, schedule, cost, quality, resources, communications, procurement, risk and stakeholder plans. Document assumptions and constraints.',
            'Which plan ties together scope, dates, costs and risk controls?',
          ],
        ],
        'A sponsor’s objective is faster claims. The charter authorizes the initiative. A signed charter alone cannot tell the team which dates or costs are approved baselines.',
        [ref('PMI · charter', 'charter'), pmi, terms],
      ),
      page(
        'who raci pmo po',
        'R does the work. A answers for it.',
        'A responsibility assignment matrix separates contributors from the person accountable for a particular outcome.',
        [
          [
            'R · Responsible',
            'Performs the task. More than one person can contribute.',
            'Which RACI role belongs to the analyst who prepares a report?',
          ],
          [
            'A · Accountable',
            'Owns the result. For clarity, use a single A for each activity in a conventional RACI.',
            'Which RACI role owns the final result, and how many people generally hold it for an activity?',
          ],
          [
            'C · Consulted',
            'Provides input before the decision. Communication goes both ways.',
            'Which RACI role gives two-way advice before the release decision?',
          ],
          [
            'I · Informed',
            'Receives an update. The role alone carries no approval authority.',
            'Which RACI role gets the final announcement without having to approve it?',
          ],
        ],
        'An analyst prepares a cutover report, a release owner signs off, compliance advises and sites receive the decision. Read across that row as R, A, C and I.',
        [raci, pmi],
        [
          'power and interest',
          'High power plus high interest suggests close involvement. Keep high-power, lower-interest stakeholders satisfied. Keep those with high interest informed. Reassess when conditions change.',
        ],
      ),
      page(
        'conflict raci charter',
        'match the conflict response to the stakes',
        'A team charter sets working agreements. A project charter authorizes the initiative. Read the first word.',
        [
          [
            'Collaborate or problem-solve',
            'Understand competing needs, seek evidence and solve the underlying issue. Compromise gives up something on each side.',
            'Two teams need the same tester. How does collaboration differ from splitting the tester’s time as a compromise?',
          ],
          [
            'Accommodate or withdraw',
            'Accommodating yields on the issue. Withdrawing buys time or avoids an unproductive confrontation. Neither necessarily resolves the cause.',
            'How is conceding a point different from stepping away from the discussion?',
          ],
          [
            'Direct when warranted',
            'A time-critical safety action or clear policy can require an immediate decision by someone with authority. Escalate outside the team’s remit.',
            'When might a leader need to give an immediate direction? What if they lack authority?',
          ],
        ],
        'Two leads want the same tester. Start with the dates, dependencies and shared goal. If a compliance deadline cannot move and capacity exceeds your authority, take options to the resource owner.',
        [pmi, ref('PMI · conflict', 'conflict')],
        [
          'leadership',
          'Direct when people need clarity. Coach when building competence. Facilitate decisions and remove blockers for a self-managing team. Pair team members to move knowledge held by just one person.',
        ],
      ),
      page(
        'communication raci pmo',
        'sending and understanding are separate',
        'A stakeholder register tells you who is involved. A communication plan tells you which information, channel, timing and feedback each person needs.',
        [
          [
            'Interactive · exchange',
            'Use conversation when understanding must be confirmed or conflict resolved. Close the loop by asking for a restatement or action.',
            'A handoff was misunderstood. What kind of communication lets you verify that the receiver understands?',
          ],
          [
            'Push and pull',
            'Push sends a targeted update. Pull lets someone retrieve material from a shared location. Neither establishes understanding by itself.',
            'How is emailing the report different from leaving it in the shared library? What does either prove?',
          ],
          [
            'Channels · n(n − 1) ÷ 2',
            'For n people, each can connect to n − 1 others. Divide by two because A–B and B–A are one pair.',
            'What formula counts the possible communication channels among n people? Why divide by two?',
          ],
        ],
        'Two people join a team of six. How many new channels appear? Six people have 6 × 5 ÷ 2 = 15 pairs. Eight have 8 × 7 ÷ 2 = 28. That adds 13 channels.',
        [pmi, raci, ref('PMI · communication', 'channels')],
      ),
    ),
    chapter(
      'how work moves',
      'Process · delivery, scope and schedule',
      page(
        'delivery pb sb wbs',
        'predictive, adaptive or hybrid?',
        'Decide which assumptions are stable and where evidence can still change what is built.',
        [
          [
            'Predictive',
            'Define scope and baselines early when requirements are stable. Assess material changes through the agreed control process.',
            'Which approach sets baselines early and evaluates changes against them when requirements are stable?',
          ],
          [
            'Iterative or incremental',
            'Iterate to refine the same thing. Deliver increments to add usable pieces. Agile teams often combine these approaches in short feedback cycles.',
            'How does improving the same feature over several cycles differ from adding usable features in stages?',
          ],
          [
            'Hybrid',
            'Use different approaches for different parts. A regulated deadline can stay fixed while the incoming user workflow evolves.',
            'A filing date is fixed while users keep testing different workflows. What approach combines both?',
          ],
        ],
        'An approved change to a filing date might need formal review. Reordering two future interface items inside approved tolerances may belong to the Product Owner.',
        [pmi, agile, ref('Agile principles', 'values')],
        [
          'history',
          'The 2001 Agile Manifesto values people working together, useful results, customer collaboration and responsiveness. It still assigns value to process, documentation, contracts and plans.',
        ],
      ),
      page(
        'scope wbs rtm ccb',
        'a tree, a chain and a baseline',
        'The work breakdown structure divides approved scope. Traceability follows one requirement through delivery.',
        [
          [
            'WBS · work breakdown structure',
            'Decompose the total project scope into deliverables and work packages. The WBS dictionary supplies detail. Child components together account for the parent’s scope.',
            'What divides the project’s scope into deliverables and work packages? Where does each package get its detail?',
          ],
          [
            'RTM · requirements traceability matrix',
            'Connect a need with its source, deliverable, verification and acceptance. It can reveal a requirement with no test.',
            'Where would you check whether a requirement has a test and a route to acceptance?',
          ],
          [
            'Scope baseline',
            'Approved scope statement, WBS and dictionary. Compare proposed changes with this reference. The schedule and cost baselines answer other questions.',
            'Which three components make up the approved scope baseline?',
          ],
        ],
        'A missing export in the WBS might be a planning gap. A stakeholder requesting a new export after agreement may be a scope change. Check the trace first.',
        [terms, pmi, ref('PMI · baselines', 'cc')],
      ),
      page(
        'network cpm fs ss ff sf',
        'read dependency letters left to right',
        'First letter = predecessor milestone. Second letter = successor milestone. S means start. F means finish.',
        [
          [
            'FS and SS',
            'Finish-to-start → finish A before B starts. Start-to-start → B can start once A starts.',
            'What has to happen to A before B can start in FS? What changes in SS?',
          ],
          [
            'FF and SF',
            'Finish-to-finish → B cannot finish before A finishes. Start-to-finish → B cannot finish until A starts. Think of staff relief.',
            'A replacement team must start before the original team can finish. Which dependency is that, and how is it different from FF?',
          ],
          [
            'Lag and lead',
            'Lag adds a wait after the specified event. Lead allows overlap. Record the dependency and any offset separately.',
            'What do you call an added wait between activities? What do you call an offset that allows overlap?',
          ],
        ],
        'A replacement help desk must start before the old help desk can finish. Make the replacement A and the old desk B. That is start-to-finish.',
        [terms, chart, ref('PMI · scheduling', 'chart')],
      ),
      page(
        'float cpm fs',
        'the longest path sets the earliest finish',
        'For an unconstrained dependency network with resources available, add durations along each path. Parallel paths do not add to each other.',
        [
          [
            'Forward pass',
            'Start at zero and add durations. At a join, wait for the last required predecessor. Paths ending on days 7 and 9 let the next task start on day 9.',
            'Two required paths reach the same task on days 7 and 9. When can it start, and which scheduling pass tells you?',
          ],
          [
            'Backward pass',
            'Latest start = latest finish − duration. At a split, respect the earliest necessary successor deadline.',
            'Working back from the deadline, how do you find the latest start? Which deadline controls when successors differ?',
          ],
          [
            'Total and free float',
            'Total float = late start − early start. Free float is how long you can slip without delaying the next activity’s early start.',
            'How does the time you can slip without delaying the whole project differ from the time you can slip without delaying a successor?',
          ],
        ],
        'Two parallel routes take 4 + 5 days and 3 + 4 days. The join is day 9. The shorter route has two days of total float. A three-day slip makes that route critical.',
        [chart, terms],
        [
          'watch the assumptions',
          'A hard finish constraint can create negative total float. Multiple critical paths can exist. If a question numbers days starting at one, follow its inclusive counting convention.',
        ],
      ),
      page(
        'compression cpm pert',
        'buy time or overlap work?',
        'Shortening a noncritical path often has no effect on the finish date. Recalculate after each change.',
        [
          [
            'Crashing',
            'Spend more to shorten work where additional resources help. Compare added cost per unit of time saved on the controlling path.',
            'Which technique spends more to shorten a critical activity? How do you compare two options?',
          ],
          [
            'Fast tracking',
            'Overlap activities that would normally follow one another. This adds coordination and rework risk.',
            'Which technique starts the next activity early, and what risk does that add?',
          ],
          [
            'Leveling and smoothing',
            'Leveling respects resource limits and can extend the finish. Smoothing uses available float to reduce peaks without moving the finish.',
            'Which resource adjustment can move the finish date? Which stays within available float?',
          ],
        ],
        'Paying $600 to remove two critical days costs $300 per day. If another route becomes critical after one day, the two-day activity saving may buy only one project day.',
        [chart, terms, pmi],
      ),
      page(
        'estimate pert cpm',
        'one set of estimates, two averages',
        'O is optimistic, M most likely and P pessimistic. Check how heavily the problem weights the middle estimate.',
        [
          [
            'Triangular mean',
            '(O + M + P) ÷ 3. All three numbers carry equal weight.',
            'How would you average optimistic, most likely and pessimistic estimates with equal weights?',
          ],
          [
            'Classic PERT estimate',
            '(O + 4M + P) ÷ 6. The weights sum to six. The traditional duration standard deviation estimate is (P − O) ÷ 6.',
            'What is the classic PERT formula? How would you estimate the standard deviation from the extremes?',
          ],
          [
            'Other techniques',
            'Analogous draws on comparable work. Parametric uses a rate times quantity. Bottom-up adds estimates from the smaller pieces.',
            'Which estimate uses a comparable project, which uses a unit rate and which adds the individual pieces?',
          ],
        ],
        'For 2, 5 and 14 days, triangular gives 7 days. PERT gives (2 + 20 + 14) ÷ 6 = 6 days. The classic spread estimate is 2 days.',
        [ref('PMI · three-point estimating', 'three'), terms],
      ),
    ),
    chapter(
      'what the money means',
      'Process · performance, forecasts and procurement',
      page(
        'earned evm ev pv ac bac',
        'what did the money buy?',
        'Twelve pharmacy upgrades have a budget of $10,000 each. By Friday eight were due, six were complete and the project had spent $75,000.',
        [
          [
            'PV · planned value',
            'Budgeted value of the work due by the reporting date. Eight × $10,000 gives $80,000.',
            'Eight upgrades were due at $10,000 each. What is the budgeted value of the work due, and what is it called?',
          ],
          [
            'EV · earned value',
            'Budgeted value of completed work. Six × $10,000 gives $60,000.',
            'Six upgrades are finished at a budget of $10,000 each. What value did the project earn?',
          ],
          [
            'AC · actual cost',
            'What the completed work actually cost. Use the $75,000 from the ledger.',
            'The ledger shows $75,000 spent to finish work budgeted at $60,000. Which amount is AC, and what does it measure?',
          ],
          [
            'BAC · budget at completion',
            'The baseline budget for all twelve upgrades. Twelve × $10,000 gives $120,000.',
            'Twelve upgrades are budgeted at $10,000 each. What is the budget at completion?',
          ],
        ],
        'Imagine three receipts. The schedule shows eight upgrades due, the completion list shows six and the bank shows the cash paid. Only the first two use the budgeted price.',
        [earn, ref('PMI · baseline', 'cc')],
      ),
      page(
        'efficiency cpi spi cv sv',
        'start with the work you earned',
        'Earned value goes on top when you divide and first when you subtract. C compares cost. S compares the schedule.',
        [
          [
            'CPI · cost performance index',
            'EV ÷ AC = 60 ÷ 75 = 0.80. A dollar spent buys 80 cents of work at budget prices.',
            'You spent $75,000 to complete work budgeted at $60,000. What is the cost performance index? Interpret one dollar spent.',
          ],
          [
            'SPI · schedule performance index',
            'EV ÷ PV = 60 ÷ 80 = 0.75. Only three quarters of the planned value has been earned.',
            'The schedule called for $80,000 of work. You earned $60,000. What is the schedule performance index?',
          ],
          [
            'CV and SV · variances',
            'Cost variance is EV − AC = −$15,000. Schedule variance is EV − PV = −$20,000. Both are unfavorable.',
            'You earned $60,000 against $80,000 planned and spent $75,000. What are the two variances, including their signs?',
          ],
        ],
        'A schedule variance in dollars does not give days late. Find which unfinished activities control the finish before promising a new date.',
        [earn],
      ),
      page(
        'forecast eac etc vac tcpi',
        'the forecast depends on what repeats',
        'Keep $120,000 as the original budget. The forecast changes when your assumption about future efficiency changes.',
        [
          [
            'EAC · estimate at completion',
            'If current cost efficiency continues, BAC ÷ CPI = $150,000. If remaining work costs exactly its budget, AC + (BAC − EV) = $135,000.',
            'Budget $120,000. Earned $60,000. Spent $75,000. What total cost do you expect if efficiency stays the same? What if the remaining work comes in on budget?',
          ],
          [
            'ETC and VAC',
            'Estimate to complete = EAC − AC. Variance at completion = BAC − EAC. Using the $150,000 forecast gives $75,000 remaining and a $30,000 overrun.',
            'The budget is $120,000, the forecast is $150,000 and $75,000 has been spent. What is left to spend at the forecast rate? How far over budget will you finish?',
          ],
          [
            'TCPI · to-complete performance index',
            'To meet the original budget, divide work left by money left. (BAC − EV) ÷ (BAC − AC) = 60 ÷ 45 ≈ 1.33. For a revised target, put EAC − AC on the bottom.',
            'You’ve earned $60,000 of a $120,000 budget and spent $75,000. What efficiency does the remaining work need to hit the original budget?',
          ],
        ],
        'Getting from 0.80 to 1.33 needs a credible change. Reforecasting what is likely does not approve a new baseline.',
        [earn],
        [
          'when both factors matter',
          'If the question says both cost and schedule performance affect remaining work, one common estimate is AC + (BAC − EV) ÷ (CPI × SPI). That gives $175,000 here.',
        ],
      ),
      page(
        'valuation npv roi irr emv',
        'money now or money later?',
        'A sponsor compares an immediate payment with future benefits. Match the calculation to the question.',
        [
          [
            'NPV · net present value',
            'Discount each period’s net cash flow to today and add the amounts, including the initial investment. A positive value clears the stated discount rate in this model.',
            'How do you compare future cash flows with an investment made today at a specified discount rate?',
          ],
          [
            'ROI · return on investment',
            'In a simple undiscounted example, use net gain divided by investment. State the time horizon.',
            'How do you calculate a simple return without discounting? What period do you need to specify?',
          ],
          [
            'IRR and payback',
            'Internal rate of return makes NPV zero. Payback is time until the outlay is recovered. Simple payback ignores later cash flows and discounting.',
            'Which measure finds the rate that makes net present value zero? Which tells you when you recover the initial cost?',
          ],
        ],
        'Spend $100 today, receive $110 in one year. Simple ROI is 10%. At a 10% discount rate, the receipt is worth $100 today. NPV is zero.',
        [ref('PMI · business case', 'money'), pmi],
      ),
      page(
        'contracts fixed-price cp tm rfi rfq rfp',
        'who absorbs the overrun?',
        'Scope certainty matters. Identify the payment rule before guessing which party carries the cost risk.',
        [
          [
            'Fixed price',
            'For a specified scope the seller usually bears more overrun risk. Different terms may share incentives or allow adjustments.',
            'The seller commits to a set total for a defined scope. Who usually carries more of the overrun risk?',
          ],
          [
            'Cost reimbursable',
            'The buyer reimburses allowable costs under the contract, often plus a fee. Watch what counts as allowable and which controls apply.',
            'What kind of contract repays the seller’s allowable costs? Which terms matter to the buyer?',
          ],
          [
            'Time and materials',
            'Agreed rates multiplied by actual usage. A ceiling can limit exposure. A fixed hourly rate leaves quantity uncertain.',
            'A supplier quotes a fixed hourly rate with no agreed number of hours. Why is the final bill uncertain?',
          ],
        ],
        'A fixed price for migrating 200 interfaces and $150 per hour for discovery transfer different risks. The hourly rate alone cannot tell you the final bill.',
        [ref('PMI · buyer and seller', 'contracts'), pmi],
        [
          'requests',
          'RFI asks for information. RFQ seeks quotations for a defined purchase. RFP invites proposals for how to solve a need. Follow the buyer’s own procurement process.',
        ],
      ),
    ),
    chapter(
      'when circumstances change',
      'Business Environment · governance, risk, value and ethics',
      page(
        'change ccb rtm opa',
        'request, approval, change',
        'A director wants two more stores. In a controlled plan, accepting the request for review is different from agreeing to deliver it.',
        [
          [
            'Record and analyze',
            'Log the request. Check scope, schedule, costs, benefits, dependencies and risk. Look up decision rights.',
            'A director requests two more stores. What should happen before a decision is made?',
          ],
          [
            'Decide at the right level',
            'A change control board (CCB) or another authorized person may approve, reject or defer. Follow the change plan and any emergency procedure.',
            'Who has the right to approve, reject or defer adding two stores? How do you check?',
          ],
          [
            'Then update',
            'If approved, change the affected documents, forecasts and authorized baselines. Inform the people doing the work and verify implementation.',
            'Once the change is approved, what must be updated and how do you check that it takes effect?',
          ],
        ],
        'An iterative team can reorder future work through its normal backlog process. A binding contract still has to be changed by someone with authority.',
        [pmi, terms, ref('PMI · baseline', 'cc')],
        [
          'OPA versus EEF',
          'Organizational process assets include templates, procedures and historical knowledge. Enterprise environmental factors include market conditions, culture and constraints the project operates within.',
        ],
      ),
      page(
        'risk-work emv opa',
        'risk, issue or assumption?',
        'An uncertain event can help or hurt. An issue is already present. An assumption is something treated as true for planning and worth validating.',
        [
          [
            'Risk register',
            'Name the uncertain event, likelihood, effect, owner, response and trigger. Log an actual disruption as an issue and act on it.',
            'Where would you record a possible outage and its trigger? Where does the outage belong once it happens?',
          ],
          [
            'EMV · expected monetary value',
            'Multiply each monetary outcome by its probability and add. Use a consistent sign convention for costs and benefits.',
            'How do you combine potential costs or gains with their probabilities to get one expected amount?',
          ],
          [
            'Reserve',
            'Contingency for identified risks is in the cost baseline. Management reserve sits outside that baseline but within the total project budget. Follow the rules to draw on it.',
            'Which reserve sits inside the cost baseline? Where does the other reserve sit?',
          ],
        ],
        'A 20% chance of an extra $50,000 cost represents $10,000 in expected cost. If the outage occurs, the bill can still be $50,000.',
        [ref('PMI · risk plan', 'risks'), ref('PMI · reserves', 'reserve'), pmi],
      ),
      page(
        'responses emv raci',
        'threats and opportunities come in pairs',
        'Choose the strategy that changes the right thing. Start by asking whether this event would hurt or help the objective.',
        [
          [
            'Avoid or exploit',
            'Remove the threat or make the opportunity happen. Eliminate a risky dependency or guarantee access to an early slot.',
            'Which strategy removes a threat altogether? Which aims to make an opportunity certain?',
          ],
          [
            'Mitigate or enhance',
            'Lower a threat’s probability or effect. Raise an opportunity’s probability or benefit.',
            'Which strategies reduce a possible loss or increase the odds of a gain without making either certain?',
          ],
          [
            'Transfer or share',
            'Move responsibility for a threat to a suitable party under an agreement. Share an opportunity with a partner able to capture the benefit.',
            'What do you call moving responsibility for a threat by agreement? What about teaming up to capture a benefit?',
          ],
          [
            'Accept or escalate',
            'Accept and monitor when appropriate. Escalate beyond the project when the decision lies outside its scope or authority.',
            'How does deciding to monitor a risk differ from sending it to someone with wider authority?',
          ],
        ],
        'A backup reduces the impact of downtime. A financial guarantee changes who pays. They address different parts of the same risk.',
        [risk, ref('PMI · risk planning', 'risks'), pmi],
      ),
      page(
        'flow wip po sprint',
        'how long does a request take?',
        'Decide when an item starts and finishes. Use the same process boundary for every count.',
        [
          [
            'Work in progress · WIP',
            'Items that have started but have not finished. A limit can encourage finishing before starting more work.',
            'Which items count toward WIP? Why might a team limit it?',
          ],
          [
            'Throughput and cycle time',
            'Throughput counts completed items per unit of time. Cycle time measures elapsed time from start to finish for one item.',
            'Which metric measures finished requests per day? Which measures elapsed time per request?',
          ],
          [
            'Little’s Law',
            'For a stable flow over a representative period, average WIP = average throughput × average cycle time. Match the units and count all items consistently.',
            'How does Little’s Law connect average work in progress, throughput and cycle time? When is it useful?',
          ],
        ],
        'An average of 12 active requests and 3 finishes per day implies 4 days of average cycle time under those assumptions. A growing queue gives you reason to check the assumptions.',
        [ref('Kanban Guide', 'kanban'), ref('Little’s Law', 'flow')],
        [
          'two more clocks',
          'Work item age runs from start to now for an unfinished item. A customer’s lead time can include waiting before work begins.',
        ],
      ),
      page(
        'quality rtm wbs pdsa',
        'who checks quality and who accepts?',
        'Compare the process producing a change, the result it produces and the person authorized to accept it.',
        [
          [
            'Assurance and control',
            'Audit how the team works to improve the process. Inspect or test an output to check whether it meets the stated requirements.',
            'How does auditing the process differ from testing a file it produces?',
          ],
          [
            'Verification and acceptance',
            'Technical checks can verify a deliverable. The authorized customer or sponsor accepts it under the agreed criteria.',
            'A file passed every technical check. What still has to happen before it’s formally accepted?',
          ],
          [
            'Cost of quality',
            'Prevention and appraisal are investments in conformance. Internal failures occur before delivery. External failures surface after delivery.',
            'Which two costs help meet the standard? What separates internal failure from external failure?',
          ],
        ],
        'Training someone to avoid a defect is prevention. Checking a file is appraisal. Rework before handoff and a customer complaint afterward fall on opposite sides of delivery.',
        [pmi, terms, ref('PMI · cost of quality', 'cost')],
      ),
      page(
        'ethics pmi raci',
        'a useful result can still be unacceptable',
        'PMI’s ethics code names responsibility, respect, fairness and honesty. Look for a conflict of interest or a duty to report facts accurately.',
        [
          [
            'Responsibility and honesty',
            'Own decisions and report the known facts, uncertainties and mistakes. Do not change an estimate to make a target look met.',
            'A sponsor asks you to lower a forecast to match a target. Which values guide your response, and what do you report?',
          ],
          [
            'Fairness and respect',
            'Disclose conflicts, follow the process for managing them, protect confidential information and hear affected people.',
            'A relative works for one of the bidders. What should you do before evaluating a bid?',
          ],
          [
            'Compliance',
            'Identify the applicable requirement and responsible authority. A project sponsor cannot waive an external legal obligation.',
            'The sponsor wants to skip a regulatory step. Whose authority and which requirements should you check?',
          ],
        ],
        'A relative works for one bidder. Disclose the relationship and follow the conflict process before participating further. A competitive quote cannot resolve the conflict on its own.',
        [ref('PMI · ethics', 'ethics'), pmi],
      ),
      page(
        'close charter pmo opa',
        'handoff is a decision',
        'A project ends. Operations can continue. Agree on who owns support and later benefit measurement before releasing the team.',
        [
          [
            'Confirm',
            'Check formal acceptance or record why the project stopped early. Reconcile contracts and finances.',
            'What should the closure record show if the project stops early? What financial work remains?',
          ],
          [
            'Transfer',
            'Hand over the product, records, training, unresolved work and ownership of residual risks.',
            'Besides the product, what should pass to the people taking over support?',
          ],
          [
            'Learn',
            'Capture lessons during delivery and at closure. Archive the final record and specify who checks benefits after the project.',
            'When should a team capture lessons? What needs a named owner after the project closes?',
          ],
        ],
        'Installing a routing tool is an output. A durable reduction in avoidable transfers is an outcome to measure after launch. Give someone a date and a measure.',
        [pmi, terms, ref('PMI · sponsorship', 'sponsor')],
      ),
    ),
  ],
};
