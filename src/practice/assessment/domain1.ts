import type { Item } from './session';

export const domain1: (Item & {form:number})[] = [
  {
    "domain": 1,
    "form": 0,
    "topic": "mix",
    "prompt": "A mobile clinic predicts that advance registration will shorten check-in by five minutes. On the first route, check-in falls by seven minutes. A volunteer had entered every form the previous evening, a step the normal crew cannot provide. What should the team do in the next cycle?",
    "choices": [
      "Repeat the route with a second volunteer entering the forms",
      "Compare the pilot’s check-in times with other routes that week",
      "Retest with usual staff and time all registration steps",
      "Increase the number of stops while retaining evening preparation"
    ],
    "correct": 2,
    "why": [
      "A second volunteer tests whether the first person was unusually productive. Both versions still depend on labor unavailable to the regular crew.",
      "Other routes offer a concurrent comparison for arrival times. They cannot reveal the burden shifted into evening preparation on this route.",
      "The first cycle may have moved work outside the measured interval. Testing ordinary staffing and timing all steps addresses feasibility and total effort.",
      "Additional stops test capacity under the volunteer arrangement. They expand a process whose most important staffing assumption remains unresolved."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "runs",
    "prompt": "A rehabilitation team tracks the weekly percentage of discharge plans ready by noon. Its rule flags six consecutive points on one side of a fixed 70% baseline median, skipping ties. The next seven values are 71%, 75%, 70%, 73%, 76%, 72% and 74%. What action follows from this rule?",
    "choices": [
      "Investigate a shift with the baseline median held fixed",
      "Wait for two more weekly observations above the median",
      "Restart the sequence immediately after the week at 70%",
      "Replace the baseline with the median of these seven weeks"
    ],
    "correct": 0,
    "why": [
      "There are six observations above 70% after skipping the tie. Explore what changed during that period before assigning a cause.",
      "Two more points would be needed under a rule requiring eight points above baseline. This team specified a threshold of six.",
      "Restarting would make sense after a value below the median. The equal value contributes no point and does not break the sequence.",
      "Updating a centerline can help describe an established new process. Replacing the baseline now erases the reference used for this test."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "speed",
    "prompt": "An ambulatory center directs staff to prepare tomorrow’s charts during the last hour of today’s clinic. Morning starts improve, but the team suspects work now carries into the evening. Which balancing measure most directly captures the suspected tradeoff despite changes in patient volume?",
    "choices": [
      "Proportion of tomorrow’s charts ready at opening",
      "Median minutes between patient arrival and rooming",
      "Late-day visits requiring chart completion at checkout",
      "After-hours staff minutes per completed patient visit"
    ],
    "correct": 3,
    "why": [
      "Readiness checks how reliably staff complete the new preparation step. It could improve even as paid time after closing grows.",
      "Rooming time measures the intended patient benefit. It would miss an increase in the staff workload needed to achieve it.",
      "Incomplete charts could identify workload pressure before closing. They cannot show how much extra time employees actually work after closing.",
      "Minutes after closing capture the suspected spillover. Dividing by completed visits helps distinguish workload per encounter from a busier day."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "speed",
    "prompt": "A referral office can eliminate one category of rework this quarter. Each category costs the same to eliminate. Managers want to recover the most staff time, and each case has one category. Which category should lead a Pareto analysis ordered by recoverable minutes?",
    "choices": [
      "Absent signatures, 72 cases at 4 minutes each",
      "Duplicate records, 24 cases at 13 minutes each",
      "Wrong destinations, 18 cases at 17 minutes each",
      "Missing attachments, 49 cases at 6 minutes each"
    ],
    "correct": 1,
    "why": [
      "Absent signatures are the most frequent problem and would lead a count-based chart. They account for 288 minutes of rework.",
      "Twenty-four duplicate records consume 312 minutes, the greatest total. The chosen ranking must use the burden the team intends to reduce.",
      "Wrong destinations take the most time per case but consume 306 minutes overall, slightly less than duplicate records.",
      "Attachments consume 294 minutes across all cases. Their relatively high frequency does not offset the shorter correction time."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "agreement",
    "prompt": "Two analysts studying incomplete transfer packets find nearly identical overall defect rates. In a paired sample, they disagree on which specific packets failed, especially when a signature appears on a separate page. Before testing a corrective workflow, which step best strengthens the measurement process?",
    "choices": [
      "Increase the number of packets assigned separately to each analyst",
      "Use the average of both defect rates as the baseline",
      "Assign all packets with separate signatures to one analyst",
      "Clarify the rule and independently rate the same new cases"
    ],
    "correct": 3,
    "why": [
      "Larger independent samples can improve precision of overall rates. They will not show whether the analysts apply the same rule to individual packets.",
      "An average may look stable when disagreements offset one another. It cannot establish consistent classification for testing a workflow change.",
      "Routing ambiguous cases to one person may speed immediate adjudication. It leaves the underlying rule unresolved for future reviewers.",
      "A clear definition targets the disagreement. Independent review of new common cases tests whether the updated rule works beyond the original examples."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "tracer",
    "prompt": "Scheduling staff say a referral waits for review only once. Clinicians describe several returns, but the electronic log overwrites earlier status changes. The team needs to locate repeated queues and identify who initiates each return before it ranks possible causes. What method best fits?",
    "choices": [
      "Build a cause-and-effect diagram with scheduling and clinical staff",
      "Observe referrals and map each handoff in departmental lanes",
      "Rank final rejection reasons by frequency and service line",
      "Compare elapsed time from submission to the last recorded status"
    ],
    "correct": 1,
    "why": [
      "A cause-and-effect diagram organizes hypotheses after the team understands the path. It cannot reconstruct the missing sequence by itself.",
      "Direct observation recovers overwritten steps. Lanes show responsibility at each handoff and make loops across departments visible.",
      "Final rejection counts can prioritize recorded defects. They lose repeated returns that end in acceptance or a different final disposition.",
      "Elapsed time can quantify the total delay. Without intermediate observations it cannot distinguish one long queue from several repeated ones."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "delivery",
    "prompt": "A discharge checklist project requires two parallel tasks starting today. Translation needs eight workdays and software changes need six. A three-day rehearsal follows completion of both. Translation can be shortened by one day or software by three at equal cost. What is the earliest possible finish with one purchase?",
    "choices": [
      "Day 10 by shortening translation",
      "Day 8 by shortening software",
      "Day 9 by shortening translation",
      "Day 11 by shortening software"
    ],
    "correct": 0,
    "why": [
      "Translation takes seven days after compression, still longer than software. The three-day rehearsal then brings completion to day ten.",
      "Reducing the software task by three days does not shorten translation. The rehearsal still has to wait for the slower task.",
      "Nine days would require both parallel tasks to finish within six days. The proposed translation purchase saves just one day.",
      "This is the correct finish for the software purchase. It fails to improve the original schedule because translation still controls the start of rehearsal."
    ]
  },
  {
    "domain": 1,
    "form": 0,
    "topic": "charter",
    "prompt": "A hospital tests a discharge liaison on two wards. Timely follow-up rises from 54% to 70%. Comparable wards without liaisons rise from 51% to 62% after a shared scheduling change. Prelaunch trends were parallel. Which estimate should the team present as the pilot’s incremental gain under that assumption?",
    "choices": [
      "An eight percentage-point gain",
      "A sixteen percentage-point gain",
      "A five percentage-point gain",
      "An eleven percentage-point gain"
    ],
    "correct": 2,
    "why": [
      "Eight points is the final difference between the groups. The pilot wards already led by three points at baseline.",
      "The pilot wards rose sixteen points. Using this entire gain credits the liaison for improvements also seen under shared scheduling.",
      "Subtract the comparison wards’ eleven-point gain from the pilot wards’ sixteen. The estimate assumes comparable changes would otherwise have continued.",
      "Eleven points estimates the change observed without a liaison. That change serves as the comparator when estimating the incremental gain."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "ops-capacity",
    "prompt": "A central intake desk receives four requests per hour, spaced evenly. It forwards all waiting requests on the hour. A receiving clerk takes eight minutes per request and is otherwise available. Which change targets the largest avoidable wait without transferring the queue to the clerk?",
    "choices": [
      "Add a second clerk for the first half of each hour",
      "Release two requests at each half-hour boundary",
      "Shorten the receiving clerk’s processing time to six minutes",
      "Forward each request to the clerk as soon as it arrives"
    ],
    "correct": 3,
    "why": [
      "Extra capacity would clear batches sooner after release. It leaves the requests sitting at intake until the top of the hour.",
      "Smaller batches would shorten the hold. Pairs still reach the receiving clerk together and one waits for the other.",
      "Faster processing would shorten the queue after release. The current clerk already finishes each request before the next evenly spaced arrival.",
      "Requests arrive fifteen minutes apart and take eight minutes to handle. Immediate release removes the batch delay without building a new line."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "runs",
    "prompt": "An educator teaches unit leads to interpret improvement charts. Participants score well on familiar examples but still escalate ordinary fluctuations in monthly reviews. Which evaluation best tests whether the course changes decisions under routine conditions?",
    "choices": [
      "Audit decisions against chart signals before and after training",
      "Compare each participant’s score on a delayed version of the quiz",
      "Track the total number of escalations submitted by trained units",
      "Ask supervisors to rate how clearly leads present monthly trends"
    ],
    "correct": 0,
    "why": [
      "Compare decisions before and after training against independently assessed signals. This tests real practice, including unnecessary escalations and overlooked signals.",
      "A delayed quiz measures retention. The concern involves transfer from recognizable classroom examples to decisions about the unit’s own data.",
      "Counts could fall because fewer signals occurred or because leads ignored real changes. The underlying charts are needed to judge appropriateness.",
      "Presentation ratings address communication skill. A persuasive explanation can accompany an incorrect decision about whether a signal warrants action."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "mailing",
    "prompt": "A clinic will replace address labels with a portal invitation process. No invitations have gone out. The team has mapped the proposed steps and wants to decide which failure scenarios need stronger controls before the pilot. Which analysis best serves that purpose?",
    "choices": [
      "Rank prior mailing errors by their cumulative frequency",
      "Trace a recent misdirected letter back to contributing conditions",
      "Rate potential breakdowns and existing checks at each new step",
      "Simulate average portal throughput across expected demand levels"
    ],
    "correct": 2,
    "why": [
      "Historical frequency helps prioritize known mailing problems. Portal-specific failures may never have appeared in the paper process.",
      "Tracing a known event helps explain how the existing process failed. It leaves potential breakdowns unique to the new workflow unexamined.",
      "A prospective failure mode analysis considers consequences, likelihood and current safeguards across the proposed steps before any real invitation goes out.",
      "Throughput simulation can reveal capacity constraints. It would miss other failure modes such as sending the invitation to the wrong account."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "delivery",
    "prompt": "A home equipment team meets weekly, reaches every agenda item and records decisions. Yet tasks stall whenever two agencies share a handoff. Participants disagree over who accepted the work. Which indicator would best reveal whether a new meeting format improves team coordination?",
    "choices": [
      "Percent of agenda items receiving a decision within the session",
      "Percent of joint actions acknowledged by an owner and finished on time",
      "Percent of meetings attended by representatives of both agencies",
      "Percent of participants rating the meeting length as appropriate"
    ],
    "correct": 1,
    "why": [
      "Decision coverage is already strong. The failure occurs after a decision when someone must accept responsibility for carrying it out.",
      "Named acceptance and timely completion connect the meeting to execution. Focusing on joint actions directs attention to the handoffs that stall.",
      "Attendance measures participation opportunities. Both agencies can attend without anyone accepting a particular action or completing it.",
      "Meeting length ratings help address participant burden. They reveal little about whether decisions result in coordinated work between agencies."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "timeliness",
    "prompt": "A laboratory team has sustained faster reporting through several cycles across weekends and staffing changes. A temporary coordinator still performs exception checks using a personal worksheet. Funding ends next month. Which step best protects the gain as the project closes?",
    "choices": [
      "Transfer checks into routine shift duties with escalation thresholds",
      "Extend the pilot using monthly reports to the project sponsor",
      "Publish the worksheet and train supervisors at neighboring laboratories",
      "Increase sampling frequency for the remainder of the funded month"
    ],
    "correct": 0,
    "why": [
      "The change needs a durable owner and instructions for responding to exceptions. Routine shift duties survive the coordinator’s departure.",
      "Further monitoring could help if performance remained uncertain. A sponsor report does not replace the operational check when funding ends.",
      "Sharing learning supports spread to other sites. The originating laboratory still needs to absorb the coordinator’s work into daily operations.",
      "Denser sampling can reduce short-term uncertainty. The immediate risk is loss of the person doing the check after the funded month."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "mix",
    "prompt": "A rural clinic wants to adapt an urban service’s successful reminder program. The original team attributes its gains to immediate two-way confirmation, but local patients rarely use the portal. The rural team wants to preserve the proposed mechanism while testing local fit. Which first test is most informative?",
    "choices": [
      "Test the original portal reminder with regular portal users",
      "Mail reply cards to a small group for written confirmation",
      "Have reception staff place calls with a recorded reminder",
      "Test live confirmation calls with a small group of patients"
    ],
    "correct": 3,
    "why": [
      "Frequent portal users can test the original method. They are atypical locally, so that test says little about adapting to limited portal use.",
      "A reply card supports two-way communication. The time needed for postal delivery removes the immediate exchange central to the hypothesis.",
      "A recorded reminder reaches people by phone. Without an opportunity to respond during the call, it drops the feature being tested.",
      "Live calls preserve the immediate exchange while adapting the channel. A small test allows staff to observe barriers before expanding."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "speed",
    "prompt": "A clinic adopts a new scheduling rule after a pilot reduces median wait from nine days to six. A later review finds the new report excludes requests still awaiting an appointment. Both periods have complete records through day 14. Which comparison best tests whether booking within two weeks improved?",
    "choices": [
      "Compare booked patients’ median waits in both periods",
      "Compare shares booked by day 14 in complete intake cohorts",
      "Compare average ages of the open queues on two census dates",
      "Compare appointments booked each week per scheduler hour"
    ],
    "correct": 1,
    "why": [
      "Using booked patients in both periods standardizes selection but still excludes the people who may have waited longest.",
      "Start with every incoming request and allow equal follow-up. Requests still open at day fourteen count against timely access in both periods.",
      "Queue snapshots can help manage unresolved work. They omit patients already served and depend on the timing of incoming demand.",
      "Bookings per staff hour measure productivity. More bookings can coexist with longer waits if requests are arriving even faster."
    ]
  },
  {
    "domain": 1,
    "form": 1,
    "topic": "mix",
    "prompt": "A network tests a new referral form at four clinics. Two report fewer returns and two show no change. Records confirm the new form was available everywhere, but staff could still submit the old version. Which evidence should the facilitator obtain before recommending local redesign?",
    "choices": [
      "Compare each clinic’s staffing ratio with its return rate",
      "Review patient comments about the new form at each site",
      "Link each referral’s form version with its return status",
      "Compare weekly referral volume before and after distribution"
    ],
    "correct": 2,
    "why": [
      "Staffing differences could explain local barriers. First establish whether teams actually used the change before attributing variation to capacity.",
      "Comments help improve usability among people exposed to the form. They cannot quantify whether the clinics with unchanged results adopted it.",
      "Linking exposure to outcomes distinguishes limited uptake from weak results despite use. Differences between users may still confound comparisons.",
      "Volume can affect workload and precision. It gives no evidence about which form was used for any particular referral."
    ]
  }
];
