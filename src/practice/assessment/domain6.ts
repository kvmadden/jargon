import type { Item } from './session';

export const domain6: (Item & {form:number})[] = [
  {
    "domain": 6,
    "form": 0,
    "topic": "timeliness",
    "prompt": "A health system is choosing an accreditor for a newly acquired home health agency. The board wants accreditation that can support Medicare deemed status for that agency. Both candidates already survey hospitals in the system. Which evidence should determine whether a candidate meets this objective?",
    "choices": [
      "A current hospital accreditation decision covering the agency’s corporate parent",
      "Current CMS approval for the candidate’s home health accreditation program",
      "A crosswalk from the candidate’s home health standards to federal requirements",
      "A state listing of organizations authorized to survey home health agencies"
    ],
    "correct": 1,
    "why": [
      "A parent hospital’s decision covers a different provider type. Corporate ownership alone cannot establish the agency’s eligibility.",
      "Deeming depends on the approved program for the relevant provider type. The agency still needs to meet that program’s requirements.",
      "A standards crosswalk helps assess content alignment but does not establish that CMS approved the program for deeming.",
      "State recognition can matter for local requirements. The board’s objective specifically depends on federal recognition of the program."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "tracer",
    "prompt": "At a mock survey, two departments each show 100% compliance with a transfer standard. The sending unit counts records marked sent. The receiving unit counts acknowledgments among records in its inbox. Staff describe occasional arrivals without records. Which test would best expose a gap between departments?",
    "choices": [
      "Observe a transfer from each unit and interview both charge nurses",
      "Review a larger sample of acknowledgments from the receiving inbox",
      "Reconcile the monthly totals of sent records and acknowledged records",
      "Match an arrival roster to individual send and acknowledgment records"
    ],
    "correct": 3,
    "why": [
      "Observation can reveal workarounds, but two transfers are unlikely to capture intermittent losses across the interface.",
      "Records that never reached the inbox cannot appear in a sample drawn from it, however large.",
      "Equal totals could conceal a missing record offset by a duplicate or an acknowledgment from another month.",
      "Starting from arrivals includes patients whose records disappeared. Matching individual records locates the point where each transfer failed."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "timeliness",
    "prompt": "A rehabilitation facility must notify a purchaser within two business days of discovering a service interruption and a regulator within 72 elapsed hours of onset. Staff usually discover interruptions during a later shift. Which tracking design best supports compliance with both rules?",
    "choices": [
      "Use the contract clock at discovery and the regulatory clock at onset",
      "Use discovery for both alerts, with two business days for one and 72 hours for the other",
      "Set both alerts for the earlier of two business days or 72 hours after discovery",
      "Compute both deadlines from the onset timestamp and log elapsed hours for each"
    ],
    "correct": 0,
    "why": [
      "The dates, time units and recipients differ. Separate calculations preserve each obligation even across weekends and delayed discovery.",
      "The purchaser timer is right. The regulator’s clock may already be several hours old by the time staff learn about the interruption.",
      "Even the earlier of two discovery-based reminders could come too late for an event discovered well after onset.",
      "The purchaser’s clock starts at discovery and follows business days. A deadline in elapsed hours after onset cannot represent that rule."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "tracer",
    "prompt": "An accreditation finding concerned consent verification during unscheduled overnight procedures. Staff completed training, and the next audit found 96% compliance across all procedures. Only two audited cases were unscheduled overnight procedures. What evidence should the committee request before closing the finding?",
    "choices": [
      "An overall procedure audit large enough to narrow the confidence interval",
      "A competency demonstration by every clinician who works overnight",
      "Repeated checks of eligible overnight cases across different teams",
      "A comparison of consent complaints before and after the training"
    ],
    "correct": 2,
    "why": [
      "Greater precision for the whole service could still conceal failures concentrated in the small group that triggered the finding.",
      "Demonstrations establish capability under observation. The concern involves actual performance during a particular type of procedure.",
      "Repeated checks target the affected workflow and test whether the correction holds across teams over time.",
      "Complaints can reveal serious problems, yet many verification failures may never generate a complaint."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "agreement",
    "prompt": "A new oversight rule assigns disclosure duties to whoever accepts an outside referral, including temporary coordinators. Some referrals arrive through an answering service. Leaders need to test whether staff understand who acts when a referral changes hands. Which assessment best meets that need?",
    "choices": [
      "Ask each department head to confirm its roster of trained staff",
      "Compare completion scores for a module on the new disclosure text",
      "Score handoff decisions in a referral scenario spanning all roles",
      "Audit a month of disclosure timestamps against the effective date"
    ],
    "correct": 2,
    "why": [
      "A roster establishes who received training but offers little evidence about how they assign responsibility during a handoff.",
      "A module about the text may test recall while leaving uncertainty about ownership at the point of transfer.",
      "A shared scenario exposes conflicting interpretations across employees, temporary staff and the answering service before a real referral is missed.",
      "Timestamps assess what happened in completed records. They cannot establish which roles understand the duty during a handoff."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "timeliness",
    "prompt": "A survey report cites missing annual checks on contracted equipment. The facility verified the cited units, added every contractor to its inventory and assigned a completion date. The surveyor asks how the facility will detect recurrence after implementation. Which addition best addresses the request?",
    "choices": [
      "Name the manager who reconciles due checks monthly and escalates gaps",
      "Require each contractor to certify that its current inventory is complete",
      "Document the dates on which all cited units passed inspection",
      "Add annual inspection responsibilities to the next contract renewal"
    ],
    "correct": 0,
    "why": [
      "An assigned reviewer, recurring comparison and response to missed checks create an ongoing way to detect failures.",
      "An inventory certification can improve coverage but cannot show whether each listed check was completed when due.",
      "Inspection dates document correction for the affected equipment. They offer no mechanism to detect a future lapse.",
      "Contract language clarifies responsibility, yet a missed inspection could still go undetected without verification."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "tracer",
    "prompt": "Two remote offices start encounters on paper during connectivity outages. Both scored 100% on the last intake audit, which sampled electronic charts. The director is worried that some visits never make it into the record. How should the next audit sample these encounters?",
    "choices": [
      "Sample each office’s full electronic census in proportion to its volume",
      "Use charts at both offices that staff flagged as entered after downtime",
      "Use all forms filed on the busiest outage day at the larger office",
      "Draw from independent arrival logs at both offices for downtime dates"
    ],
    "correct": 3,
    "why": [
      "A representative sample of the electronic census can still miss every encounter that failed to reach that census.",
      "Completed electronic records omit paper encounters that were never successfully entered, a critical risk in the fallback process.",
      "Filing itself may fail. This design would also miss the second office and any problems on quieter days.",
      "An independent visit log includes encounters that disappeared before electronic entry and allows comparison of both fallback workflows."
    ]
  },
  {
    "domain": 6,
    "form": 0,
    "topic": "timeliness",
    "prompt": "A network’s internal standard requires escalation of every unresolved complaint after seven calendar days. A purchaser requires escalation after five calendar days for its members. Both start at receipt. Leadership wants one dashboard that can distinguish internal failures from purchaser failures. Which design fits?",
    "choices": [
      "Apply the five-day requirement to every complaint and classify all delays together",
      "Score all complaints at seven days and purchaser cases again at five",
      "Score purchaser complaints at five days and all other complaints at seven",
      "Show the seven-day rate by purchaser alongside median days to escalation"
    ],
    "correct": 1,
    "why": [
      "A tighter operating target might prevent delays. It would also misclassify some cases as internal failures before seven days.",
      "Purchaser cases belong to both populations. Two independent tests identify which standard each case missed.",
      "This splits the populations and removes purchaser members from the internal measure even though the internal rule covers everyone.",
      "A median can stay low despite several late purchaser cases. It cannot replace the separate five-day test."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "timeliness",
    "prompt": "An accredited hospital seeks a referral designation that requires independent evaluation of its joint replacement program, including rehabilitation after discharge. The sponsor accepts several credentials if their scope matches. Which application should the quality director prioritize?",
    "choices": [
      "Renewal of hospital accreditation with a review of perioperative care",
      "Recognition for tracking surgical and rehabilitation outcomes in a registry",
      "Accreditation of the contracted outpatient rehabilitation provider",
      "Specialty certification covering surgery through outpatient recovery"
    ],
    "correct": 3,
    "why": [
      "Facility review addresses the hospital’s broader systems but leaves the full joint replacement program’s performance unexamined.",
      "Registry outcomes offer valuable data. Recognition for tracking results alone does not establish independent evaluation of the care pathway.",
      "The contractor’s credential covers one segment of the required pathway and leaves hospital surgery outside that review.",
      "A program review spanning both settings matches the sponsor’s scope. Confirm that the application explicitly includes the contracted rehabilitation work."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "industry-signed-record",
    "prompt": "A revised standard applies to service agreements executed on or after April 1, including renewals. Existing agreements keep the prior terms until renewal. A May audit flags several active contracts written on the former template. How should the auditor establish the true extent of noncompliance?",
    "choices": [
      "Examine the dates services were delivered under each active agreement",
      "Match execution and renewal dates to the required clauses in each agreement",
      "Count agreements uploaded after April 1 that used the former template",
      "Review the current template against the standard and count active exceptions"
    ],
    "correct": 1,
    "why": [
      "The effective date attaches to signing or renewal. Services delivered in May can fall under an older agreement.",
      "Dates establish which rule applies, and clause review distinguishes a missing requirement from use of an older form.",
      "Upload dates can lag signatures. An older template can also include the required language through an amendment.",
      "Current template compliance says little about the obligations that applied when individual active agreements were executed."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "tracer",
    "prompt": "During a survey, an observer reports that no interpreter was offered during an intake. The charge nurse believes the patient declined one earlier. The liaison finds a dated refusal in a different encounter. What should the liaison do next to address the observation accurately?",
    "choices": [
      "Submit the refusal as evidence of the patient’s established preference",
      "Request a second observation of the next intake with the same nurse",
      "Check the applicable rule and reconstruct the intake with the surveyor",
      "Document a confirmed lapse and submit an immediate retraining plan"
    ],
    "correct": 2,
    "why": [
      "An earlier preference may provide context. Its validity for this intake depends on the requirement and what happened today.",
      "A later observation can show current practice but cannot resolve the conflicting accounts of the original encounter.",
      "Clarify whether a prior refusal applies, check evidence from this encounter and distinguish established facts from recollection.",
      "A prompt response is useful, yet a retraining commitment assumes both a violation and its cause before either is established."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "signals",
    "prompt": "A network changes a mandatory screening question at all sites. Six weeks later, some responses still use retired wording. Every site manager signed the implementation notice. What is the most informative next step before requiring additional staff education?",
    "choices": [
      "Trace affected entries to their intake channels and deployed form versions",
      "Compare each manager’s acknowledgment date with the implementation deadline",
      "Repeat the staff knowledge test using examples of the two versions",
      "Calculate each site’s share of all responses using the retired wording"
    ],
    "correct": 0,
    "why": [
      "A kiosk, portal or paper form may still deliver the old question even when staff understand the new requirement.",
      "Acknowledgments help verify communication timing but cannot reveal which question patients actually received through each channel.",
      "Knowledge testing would detect confusion among staff while missing outdated forms presented directly to patients.",
      "Site shares may reflect different volumes. They provide little evidence about which version generated the affected entries."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "timeliness",
    "prompt": "A regulator issues a final requirement effective in six months. It covers mobile services operated under a facility’s license, including work performed by contractors. Procurement has a vendor roster, and operations has a vehicle list. What should the compliance lead produce first to define the work?",
    "choices": [
      "A contract amendment for each vendor providing mobile services",
      "A training calendar for staff assigned to facility-owned vehicles",
      "A readiness score for each department based on its vehicle inspections",
      "A reconciled list of covered services, operators and accountable owners"
    ],
    "correct": 3,
    "why": [
      "Vendor amendments address contracted operations but can miss mobile services provided directly by the facility’s own teams.",
      "Ownership of a vehicle does not establish which services operate under the license, especially where contractors provide care.",
      "Vehicle inspections may support one requirement, but a department score assumes the covered operations are already known.",
      "Combining operational and vendor information against the license identifies who falls within scope and who must implement changes."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "tracer",
    "prompt": "An imaging network receives a finding for missed reviews of amended radiology reports. A shared routing rule sent some amendments to an inactive inbox at seven centers. Only the cited center has corrected the rule. What evidence would best establish the extent of exposure across the network?",
    "choices": [
      "Confirmation from all directors that they use the shared routing rule",
      "A list of reported delays in care since the routing rule took effect",
      "All amended reports matched to documented reviews at each of the seven centers",
      "A test of amended report delivery after the local routing correction"
    ],
    "correct": 2,
    "why": [
      "Shared use establishes potential exposure. Some teams may have reviewed amendments through another channel despite the routing defect.",
      "Missed reviews may never produce a reported delay in care. Incident reports could underestimate the reach of the problem.",
      "Start with every amendment and check for evidence of review. This includes reports lost before reaching a working inbox.",
      "Testing the revised rule helps verify local correction but provides no evidence about the other six locations."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "agreement",
    "prompt": "A survey standard requires an independent second review before a high-risk referral is released. A sample shows two distinct reviewers on every file, but the application displays only the final approval date. What test would provide the strongest evidence of compliance?",
    "choices": [
      "Match reviewer roles and action times to each referral’s release record",
      "Verify that every reviewer completed the independence training before assignment",
      "Check that the second approval date matches the referral release date",
      "Ask supervisors to demonstrate the approval sequence using a test referral"
    ],
    "correct": 0,
    "why": [
      "Role assignments help establish independence. Action times show whether both reviews actually occurred before each referral left the organization.",
      "Training records document readiness but cannot establish independence or timing in the specific files under review.",
      "Two events on the same date can occur in either order. A later review could still appear compliant.",
      "A demonstration reveals the intended sequence in a test environment. Historical activity can show whether actual cases followed it."
    ]
  },
  {
    "domain": 6,
    "form": 1,
    "topic": "timeliness",
    "prompt": "A corrective plan requires three consecutive months with at least 95% compliance in each branch over the same period. East records 98%, 96% and 99%. West records 93%, 97% and 96%. Both branches combined exceed 95% in every month. What should the reviewer recommend at month three?",
    "choices": [
      "Close the plan using the combined trend and monitor West routinely",
      "Keep the plan open and reassess both branches after month four",
      "Restart the three-month monitoring period for both branches next month",
      "Close the plan using each branch’s average across the three months"
    ],
    "correct": 1,
    "why": [
      "The pooled trend hides West’s first month below target. The plan requires a separate demonstration for each branch.",
      "East has three qualifying months and West has two. Another qualifying month for both would meet the shared three-month requirement.",
      "Restarting next month discards the two qualifying months West already has and adds an unsupported reset for East.",
      "West averages more than 95%, but an average allows strong months to compensate for a month below the stated minimum."
    ]
  }
];
