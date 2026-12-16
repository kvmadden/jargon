import type { Item } from './session';

export const domain4: (Item & {form:number})[] = [
  {
    "domain": 4,
    "form": 0,
    "topic": "signals",
    "prompt": "A delayed transfer caused serious harm. The patient is now safe and the team has preserved the records. The electronic log shows a prompt acknowledgment, but staff describe a long gap before anyone took ownership. What should the review team do before choosing a corrective action?",
    "choices": [
      "Compare acknowledgment intervals with peer units using the same transfer software",
      "Audit staff adherence to the current acknowledgment policy on comparable transfers",
      "Map possible failures in the proposed replacement workflow with frontline staff",
      "Reconstruct what each participant saw and did alongside the system timestamps"
    ],
    "correct": 3,
    "why": [
      "Peer comparisons can describe typical performance. They assume the recorded interval represents actual acceptance, precisely what this event calls into question.",
      "An adherence audit may uncover recurring departures from policy. Even perfect adherence could coexist with the unexplained delay in ownership.",
      "Prospective analysis can improve a replacement process. The team still needs to understand how this event unfolded before selecting a redesign.",
      "Combining interviews and records tests what the acknowledgment meant during this event. The apparent contradiction may reveal a gap between documentation and action."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "mailing",
    "prompt": "Before two outpatient units share a specimen transport service, leaders request a failure mode and effects analysis. The team agrees on the intended route and handoffs. A vendor has supplied incident rates from other sites. What should the team do next?",
    "choices": [
      "Measure average transport times at each unit to establish a baseline for launch",
      "Identify how each local step could fail and what the consequences would be",
      "Rank the vendor’s past incidents by frequency and assign local prevention owners",
      "Simulate the vendor’s most serious incident and test the local recovery plan"
    ],
    "correct": 1,
    "why": [
      "Baseline times help evaluate service performance. They do not identify what can go wrong or how each failure might affect patients.",
      "The agreed process map provides the steps. Describing potential failures and effects at each step makes later local risk assessment possible.",
      "Vendor history can inform estimates, but ranking prior incidents first may omit risks created by the new local handoffs.",
      "A simulation can test a specific safeguard. Choosing one incident now narrows the review before the team understands the full process."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "fairness",
    "prompt": "A safety survey shows that 86% of supervisors and 42% of frontline staff feel comfortable questioning a decision. Most units show the same gap, and response rates are similar. Which follow-up would best reveal what makes speaking up difficult?",
    "choices": [
      "Have an independent facilitator explore recent interactions in private staff groups",
      "Observe the number of questions raised during routine multidisciplinary rounds",
      "Repeat the same survey after a leadership campaign encouraging staff to speak up",
      "Ask unit managers to lead open discussions of the survey at staff meetings"
    ],
    "correct": 0,
    "why": [
      "Private discussions away from the reporting hierarchy can surface concrete examples of how leaders respond and what staff believe happens afterward.",
      "Observation measures what gets voiced. It misses concerns that staff decide to withhold and offers limited insight into their reasons.",
      "Repeating the survey measures perceptions over time. Starting with a campaign assumes a communication problem before exploring the reasons for silence.",
      "Manager-led discussion can demonstrate engagement, but the same hierarchy under examination may keep staff from describing difficult encounters."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "alerts",
    "prompt": "A hospital pilot removes low-value electronic warnings. Interruptions fall and the proportion of remaining warnings that prompt action rises. The committee worries that a few important warnings may also have disappeared. Which evaluation most directly addresses that concern?",
    "choices": [
      "Ask clinicians to rate the relevance of the remaining messages by category",
      "Compare adverse events per thousand displayed alerts across the two periods",
      "Audit a random sample of silenced alerts for cases that warranted action",
      "Count documented adverse events following each thousand silenced alerts"
    ],
    "correct": 2,
    "why": [
      "Clinicians can judge messages they saw, but may have no way to identify an important warning that never appeared.",
      "The denominator changed by design. Events per displayed warning cannot establish whether specific suppressed situations warranted attention.",
      "Reviewing suppressed cases can uncover situations that warranted intervention but no longer generated a visible warning. The displayed set cannot reveal those omissions.",
      "Counting recorded harm can miss situations that required a warning but caused no documented harm. This cannot tell the committee which alerts should have fired."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "depth-risk",
    "prompt": "Transport staff sometimes connect a portable monitor to the wrong docking station because two bays accept the same fitting. Both devices are needed in the room. Which proposal introduces a forcing function to prevent this mismatch?",
    "choices": [
      "Display the paired equipment names before staff confirm the connection",
      "Sound a distinct alarm immediately after an incompatible pairing occurs",
      "Use keyed fittings that mate only with the intended station",
      "Require a second employee to verify the pairing before transport"
    ],
    "correct": 2,
    "why": [
      "A display supports recognition, but a person can confirm the wrong pair if distracted or expecting to see a match.",
      "An alarm can shorten the time to discovery. The incompatible connection has already occurred by the time it sounds.",
      "Keyed fittings make an incompatible physical connection impossible. Correct pairing no longer depends on someone noticing and responding to a cue.",
      "A second review offers another chance to catch a mismatch. Both employees still have the physical ability to connect the wrong devices."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "fairness",
    "prompt": "A clinic requires a second review of high-risk referrals. A reviewer skipped it after three unanswered requests for coverage during a staffing shortage. The patient experienced a delay. Before classifying the reviewer’s conduct, which evidence most directly helps distinguish an at-risk choice from reckless behavior?",
    "choices": [
      "Whether the reviewer signed the annual acknowledgment of the second-review policy",
      "How often comparable delays have caused serious harm across the clinic network",
      "How often supervisors had found missing reviews in previous monthly audits",
      "What risk the reviewer appreciated and what feasible alternatives were available"
    ],
    "correct": 3,
    "why": [
      "A signature supports awareness of the rule. Knowing a rule exists differs from appreciating the danger of departing from it in context.",
      "Network outcomes help quantify the objective hazard. They cannot establish what the reviewer understood or could reasonably do at the time.",
      "Past audits can suggest a recurring system problem. They provide limited evidence about this reviewer’s assessment of risk during the shortage.",
      "The key distinction is conscious disregard of a substantial, unjustifiable risk. Understanding perceived danger and realistic choices helps assess that distinction."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "timeliness",
    "prompt": "A hospital redesigned its patient identification screen after a wrong-record incident. The change is active on every unit and nearly everyone completed training. The safety committee wants evidence of fewer identification errors during real use. Which measure would be most useful?",
    "choices": [
      "Proportion of sessions in which the redesigned screen loads successfully",
      "Verified wrong-record submissions per thousand submissions during routine care",
      "Percentage of employees identifying a mismatch in a scheduled exercise",
      "Number of wrong-record reports filed each month before and after the launch"
    ],
    "correct": 1,
    "why": [
      "Successful loading establishes that staff can see the redesign. A fully functioning screen can still allow an incorrect submission.",
      "Verified errors with an exposure denominator assess the target failure during actual work. Comparable surveillance before and after would strengthen the assessment.",
      "A scheduled exercise tests recognition under observation. Distractions and workload during routine care may change how reliably staff notice mismatches.",
      "Reports provide learning opportunities, but changes in reporting behavior or submission volume can move the count independently of actual risk."
    ]
  },
  {
    "domain": 4,
    "form": 0,
    "topic": "fairness",
    "prompt": "During a system outage, a transport dispatcher notices two units assigning the same crews to different patients. The incident commander must choose how to reconcile assignments. Which response best demonstrates deference to expertise while preserving incident command?",
    "choices": [
      "Have the dispatcher lead reconciliation and report unresolved conflicts to command",
      "Have the incident commander approve each assignment after consulting the dispatcher",
      "Have the senior administrator reconcile assignments using updates from each unit",
      "Have unit directors negotiate a common list and send it to the dispatcher"
    ],
    "correct": 0,
    "why": [
      "The dispatcher has direct operational knowledge. Giving that person authority over reconciliation while keeping escalation clear uses expertise within the command structure.",
      "Consultation brings operational knowledge into the discussion, but retaining every decision at command limits the dispatcher’s ability to resolve conflicts directly.",
      "Central oversight can coordinate resources, but assigning reconciliation by seniority places the work farther from the person with the clearest operational view.",
      "Unit directors know their own needs. They may lack the dispatcher’s shared view of conflicting commitments across both units."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "agreement",
    "prompt": "Two trained reviewers independently examine the same random set of hospital stays for safety events. They agree on 96% of records. Almost all agreements are on stays with no event, and they disagree on most suspected events. What should the safety lead investigate before comparing units?",
    "choices": [
      "Require agreement from both reviewers before including a stay in the event count",
      "Review disputed positive cases together and retest clarified criteria on fresh records",
      "Use the average of both reviewers’ event counts to estimate each unit’s rate",
      "Expand the random sample until the overall agreement estimate becomes more precise"
    ],
    "correct": 1,
    "why": [
      "Requiring consensus at entry reduces the recorded count by excluding disputed events, including real events recognized by just one reviewer.",
      "Frequent negative records dominate overall agreement. Resolving differences in event recognition and testing new cases addresses the weak point directly.",
      "Averaging can smooth differences in counts. Reviewers may still identify different stays, leaving the event definition inconsistently applied across units.",
      "A larger sample can narrow uncertainty around overall agreement while leaving inconsistent recognition of actual events unchanged."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "mailing",
    "prompt": "An ambulatory center introduces an independent double check of procedure bookings against the original referral. During observation, the first scheduler reads the selected procedure aloud and the second agrees while looking at the referral. Which modification best preserves independence?",
    "choices": [
      "Have the second scheduler read the first selection back before confirming the referral",
      "Rotate the second scheduler across teams to reduce familiarity with the first scheduler",
      "Have each scheduler record a selection from the referral before comparing entries",
      "Ask both schedulers to review the referral together and sign separate attestations"
    ],
    "correct": 2,
    "why": [
      "Reading back checks that the message was heard accurately, but the first selection can still shape how the second person interprets the referral.",
      "Rotating staff may reduce social pressure. It leaves the second reviewer exposed to the first answer before making a judgment.",
      "Recording judgments before seeing the other selection limits the influence of the first answer. Comparison can then reveal genuine discrepancies.",
      "Separate signatures document participation. Discussing the source together before choosing can still produce a shared error through suggestion."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "depth-screening",
    "prompt": "A hospital wants to find cases of harm that staff may have missed in voluntary reports. Its electronic record reliably captures unexpected returns to the operating room, some unrelated to care problems. How should the team use that field for case finding?",
    "choices": [
      "Flag unexpected returns and review records for evidence of care-related harm",
      "Review unexpected returns matched to reports to confirm each report’s event category",
      "Count each unexpected return as harm and stratify the results by procedure type",
      "Compare unexpected return rates across services to estimate the frequency of unreported harm"
    ],
    "correct": 0,
    "why": [
      "A trigger identifies records worth reviewing. Clinical review distinguishes harm related to care from returns explained by the underlying condition.",
      "Matching only to reports checks the classification of known events. The team would exclude the unreported cases it hopes to discover.",
      "Stratification helps compare similar procedures but cannot establish that a particular return reflects harm caused by care.",
      "Rates can reveal variation worth exploring. They mix returns with different causes and cannot identify which events went unreported."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "signals",
    "prompt": "A community clinic’s incident review finds that referrals left unfinished after interruptions are often mistaken for completed work. Observation shows that staff must switch tasks repeatedly to answer urgent calls. Which redesign most directly supports reliable recovery after an interruption?",
    "choices": [
      "Move routine calls to a dedicated line during the busiest referral periods",
      "Provide a daily summary of interrupted referrals to the clinic supervisor",
      "Require confirmation that all referrals are complete before the end of each shift",
      "Preserve the last completed step and show unfinished referrals when staff return"
    ],
    "correct": 3,
    "why": [
      "Routing routine calls elsewhere may reduce interruptions. Urgent calls still interrupt the work, leaving the same uncertainty on return.",
      "A supervisor summary supports retrospective oversight. It does little to help the interrupted worker identify the next unfinished step immediately.",
      "A shift check can catch some omissions later. It depends on staff recognizing incomplete work they already believe is finished.",
      "Saving progress and displaying unfinished work gives staff a reliable cue about where to resume when an urgent call ends."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "speed",
    "prompt": "A hospital pilots a handoff checklist to reduce omitted tasks. Compliance rises and omissions decline. Staff report that outgoing nurses now stay late to finish documentation, but the payroll system rounds time to the nearest half hour. Which balancing measure is most sensitive to the concern?",
    "choices": [
      "Minutes from scheduled shift end to final documentation for outgoing staff",
      "Percentage of required handoff fields completed by the incoming shift",
      "Minutes from the start to the end of each observed verbal handoff",
      "Paid overtime hours per hundred completed handoffs on the pilot units"
    ],
    "correct": 0,
    "why": [
      "Actual completion times relative to shift end reveal short delays that payroll rounding can conceal. Compare similar shifts before and during the pilot.",
      "Field completion measures documentation reliability. It could improve precisely because outgoing staff are staying beyond their scheduled hours.",
      "Verbal handoff duration measures one part of the process. Staff could finish speaking on time and still stay late to document.",
      "Overtime captures a financial consequence, but rounding can hide repeated short delays that matter to staff and accumulate over time."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "fairness",
    "prompt": "After a close call, a supervisor thanks the employee who raised the concern. In interviews, several other employees say they noticed the same problem earlier but assumed someone more senior would stop the process. What should the team practice together?",
    "choices": [
      "Rehearse how the senior clinician assigns technical tasks before the procedure begins",
      "Rehearse graded challenges and an agreed stop point when concerns remain unresolved",
      "Rehearse a confidential report to the safety office following a close call",
      "Rehearse a structured summary of the event for the next shift’s safety huddle"
    ],
    "correct": 1,
    "why": [
      "Clarifying technical roles improves coordination, but staff may still view the authority to interrupt unsafe work as belonging to someone else.",
      "A shared escalation sequence gives every team member a way to challenge continued work and a clear expectation for stopping when concerns persist.",
      "Confidential reporting supports later learning. Staff also need a practiced way to interrupt an unfolding event before someone is harmed.",
      "A structured summary helps the next shift learn. The immediate gap arose when people recognized the danger but deferred action."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "depth-risk",
    "prompt": "A network receives one report of an equipment defect that could cause severe harm. A backup caught the failure at the reporting site. The same model is used elsewhere, but backup arrangements vary. Immediate containment at the reporting site is complete. Which action should the network prioritize?",
    "choices": [
      "Distribute the reporting site’s backup checklist and collect confirmation from local managers",
      "Estimate failure frequency using the reporting site’s experience before extending the review",
      "Rank sites by their volume of equipment reports to select the first audit locations",
      "Identify exposed sites and verify whether their safeguards can catch the same failure"
    ],
    "correct": 3,
    "why": [
      "Sharing the checklist spreads a potentially useful practice. Acknowledgment does not establish that local equipment or staffing can support that practice.",
      "Frequency estimates can help later prioritization. Waiting for a stable estimate leaves the network uncertain about sites without a working backup.",
      "Report volumes reflect equipment use and reporting habits as well as risk. A site with few reports could lack an effective safeguard.",
      "The same defect may have different consequences where safeguards differ. Mapping exposure and verifying protection reveals where additional action is most urgent."
    ]
  },
  {
    "domain": 4,
    "form": 1,
    "topic": "tracer",
    "prompt": "A surgical unit reports near-perfect completion of its team pause. In interviews, some staff recall the form being filled in afterward while key participants were absent. What evidence would best test whether the pause works as designed across shifts?",
    "choices": [
      "Compare electronic signature times with scheduled start times across all surgical services",
      "Ask each shift leader to attest weekly that required participants were present",
      "Sample procedures across shifts and observe timing, participation and resolution of concerns",
      "Review completed forms for missing signatures and discrepancies in documented procedure details"
    ],
    "correct": 2,
    "why": [
      "Timestamps can suggest unusual documentation patterns. Neither the time of signing nor the scheduled start establishes when the team actually paused.",
      "Leader attestations can reinforce expectations, but leaders may not witness every procedure and may rely on the same questionable documentation.",
      "Observation can establish who actually participated, when the discussion occurred and whether the team addressed discrepancies. Sampling multiple shifts helps reveal local variation.",
      "Form review can detect missing entries. A fully completed record can still describe a discussion that never occurred as intended."
    ]
  }
];
