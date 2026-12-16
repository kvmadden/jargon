import type { Item } from './session';

export const domain0: (Item & {form:number})[] = [
  {
    "domain": 0,
    "form": 0,
    "topic": "charter",
    "prompt": "A regional board will fund one access project. Its mandate is to prevent the most missed visits in rural communities, regardless of district size. Estimates cover the same year and budget. Each proposal lists eligible rural visits and the expected absolute reduction in missed visits. Which proposal should lead?",
    "choices": [
      "Valley, 1,800 visits and 8 percentage points",
      "Ridge, 2,600 visits and 6 percentage points",
      "Plains, 4,900 visits and 3 percentage points",
      "Lakes, 1,300 visits and 11 percentage points"
    ],
    "correct": 1,
    "why": [
      "Valley would prevent 144 missed visits. The larger percentage improvement matters more if the board prioritizes rate change.",
      "Ridge would prevent 156 missed visits. Multiply eligible volume by the absolute change expressed as a proportion to compare total impact.",
      "Plains reaches the most visits but prevents an estimated 147 misses. Reach would win if the goal were maximum exposure.",
      "Lakes has the steepest rate reduction but prevents about 143 misses. The mandate concerns total misses prevented."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "timeliness",
    "prompt": "Trustees receive quarterly assurances that every serious quality concern has an action plan. Two issues marked complete have recurred. Management can still show that every assigned task was performed. Which addition to the board’s reporting requirement would best address the gap?",
    "choices": [
      "A count of actions verified by an independent reviewer",
      "A trend in overdue tasks by accountable executive",
      "A sample of cases matched to approved procedures",
      "A performance recheck linked to each original concern"
    ],
    "correct": 3,
    "why": [
      "An independent check of completed actions could detect false signoffs. Here execution is documented and the remaining question concerns results.",
      "Overdue tasks identify delays in carrying out plans. Both recurring issues already had their assigned work completed.",
      "Comparing cases with procedures tests adherence. A fully followed procedure may still leave the original quality concern unresolved.",
      "Trustees need evidence that the problem improved after the work was done. Link each concern to an outcome and reassessment date."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "fairness",
    "prompt": "After a hospital introduces confidential huddles, more employees endorse speaking up. Response rates rise sharply among supervisors and fall among night staff. Staffing proportions are unchanged. Which analysis should leaders request before crediting the huddles with a workforce-wide change?",
    "choices": [
      "Compare role and shift trends with fixed workforce weights",
      "Restrict both surveys to staff employed during both periods",
      "Compare overall ratings among respondents to each survey",
      "Track concerns raised per huddle across the whole hospital"
    ],
    "correct": 0,
    "why": [
      "Stable weights reduce distortion from who answered each survey. Differences among nonrespondents and other changes still limit causal claims.",
      "Employment in both periods could reduce turnover effects. It leaves unequal survey participation across roles and shifts unresolved.",
      "Respondent totals would describe the returned surveys accurately. Changes in the respondent mix can create an apparent gain across the hospital.",
      "Concern counts capture reporting activity. They can rise with attendance or emerging problems even if willingness to speak remains unchanged."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "signals",
    "prompt": "A rehabilitation network pays intake staff for rapid acceptance. Community partners report that referrals are now accepted immediately and then returned days later for missing records. The network wants to preserve quick access while discouraging premature acceptance. Which incentive design best addresses both aims?",
    "choices": [
      "Time from receipt to acceptance plus daily intake volume",
      "Time from acceptance to booking plus completed visit volume",
      "Time from receipt to booking plus avoidable return rate",
      "Time from receipt to review plus partner response time"
    ],
    "correct": 2,
    "why": [
      "The current incentive already rewards fast acceptance. Volume would help assess throughput but leaves the same opportunity to shift work downstream.",
      "Starting at acceptance allows delays before that step to disappear. Visit volume also changes with the number of incoming referrals.",
      "Starting at receipt retains the entire wait. Pairing it with avoidable returns makes premature handoffs visible even when booking improves.",
      "Review speed and partner response help diagnose delays. Neither directly reveals whether the network reaches a booking without unnecessary returns."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "voice",
    "prompt": "A community clinic’s family council helped redesign check-in. Satisfaction rose among returning families, yet first appointments still go unused. The council meets in the clinic on Tuesday mornings with established families. Which outreach would add the most useful perspective before the next redesign?",
    "choices": [
      "Interview first-time attendees immediately after they check in",
      "Interview families who booked their first visit but never arrived",
      "Invite established families from additional neighborhoods to join",
      "Ask schedulers to classify reasons recorded during cancellations"
    ],
    "correct": 1,
    "why": [
      "First-time attendees could describe confusion at arrival. Their experience omits the barriers that kept other families from reaching the clinic.",
      "People who never attended are missing from both feedback channels. Offer flexible contact options to discover what happened before arrival.",
      "Geographic diversity could improve representation among current visitors. Every additional member would still have successfully entered care.",
      "Recorded cancellation reasons can guide follow-up questions. They miss families who never contacted the clinic to cancel."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "charter",
    "prompt": "An imaging department can release evening slots to a cancer center, but doing so lengthens waits for other services. Both directors agree on the projected effects. Each controls only its own capacity, and neither can change the network’s access priorities. What should the quality lead do next?",
    "choices": [
      "Ask both directors to rank their local requests by urgency",
      "Invite a patient panel to choose a distribution of slots",
      "Have imaging test the allocation that fills the most slots",
      "Bring quantified alternatives to the network capacity sponsor"
    ],
    "correct": 3,
    "why": [
      "Local rankings would clarify demand if the effects were unknown. The unresolved decision is how to trade access across services.",
      "Patient priorities should inform the choice. A panel without allocation authority cannot settle competing service commitments for the network.",
      "Utilization could guide a test if unused slots were the problem. Here a full schedule can still disadvantage another service.",
      "The sponsor can weigh competing goals across departments. The agreed projections allow a decision about priorities and acceptable tradeoffs."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "economics",
    "prompt": "A records pilot frees 900 staff hours worth $27,000 annually. Of those hours, 300 replace paid overtime costing $45 per hour. The other hours go to existing backlogs. With a $10,000 annual license and no staffing changes, what recurring net cash benefit belongs in next year’s budget?",
    "choices": [
      "$3,500 in annual net savings",
      "$17,000 in annual net savings",
      "$13,500 in annual net savings",
      "$30,500 in annual net savings"
    ],
    "correct": 0,
    "why": [
      "The 300 avoided overtime hours save $13,500 in cash. Deducting the license leaves $3,500. Reassigned hours add capacity.",
      "Subtracting the license from all released labor value treats staff time reassigned to backlogs as cash removed from payroll.",
      "This is the avoided overtime spending before the annual license. It would represent net savings if the license were already covered.",
      "Adding full labor value and avoided overtime counts some hours twice and treats every reassigned hour as a budget reduction."
    ]
  },
  {
    "domain": 0,
    "form": 0,
    "topic": "charter",
    "prompt": "A hospital and an independent home care agency agree that delayed starts require attention. Each reports strong internal performance. The hospital stops timing at electronic transmission, and the agency starts at case assignment. Neither organization tracks what happens between those events. Which joint commitment should come first?",
    "choices": [
      "Audit each organization against its existing time standard",
      "Set a target for agency staffing at peak referral hours",
      "Assign joint oversight from referral through the first visit",
      "Compare transmission technology and fund the faster platform"
    ],
    "correct": 2,
    "why": [
      "Separate audits could reveal poor compliance within either organization. They would preserve the unmeasured interval between transmission and assignment.",
      "Staffing targets make sense once evidence implicates agency capacity. The invisible interval could also include routing or intake delays.",
      "Shared oversight makes both organizations accountable for the full wait. Linked timestamps can then locate the delay and guide local action.",
      "Technology comparisons would help if transfer speed were established as the bottleneck. The current clocks leave several other explanations open."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "mix",
    "prompt": "An integrated system promised to narrow the difference in interpreter access between its best and worst sites without reducing access anywhere. Each option shows projected percentage-point changes at the top, middle and bottom sites in that order. Site rankings will remain unchanged. Which plan narrows the gap the most while keeping that promise?",
    "choices": [
      "Top gains six, middle gains six, bottom gains six",
      "Top gains one, middle gains five, bottom gains eight",
      "Top gains four, middle gains eight, bottom gains ten",
      "Top holds steady, middle loses one, bottom gains nine"
    ],
    "correct": 1,
    "why": [
      "The six-point increase benefits everyone. The difference between top and bottom stays unchanged because both improve equally.",
      "The gap narrows by seven points and every site improves. Subtract the gain at the top from the gain at the bottom.",
      "This plan gives the bottom site its largest gain. The top also improves by four, so the gap shrinks by six.",
      "Nine points is the largest reduction in the gap, but the middle site loses access, violating the second condition."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "decision",
    "prompt": "A surgical service proposes another processing station. A time study shows an average of 45 busy minutes per station-hour, yet work queues for hours. Four services deliver their trays together before noon, when every station is occupied. Which analysis would most improve the capital decision?",
    "choices": [
      "Compare daily tray volumes with those of similar facilities",
      "Estimate the cost per tray at current average utilization",
      "Model peak queues with staggered arrivals versus a new station",
      "Estimate the useful life remaining for each processing station"
    ],
    "correct": 2,
    "why": [
      "Peer volume helps size a service with similar patterns. It cannot establish whether the current timing of arrivals creates this queue.",
      "Average unit cost would help evaluate operating efficiency. It hides the concentrated demand that could justify or avert the purchase.",
      "Testing both alternatives reveals whether changing delivery times can relieve the bottleneck before the organization commits to additional equipment.",
      "Useful life guides replacement decisions. Equipment age is less informative when functioning stations sit idle outside a concentrated arrival period."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "fairness",
    "prompt": "In a joint review of transfer delays, attending physicians attribute holds to transport. Dispatchers privately describe repeated changes in destination after a bed was assigned. During meetings, the first physician’s account usually becomes the official chronology. Which facilitation change best improves the evidence used for joint decisions?",
    "choices": [
      "Have a rotating physician and dispatcher approve the minutes",
      "Ask each service to vote on the most frequent contributor",
      "Establish a separate transport workgroup to review route times",
      "Check independent staff timelines against the case records"
    ],
    "correct": 3,
    "why": [
      "Shared approval distributes influence over documentation. It comes too late to recover observations that never entered the discussion.",
      "Voting can prioritize verified contributors. When accounts conflict, a majority may simply reproduce the hierarchy or the largest profession’s view.",
      "Transport review could resolve a routing problem. Isolating dispatchers would leave destination changes across services outside the analysis.",
      "Independent accounts protect observations from the first speaker’s influence. Comparing timestamps together lets the group investigate discrepancies without relying on rank."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "timeliness",
    "prompt": "A newly merged board inherits two quality committees. Each monitors falls, using different definitions and denominators. The committees can preserve local indicators, but trustees want defensible comparisons by next quarter. What should the board require before setting a shared performance target?",
    "choices": [
      "Rebuild both baselines with one measurement specification",
      "Convert both rates to events per thousand patient-days",
      "Compare each service’s percentile against its previous peer group",
      "Adopt the lower rate as the provisional system benchmark"
    ],
    "correct": 0,
    "why": [
      "Common event definitions, populations and exposure rules give trustees comparable baselines. Local indicators can continue to answer separate operational questions.",
      "Common units help when the events are already defined consistently. Here the numerator can differ even after denominator conversion.",
      "Peer percentiles convey relative standing within each previous comparison group. Different reference populations and definitions weaken direct comparisons between services.",
      "The lower number could reflect narrower counting rules. A benchmark becomes defensible after the board knows what each service actually counts."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "signals",
    "prompt": "A quality council asks for evidence that its new escalation process makes staff more willing to report concerns. Reports doubled after launch, while a confidential monthly review found a similar number of reportable situations. Which additional finding most directly supports the council’s interpretation?",
    "choices": [
      "More reports reach a manager within one business day",
      "More reports contain the information needed for initial review",
      "More independently identified situations have a matching staff report",
      "More units name a trained escalation contact on each shift"
    ],
    "correct": 2,
    "why": [
      "Faster management review supports responsiveness after submission. It gives little information about what proportion of concerns staff choose to submit.",
      "Better detail supports improved report quality. Staff may write clearer accounts while remaining equally reluctant to report other situations.",
      "Matching staff reports to independently identified situations estimates reporting behavior while reducing distortion from duplicate reports or changes in underlying event frequency.",
      "Designated contacts demonstrate infrastructure. Staff might have more opportunities to report without actually using them more often."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "delivery",
    "prompt": "A regional network approves a follow-up standard. The medical director owns clinical criteria, the information team maintains the registry, and clinic managers assign daily work. Some sites have idle capacity while others accumulate unassigned cases. Local scheduling options are exhausted. Which role needs explicit responsibility for resolving these exceptions?",
    "choices": [
      "The regional operations lead overseeing staff deployment",
      "The medical director who approved the follow-up criteria",
      "The registry manager who can identify unassigned cases",
      "The clinic supervisor who first documents each exception"
    ],
    "correct": 0,
    "why": [
      "The missing decision is how to move staff across locations. Accountability belongs with someone authorized to make that decision.",
      "The medical director could settle uncertainty about who qualifies. These cases already qualify and lack an available assignment.",
      "The registry manager can detect and communicate the backlog. Visibility into the problem does not confer authority to reallocate people.",
      "The local supervisor should flag unmet needs and use local capacity. Cross-clinic staffing decisions exceed that supervisor’s stated authority."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "charter",
    "prompt": "A behavioral health collaborative has two years of grant funding. Its charter requires both evidence of faster intake during year one and a local operating commitment beyond year two. All four proposals have similar projected effects and costs. Which implementation plan satisfies the charter?",
    "choices": [
      "Measure at six months and file a grant extension in year two",
      "Measure at nine months and secure vendor services through year two",
      "Measure at fifteen months and transfer operations to county staff",
      "Measure at ten months and secure an ongoing local clinic budget"
    ],
    "correct": 3,
    "why": [
      "The early measurement meets the timing condition. A request for additional grant funding leaves long-term local support unresolved.",
      "Nine months allows a first-year assessment, but a vendor contract ending with the grant gives no continuing local commitment.",
      "County ownership can support continuity. Waiting fifteen months for the assessment misses the required first-year evidence.",
      "The team measures within the first year. An ongoing clinic budget gives local operations a source of support after the grant expires."
    ]
  },
  {
    "domain": 0,
    "form": 1,
    "topic": "voice",
    "prompt": "A patient council and a specialty service agree that new patients should understand the purpose of the next visit. Their current scorecard counts how often instructions were printed. Trustees want one replacement indicator that reflects the agreed objective and can guide improvement. Which should they choose?",
    "choices": [
      "Percentage of first visits with instructions in the preferred language",
      "Percentage of new patients correctly explaining why they need to return",
      "Percentage of patients saying the next visit’s purpose was clear",
      "Percentage of scheduled returns completed within the recommended interval"
    ],
    "correct": 1,
    "why": [
      "Language matching supports understandable communication. Printed material in the preferred language still leaves the patient’s actual interpretation unknown.",
      "Compare the patient’s own explanation with the agreed plan using common criteria. This directly samples understanding and reveals specific misunderstandings.",
      "Perceived clarity matters for patient experience. Feeling confident about an explanation can coexist with misunderstanding the reason for returning.",
      "Attendance would suit a goal of completed follow-up. Transportation and scheduling can prevent a return even when the patient understands its purpose."
    ]
  }
];
