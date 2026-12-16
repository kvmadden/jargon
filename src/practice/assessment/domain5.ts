import type { Item } from './session';

export const domain5: (Item & {form:number})[] = [
  {
    "domain": 5,
    "form": 0,
    "topic": "agreement",
    "prompt": "A rehabilitation center reviews 120 eligible discharges. Its measure excludes 10 transfers. Among the remaining patients, 88 completed goal reviews. Eight had a documented refusal, including two who later completed a review. Refusal is a denominator exception only when the goal review was missed. Which result should the center submit?",
    "choices": [
      "86 of 102 discharges",
      "88 of 102 discharges",
      "88 of 104 discharges",
      "88 of 110 discharges"
    ],
    "correct": 2,
    "why": [
      "Removing all eight refusals from both counts discards two patients whose completed reviews qualify for credit.",
      "This gives credit for both completed reviews but removes those same patients from the population that could earn credit.",
      "Ten transfers and six unresolved refusals leave 104 discharges. The two patients who changed their minds stay in both counts.",
      "The transfer adjustment is correct. Six patients also qualify for the exception because their documented refusals stood."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "mix",
    "prompt": "A surgeon’s rate of unplanned returns to the operating room doubled after she joined a regional referral service. Peer rates held steady. Her new cases include complex revisions, which the existing risk model groups with primary operations. Which analysis would best inform a decision about focused review of her performance?",
    "choices": [
      "Compare her adjusted rate with the referral service average",
      "Compare peer rates separately for primary and revision cases",
      "Track her adjusted rate for two additional reporting cycles",
      "Compare all her revisions with her own earlier primary cases"
    ],
    "correct": 1,
    "why": [
      "Changing the benchmark leaves the known gap in risk adjustment intact if surgeons see different proportions of revisions.",
      "Separate comparisons test whether differences persist among similar operations. Check the number of cases in each group before drawing conclusions.",
      "More observations can improve precision while preserving the distortion from combining operations with different risks.",
      "Holding the surgeon constant still changes both the procedure type and the time period together."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "voice",
    "prompt": "A birth center moved its discharge survey from anonymous mail to telephone interviews. Ratings for staff courtesy rose sharply. Both methods were used for randomly assigned patients during one transition month. Which analysis would best test a competing explanation for the increase?",
    "choices": [
      "Compare ratings for returning patients before and after the switch",
      "Reweight each quarter to the same age and language distribution",
      "Check whether written complaints about courtesy fell in parallel",
      "Compare ratings by assigned survey method during the overlap"
    ],
    "correct": 3,
    "why": [
      "Returning patients still experienced two time periods and two ways of answering, leaving the effects intertwined.",
      "Adjusting for patient characteristics helps balance groups but cannot separate a simultaneous change in how questions were asked.",
      "Complaints offer another perspective, yet their volume depends on who chooses to report a problem.",
      "Random assignment during the same month helps isolate the survey method. Compare response rates as well because participation may differ."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "bi-share",
    "prompt": "A regional consortium may receive service trends but cannot receive identifiable practitioner findings. One member hospital has a single pediatric anesthesiologist. A proposed table removes names and lists complications by hospital and specialty. Which revision preserves the most useful comparison within the agreement?",
    "choices": [
      "Pool sparse specialties across hospitals and test for inference from totals",
      "Replace hospital names with stable codes and retain all specialty rows",
      "Suppress the complication counts for small groups but publish their exact rates",
      "Show specialty results by quarter with practitioner names removed from the file"
    ],
    "correct": 0,
    "why": [
      "Pooling can preserve regional specialty trends. Checking totals prevents readers from reconstructing a hidden result by subtraction.",
      "Stable codes still allow a distinctive service pattern to identify the hospital and its sole specialist.",
      "Exact rates can reveal performance directly and may allow recovery of counts when the service volume is known.",
      "Dividing a small service into shorter periods can make individual performance easier to infer despite removing names."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "stars",
    "prompt": "A hospital earns a quality bonus at 85 composite points, provided its safety score reaches 80. Its current scores are 90 for experience and 78 for safety, weighted 60% and 40% respectively. Which projected gain would qualify for the bonus at the lowest listed cost?",
    "choices": [
      "Three experience points for $8,000",
      "Two safety points for $12,000",
      "Two safety points and one experience point for $16,000",
      "Four safety points for $18,000"
    ],
    "correct": 1,
    "why": [
      "The composite rises to 87, yet the safety score remains two points below the qualifying floor.",
      "Safety reaches 80 and the composite reaches 86. This is the least expensive option satisfying both requirements.",
      "The additional experience point increases the composite to 86.6 but adds cost after both requirements are already met.",
      "A safety score of 82 provides a cushion. The question asks for the lowest cost under the stated projections."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "timeliness",
    "prompt": "A home care agency’s reporting matrix requires notice to its accreditor within 24 hours of learning of a transfer if a missed visit caused it. Its funder requires notice within eight hours of learning of any transfer. At noon, staff discover both events. Their connection remains unclear. What should the reviewer arrange?",
    "choices": [
      "File both required reports by 8 p.m. as confirmed missed-visit incidents",
      "Start both reporting periods when the medical director determines causation",
      "Notify the funder by 8 p.m. and revisit accreditation reporting tomorrow afternoon",
      "Notify the funder by 8 p.m. and the accreditor by noon tomorrow if linked"
    ],
    "correct": 3,
    "why": [
      "The funder threshold is met. Classifying both incidents as confirmed would assert a causal link that staff have yet to establish.",
      "Learning of the transfer starts the funder clock. A later clinical opinion cannot reset that deadline.",
      "The funder timing works, but tomorrow afternoon falls outside the first 24 hours after discovery.",
      "Report the transfer on time and pursue immediate review so any qualifying accreditor notice can meet the separate deadline."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "signals",
    "prompt": "A national collaborative reports fewer missed follow-ups after inpatient teams booked appointments before discharge. A rural hospital already books 96% of visits, yet attendance is poor. The collaborative tracked bookings and attendance separately. What would best guide adaptation of the practice?",
    "choices": [
      "Trace missed visits and compare barriers with the collaborative’s findings",
      "Benchmark booking performance against hospitals with a similar number of beds",
      "Pilot the collaborative’s booking script on the ward with the lowest attendance",
      "Compare attendance among patients booked by nurses versus scheduling staff"
    ],
    "correct": 0,
    "why": [
      "Tracing the failed visits identifies where patients drop out and whether the external practice addresses that step.",
      "A comparable booking rate can confirm performance at the first step while leaving the attendance gap unexplained.",
      "A script could help if communication is the barrier. The hospital has yet to establish where the process breaks down.",
      "Staff comparisons explore one possible cause and may reflect which patients each group schedules."
    ]
  },
  {
    "domain": 5,
    "form": 0,
    "topic": "agreement",
    "prompt": "Two abstractors agree on 98% of 400 charts. Only 12 charts were flagged by either reviewer for an undocumented exception to a care pathway. Eight of those 12 received different ratings. What should the quality lead do before using the flags in physician profiles?",
    "choices": [
      "Accept the overall result and repeat the usual 400-chart sample next quarter",
      "Count an exception only when both abstractors independently flag the chart",
      "Adjudicate disputed charts and retest the rule on fresh borderline cases",
      "Use the senior abstractor’s flags as the reference for this reporting cycle"
    ],
    "correct": 2,
    "why": [
      "Agreement on many routine charts masks disagreement on most cases that could affect a physician’s profile.",
      "Requiring two flags produces a consistent list but can discard genuine findings without resolving the interpretation problem.",
      "Review the eight disagreements against the standard, clarify the decision rule, then test whether reviewers can apply it independently.",
      "Experience can help resolve ambiguity, yet seniority alone does not establish that either interpretation matches the standard."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "industry-signed-record",
    "prompt": "A stroke service requires a signed assessment in the chart before transfer. In a quality audit, the printed summary shows an assessment time of 9 a.m., a transfer at 10 a.m. and an amendment at noon. What would establish compliance most directly?",
    "choices": [
      "Compare the stated assessment time with the sending nurse’s transfer note",
      "Ask the receiving nurse whether an assessment accompanied the patient",
      "Determine whether the noon amendment changed any of the clinical findings",
      "Check the original signature timestamp and the chart’s version history"
    ],
    "correct": 3,
    "why": [
      "Agreement on the assessment time helps establish when care occurred. The standard also requires a signature before transfer.",
      "The nurse may recall receiving an assessment without knowing which version was signed or when.",
      "A minor amendment might explain the late timestamp but cannot establish when the original assessment was signed.",
      "Version history can show whether a signed assessment existed by 10 a.m. even when a later edit appears on the summary."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "agreement",
    "prompt": "A critical care committee must evaluate a specialist’s handling of three unusual cases. Its charter requires current experience with the procedure and independence from the cases under review. The only local expert supervised two cases. Which approach best preserves a comparable review across all three?",
    "choices": [
      "Have an uninvolved specialist who performs the procedure assess all three",
      "Use an outside observer while the local expert rates the entire series",
      "Assign the supervised cases to the chair and the third to the local expert",
      "Refer only outliers to a second center after checking registry benchmarks"
    ],
    "correct": 0,
    "why": [
      "One qualified external reviewer with no involvement can apply the same clinical criteria across the entire series.",
      "A second observer can check consistency, but the local expert would still judge two cases they supervised.",
      "The chair may be independent, yet the scenario establishes that only one local clinician has the required experience.",
      "Registry outcomes can help identify unusual patterns. The charter calls for qualified review of how each case was handled."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "voice",
    "prompt": "A clinic’s patient council says, “I tell my story three times because nobody seems to know why I’m here.” All referrals now include a summary. Which measure best tests whether the change improved the experience the council described?",
    "choices": [
      "Percentage of summaries opened before the first specialist visit",
      "Average number of history entries recorded per completed referral",
      "Percentage of patients reporting unnecessary retelling at intake",
      "Percentage of patients rating overall coordination as excellent"
    ],
    "correct": 2,
    "why": [
      "Opening a summary measures staff behavior. A clinician could open it and still ask patients to repeat everything.",
      "Multiple entries may reflect documentation practices even when patients explain their concerns just once.",
      "Patients can report whether they had to repeat information unnecessarily, the precise burden the council wants reduced.",
      "A global coordination rating includes scheduling and follow-up, which could obscure a change in repeated storytelling."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "stars",
    "prompt": "A network earns $40 per attributed member when at least 75% complete follow-up. Of 2,000 members, 1,460 have completed it. A vendor offers outreach for $18,000 and predicts 65 more completions by year-end. Its comparison group suggests 45 of those would occur anyway. Assume no other changes. How should finance model the offer?",
    "choices": [
      "Count $80,000 of added revenue because 65 completions clear the target",
      "Count no added revenue because both projections earn the same payment",
      "Count $800 of added revenue for the 20 incremental completions",
      "Count no added revenue because 20 extra completions fall short of 40"
    ],
    "correct": 1,
    "why": [
      "The outreach projection earns a bonus, but treating the full bonus as incremental requires a comparison with usual care.",
      "Usual care reaches 1,505 and outreach reaches 1,525. Both exceed 1,500, so the $18,000 fee buys no additional bonus.",
      "The contract pays for every attributed member once the threshold is met. It does not pay separately per added completion.",
      "The 20 additional completions sit on top of the 1,505 expected under usual care. The network earns the bonus either way."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "timeliness",
    "prompt": "A residential program logged six complaints about interrupted transportation over a rolling 30 days. Its oversight agreement requires a report after four distinct affected trips, even if no injury occurs. The first three complaints concern one trip and the remaining three concern separate trips. What should the reviewer conclude?",
    "choices": [
      "The threshold was crossed when the fourth complaint arrived",
      "Reporting depends on finding a common cause across the trips",
      "The four trips qualify, with related complaints linked to each trip",
      "Only the three trips with single complaints count until deduplication"
    ],
    "correct": 2,
    "why": [
      "The first four complaints cover just two trips. The rule counts distinct service interruptions.",
      "A shared cause may guide improvement work. It plays no role in the stated reporting threshold.",
      "One trip drew three complaints and three more drew one each. Linking the complaints preserves detail while counting four events.",
      "The trip drawing multiple complaints counts once. Resolving duplicate reports does not change the number of known trips."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "bi-share",
    "prompt": "A hospital’s learning policy permits managers to receive approved system findings. Individual peer evaluations and committee deliberations stay with the review panel. A manager needs to redesign weekend coverage after a review. Which material best serves that work within policy?",
    "choices": [
      "A redacted transcript of the panel’s debate about weekend assignments",
      "A coded list of clinician ratings organized by weekend shift",
      "A case chronology with panel comments attributed to job roles",
      "A system summary cleared for release with proposed staffing changes"
    ],
    "correct": 3,
    "why": [
      "Removing names leaves the deliberations intact, and the policy reserves that discussion for panel members.",
      "Coded ratings still communicate individual evaluations and give the manager little detail about the staffing process.",
      "Job titles can reveal identities, and the comments may disclose discussion reserved for the panel.",
      "An approved summary identifies the process failure and possible remedies while keeping individual judgments inside the review panel."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "signals",
    "prompt": "A hospital adopted a pathway allowing departure from its standard sequence when the team documents a qualifying reason. The dashboard counts every departure as a failure. Leaders want to know whether the pathway itself needs revision. Which analysis should come first?",
    "choices": [
      "Compare average length of stay for patients on and off the sequence",
      "Separate permitted exceptions and look for patterns among other departures",
      "Rank teams by their total departures per hundred eligible admissions",
      "Exclude all documented departures and recalculate adherence among remaining cases"
    ],
    "correct": 1,
    "why": [
      "Differences in illness severity may drive both departures and longer stays. This comparison cannot identify whether exceptions were appropriate.",
      "Separating permitted departures from unexplained variation reveals whether recurring situations fall outside the pathway’s current design.",
      "Volume adjustment improves comparability but leaves legitimate exceptions mixed with potential failures to follow the pathway.",
      "A recorded reason might fall outside the permitted criteria. Removing all documented departures hides a possible design problem."
    ]
  },
  {
    "domain": 5,
    "form": 1,
    "topic": "stars",
    "prompt": "A payer rewards improvement in the percentage of visits with complete care plans. It changed the scoring definition in July. The hospital launched coaching in August and its published score rose in September. Archived records contain all fields required under either definition. How should the team estimate the coaching effect?",
    "choices": [
      "Rescore earlier visits under the July definition and compare trends around August",
      "Compare the last published June rate with the first published September rate",
      "Compare September scores across units ranked by their coaching attendance",
      "Subtract the published July rate from the September rate for each unit"
    ],
    "correct": 0,
    "why": [
      "A consistent scoring rule restores a longer baseline and reveals whether improvement began before coaching. Other concurrent changes still merit review.",
      "The comparison spans both the definition change and coaching, so either could explain the apparent improvement.",
      "Units with high attendance could already have stronger results. A single ranking loses the starting point for each unit.",
      "Both months use the same definition, but a single baseline month gives little information about the prior trend."
    ]
  }
];
