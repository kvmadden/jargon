import type { Item } from './session';

export const domain2: (Item & {form:number})[] = [
  {
    "domain": 2,
    "form": 0,
    "topic": "mix",
    "prompt": "A county wants to estimate how many adults have trouble obtaining preventive care. The hospital’s intake survey covers most residents who seek care, but an adjoining county uses the same hospital. Which additional source would best support an estimate for the county’s adult population?",
    "choices": [
      "A larger intake sample restricted to addresses within county boundaries",
      "A survey of residents attending community events in each postal district",
      "A probability sample of resident households with follow-up of nonrespondents",
      "A merged file of county residents seen across all local practices"
    ],
    "correct": 2,
    "why": [
      "Restricting addresses fixes the geographic mismatch but still excludes residents whose difficulty obtaining care keeps them away.",
      "Geographic spread improves representation across neighborhoods, but people able to attend community events may face different barriers from other residents.",
      "Sampling residents includes adults who never present for care. Following up with nonrespondents helps assess who the estimate may still miss.",
      "Combining practices captures more care users. Even complete local encounter data leave out residents who could not obtain a visit."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "exam-real-world-evidence",
    "prompt": "A health plan enrolled its 100 highest hospital users in navigation. Inpatient days fell by a third the following year. A nearby plan offers comparable coverage but no navigation. Which comparison most directly addresses the risk that unusually high use would have fallen anyway?",
    "choices": [
      "Compare changes against all members of the nearby plan over both years",
      "Compare changes among members selected by the same high-use rule in both plans",
      "Compare follow-up use with nearby members matched on age and chronic conditions",
      "Compare the participants’ follow-up year with their own peak utilization year"
    ],
    "correct": 1,
    "why": [
      "The nearby plan reflects shared time trends, but its general membership did not qualify through an unusually high year.",
      "Selecting both groups for extreme baseline use gives both the chance to regress toward their typical use. Other plan differences can still matter.",
      "Matching illness and age helps align clinical need but leaves one group selected for an unusually high year.",
      "The peak year triggered enrollment. A later decline from that extreme could occur even without the navigation service."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "reach",
    "prompt": "A preventive screening program loses participants between returning a sample and completing an indicated follow-up visit. The review team wants to isolate the contribution of referral scheduling after results are communicated. Which measure most directly addresses its question?",
    "choices": [
      "Timely bookings among people whose results indicate further evaluation",
      "Completed visits among people given a follow-up appointment",
      "Completed visits among people receiving a follow-up recommendation",
      "Timely bookings among people told they need a follow-up visit"
    ],
    "correct": 3,
    "why": [
      "The denominator includes people who have yet to hear about their result. Communication failures can depress this rate independently of scheduling.",
      "This measures how often scheduled patients attend. People who could never book an appointment disappear from the denominator.",
      "This includes the right starting group but combines scheduling problems with barriers that arise after an appointment is booked.",
      "Starting with people informed and stopping at booking isolates the scheduling step. Attendance and earlier communication are separate transitions."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "tracer",
    "prompt": "A hospital sends pending test details to primary care at discharge. Both offices can see the result and each assumes the other will contact the patient. Which change best addresses the gap when the receiving practice has yet to agree to follow up?",
    "choices": [
      "Keep a named sending clinician responsible until the practice accepts ownership",
      "Route unresolved results to a shared worklist reviewed by both offices",
      "Copy the patient and both offices when the final result posts",
      "Require the receiving practice to acknowledge opening every discharge summary"
    ],
    "correct": 0,
    "why": [
      "Explicit acceptance marks when responsibility changes. Until then, a named clinician remains accountable for following up.",
      "A common list supports tracking, yet both offices can review the same item while each expects the other to act.",
      "Wider distribution makes the result easier to see, but both offices already have access and disagree about who acts.",
      "An opening receipt confirms access to the document. The receiving practice may still believe the hospital owns the pending result."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "mix",
    "prompt": "A network wants to narrow the absolute gap in timely follow-up between two neighborhoods. Completion rises from 60% to 75% in East and from 80% to 90% in West. Which finding belongs in the board report about this objective?",
    "choices": [
      "The gap narrowed by 15 percentage points, matching East’s improvement",
      "The gap narrowed by 25 percentage points, reflecting proportional improvement",
      "The gap narrowed by 5 percentage points, with East still behind",
      "The gap narrowed by 10 percentage points, matching West’s improvement"
    ],
    "correct": 2,
    "why": [
      "East gained 15 points, but West improved too. Progress toward parity depends on the change in both neighborhoods.",
      "The five-point reduction equals 25 percent of the original gap. That relative reduction uses different units from the requested absolute change.",
      "West led by 20 points initially and 15 afterward. Subtract the two gaps to find a five-point reduction.",
      "West gained ten points. Subtracting that gain from East’s fifteen-point gain gives the change in the gap."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "voice",
    "prompt": "A coalition secured evening appointments after a needs assessment identified work schedules as a barrier. Attendance remains low. Shift workers rarely sit on the advisory board, and the transit agency is considering route changes. What should the coalition do before purchasing another block of evening visits?",
    "choices": [
      "Compare open appointment counts with bus frequency across the entire district",
      "Ask current evening patients to rank the most convenient appointment times",
      "Invite participating employers to select a standard start time after shifts",
      "Have nonattending workers and transit planners map feasible door-to-door journeys"
    ],
    "correct": 3,
    "why": [
      "District averages can show capacity, but available buses may run on different routes or at different times from open visits.",
      "Current patients can refine hours for people already attending. Their travel options may differ from those who still cannot attend.",
      "Employers understand shift schedules. They have less information about connections, return trips and the constraints facing workers without reliable transport.",
      "People missing visits can identify actual timing constraints. Transit planners can test whether proposed changes accommodate both arrival and the return journey."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "support",
    "prompt": "Two community programs help adults manage a chronic illness. Participants in both demonstrate the skills at the final class. The coalition wants to know whether participants can sustain their own routines once weekly coaching ends. Which follow-up measure best fits that goal?",
    "choices": [
      "Proportion whose home logs show consistent practice in weeks nine to twelve",
      "Proportion demonstrating each skill at a three-month refresher session",
      "Proportion requesting additional coaching within three months of the classes",
      "Proportion reaching a clinical target three months after the classes"
    ],
    "correct": 0,
    "why": [
      "Tracking agreed activities after coaching stops measures whether participants apply the skills in daily life over time.",
      "A repeat demonstration checks retained ability under observation. Someone may perform well in class yet rarely use the skill at home.",
      "Requests may indicate difficulty, confidence in seeking help or access to a coach. Their frequency cannot establish continued practice.",
      "Clinical outcomes matter but can reflect baseline illness and other care. They do not directly show whether participants sustain their routines."
    ]
  },
  {
    "domain": 2,
    "form": 0,
    "topic": "depth-screening",
    "prompt": "A regional program uses prior spending to identify people who may benefit from intensive support. A community clinic reports that residents with long waits for appointments seldom qualify despite substantial unmet needs. Which analysis would best test whether the selection rule misses these residents?",
    "choices": [
      "Compare satisfaction among enrolled residents from each participating clinic",
      "Compare qualification rates across groups with similar independently assessed needs",
      "Compare average prior spending across groups receiving intensive support",
      "Compare next year’s costs with predicted spending in each neighborhood"
    ],
    "correct": 1,
    "why": [
      "Satisfaction describes the experience after entry. It offers little evidence about people who never made it into the program.",
      "An independent need assessment creates a common reference. Lower selection at comparable need would support the clinic’s concern about missed residents.",
      "Examining recipients alone excludes the very people who may have been overlooked, regardless of how carefully their spending is measured.",
      "Accurately predicting spending can reproduce differences in access. Accuracy for cost does not establish accuracy for unmet need."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "industry-claims-history",
    "prompt": "One hospital in a regional discharge collaborative reports a sharp drop in 30-day readmissions after a neighboring facility opens. The dashboard counts returns to the discharging hospital. Which check would best distinguish improved transitions from a change in where patients return?",
    "choices": [
      "Link index discharges to admissions at all regional facilities in both periods",
      "Review discharge plans for patients readmitted to the original hospital in both periods",
      "Compare total admissions at the neighboring facility with the original hospital’s decline",
      "Adjust each hospital’s return rate for differences in illness severity at discharge"
    ],
    "correct": 0,
    "why": [
      "Linking each discharge to subsequent admissions captures returns elsewhere. Applying the same method across periods makes the trend interpretable.",
      "Reviewing plans may uncover transition problems among known returns but leaves patients returning to other hospitals out of view.",
      "Similar volumes could reflect unrelated admissions. Individual linkage is needed to identify which encounters followed an earlier discharge.",
      "Severity adjustment addresses differences in patient risk. It cannot recover admissions that the dashboard never counted."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "mix",
    "prompt": "A housing assistance partnership uses clinic questionnaires to estimate need by preferred language. In one group, 35% of forms lack a housing response, compared with 4% elsewhere. Respondents in that group report fewer concerns. What would provide the strongest evidence about possible underestimation?",
    "choices": [
      "Compare the age distributions of respondents across the preferred language categories",
      "Weight completed responses to match each language group’s share of visits",
      "Repeat screening with the current respondents using a second validated instrument",
      "Recontact a random sample with missing responses using accessible language support"
    ],
    "correct": 3,
    "why": [
      "Age distributions can reveal a compositional difference but provide no direct information on housing needs among people who skipped the question.",
      "Group weights restore representation across languages. They still assume respondents represent nonrespondents within each group, the assumption at issue.",
      "A second instrument checks measurement among people who answered. The largest source of uncertainty lies with those who did not answer.",
      "Sampling people with missing responses directly tests whether their housing concerns differ from those already recorded, while addressing a potential response barrier."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "economics",
    "prompt": "A county can spend $24,000 on one outreach program. Each person can enroll once. In comparable pilots, home visits cost $120 per enrollee and raised completion from 40% to 60%. Calls cost $40 and raised it from 70% to 78%. With ample eligible residents, which forecast best supports maximizing additional completions?",
    "choices": [
      "Calls would add 468 completions, compared with 120 for visits",
      "Calls would add 48 completions, compared with 40 for visits",
      "Visits would add 120 completions, compared with 48 for calls",
      "Visits would add 40 completions, compared with 16 for calls"
    ],
    "correct": 1,
    "why": [
      "These are total completions under each program. The county wants the increment above what each population would otherwise achieve.",
      "The budget buys 600 enrollments by phone or 200 by visit. Gains of eight and twenty percentage points yield 48 and 40 additional completions.",
      "The 120 includes people who would have completed anyway. The comparison uses total completions for visits and additional completions for calls.",
      "Sixteen assumes equal enrollment of 200. The lower cost per call allows the county to reach three times as many residents."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "tracer",
    "prompt": "A shelter and a clinic agree that a housing referral closes when the clinic knows the disposition, including a documented refusal. The clinic sends referrals electronically. Which measure would distinguish a functioning feedback loop from high service uptake?",
    "choices": [
      "Share of all referrals leading to a completed shelter appointment",
      "Share of all referrals whose final status reaches the sending team",
      "Share of accepted referrals with a care plan on file at the clinic",
      "Share of all referrals with a dated reply confirming intake"
    ],
    "correct": 1,
    "why": [
      "Attendance measures service uptake. A visit might occur without the referring clinic ever hearing the outcome.",
      "A returned disposition shows the sender knows what happened, including refusals. The agreed definition allows closure even when services are declined.",
      "A plan for accepted referrals measures a later step for a subset. It omits declined referrals that also require feedback.",
      "Acknowledgment establishes receipt at intake. It leaves open whether the clinic later learns what became of the referral."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "voice",
    "prompt": "A hospital tests revised discharge instructions with patients who prefer a language other than English. Interpreters are available. The team needs to find confusing instructions while there is still time to revise the plan with each patient. Which method best meets that aim?",
    "choices": [
      "Have clinic staff ask patients at the first visit how they followed the plan",
      "Ask interpreters to rate how faithfully the written translation conveys each next step",
      "Ask patients through an interpreter to explain their next steps in their own words",
      "Invite patients to rate their confidence immediately after an interpreter explains the plan"
    ],
    "correct": 2,
    "why": [
      "Follow-up can reveal practical barriers after discharge. It comes too late to clear up confusion before patients leave the hospital.",
      "Translation review helps detect wording errors. Even a faithful translation may leave an individual uncertain about what to do next.",
      "Explaining the plan reveals misunderstandings while staff can clarify them. A second explanation by the patient can check whether the clarification worked.",
      "Confidence is valuable feedback, but patients can feel confident about an incorrect interpretation. Describing the steps makes that interpretation observable."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "delivery",
    "prompt": "A home service accepts a hospital referral and must make a first visit within two days. In a trial, six patients waited a week because a weekend staffing gap surfaced only after acceptance. Which change best prevents an accepted referral from silently becoming overdue?",
    "choices": [
      "Track time to the first visit and assign unresolved cases for escalation before the deadline",
      "Send a weekly exception report listing late visits to the hospital and home service directors",
      "Ask the hospital to confirm weekend staffing levels before choosing a home service each month",
      "Require a second acknowledgment from the home service when the referral enters its scheduling queue"
    ],
    "correct": 0,
    "why": [
      "A live deadline tied to the actual visit lets an accountable person intervene while there is still time to arrange coverage.",
      "Shared exception reports support retrospective improvement. Weekly review can discover a missed two-day deadline after the opportunity to intervene.",
      "Staffing forecasts can inform partner choice, but a monthly check may miss unexpected gaps affecting an individual accepted referral.",
      "Another acknowledgment confirms progress into scheduling. A referral can reach that queue and still wait through the weekend."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "reach",
    "prompt": "An employer coalition wants its prevention grant to reduce new cases of a condition among workers initially free of it. All sites use the same annual assessments and retain their full workforce. Which reporting choice would let the coalition judge progress toward this particular goal?",
    "choices": [
      "Workers remaining free of the condition divided by everyone attending the prevention sessions",
      "First diagnoses during the year divided by all workers with the condition at year end",
      "Workers with the condition at year end divided by all workers assessed at year end",
      "First diagnoses during the year divided by workers free of the condition at baseline"
    ],
    "correct": 3,
    "why": [
      "Attendance selects people exposed to the program. The coalition wants to assess the full workforce initially at risk, including nonparticipants.",
      "This describes how recently existing cases began. Its denominator excludes workers who remained free of the condition throughout the year.",
      "Year-end prevalence combines new and existing cases. It can change when earlier cases resolve even if new diagnoses remain stable.",
      "The baseline group can develop a first case. Counting new diagnoses over the year gives the incidence proportion for that group."
    ]
  },
  {
    "domain": 2,
    "form": 1,
    "topic": "signals",
    "prompt": "Patients transferring from inpatient rehabilitation to outpatient therapy receive two conflicting schedules. A joint review finds that each site finalizes its plan before seeing the other’s revisions. Which pilot most directly tests a way to prevent the conflict before the patient leaves?",
    "choices": [
      "Give each site a common schedule template and monitor completion before the patient leaves",
      "Have both sites send appointment reminders using the most recent schedule in their own system",
      "Reconcile both schedules with the patient at a joint handoff and designate one editor",
      "Assign a navigator to compare the schedules with the patient at the first outpatient visit"
    ],
    "correct": 2,
    "why": [
      "A common format improves readability and comparison. Both sites can still complete the template accurately using conflicting versions of the plan.",
      "Timely reminders can reinforce attendance, but each reminder could repeat a different schedule if the sites have not reconciled changes.",
      "Joint reconciliation resolves competing plans before departure. A single editor makes responsibility for later revisions explicit.",
      "A navigator could identify conflicts during follow-up. Someone who relies on the wrong schedule may never reach that first visit."
    ]
  }
];
