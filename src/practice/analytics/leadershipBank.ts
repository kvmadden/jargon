// Fictional cases. Time windows, scoring rules and local requirements are supplied in each prompt.
// https://www.cms.gov/medicare/health-safety-standards/quality-safety-oversight-general-information/accrediting-organizations-aos
// https://www.jointcommission.org/en-us/knowledge-library/support-center/survey-or-review-preparation/tracer-methodology
// https://psnet.ahrq.gov/glossary/just-culture
// https://psnet.ahrq.gov/primer/reporting-patient-safety-events
// https://www.ahrq.gov/sites/default/files/wysiwyg/cahps/news-and-events/events/webinars/cahps-patient-experience-fry-webinar.pdf
// https://www.ihi.org/library/tools/qi-project-charter
// https://www.ihi.org/library/model-for-improvement/testing-changes
// https://dev.ihi.org/sites/default/files/QIToolkit_FailureModesandEffectsAnalysis.pdf
export const leadershipBank = {
  tracer: [
    [
      'a hospital is comparing two programs from one accreditor for Medicare deemed status. which evidence establishes that a particular program can serve that purpose?',
      ['CMS approval for another program by the accreditor', 'CMS deeming approval for the program in question', 'an accreditor crosswalk to Medicare conditions', 'state licensing recognition of the same program'],
      1, 'deemed status depends on the applicable CMS-approved accreditation program. recognition for a different service or purpose does not establish that authority.',
    ],
    [
      'a fictional rule requires state notice within 24 hours of discovery. the accreditor allows 48 hours from discovery. the event happened 12 hours before discovery. which plan meets both deadlines? times are hours after the event.',
      ['state at 36, accreditor at 60', 'state at 48, accreditor at 48', 'state at 24, accreditor at 72', 'state at 60, accreditor at 36'],
      0, 'both clocks start at hour 12 after the event. add 24 for the state deadline at hour 36 and 48 for the accreditor deadline at hour 60. early notice to one cannot offset late notice to the other.',
    ],
    [
      'surgical consent audits pass on the ward. patients describe signing a second form in transport. which review best tests where the extra step comes from?',
      ['compare both forms across a sample of charts', 'compare ward and transport consent policies', 'trace one patient’s forms across the handoff', 'repeat consent audits on three transport teams'],
      2, 'a tracer follows the same person through the handoffs. a larger ward sample could still miss the second form if it appears only after departure.',
    ],
    [
      'a mock survey randomly checks 20 day and 20 night visits. 19 day and 15 night visits comply. day visits account for 80% of all visits. estimate compliance for the actual visit mix.',
      ['85%', '79%', '90%', '91%'],
      3, 'day compliance is 95% and night compliance is 75%. weighting those rates by 80% and 20% gives 91%. pooling the sample gives nights half the weight.',
    ],
    [
      'an audit finds an obsolete form still in use after a policy change. all staff completed training. which observation most directly tests the form distribution system?',
      ['trace approvals in the document register', 'retrieve current stock from each access point', 'compare training sign-offs by department', 'count obsolete forms in completed records'],
      1, 'a current master can coexist with old print stock and cached templates. collect the version staff can actually obtain through each route.',
    ],
    [
      'a survey finding concerned missed equipment checks on weekends. management added a backup assignment. which evidence most strongly supports sustained correction?',
      ['six weekends of verified checks, including two absences', 'six weeks of signed backup assignment rosters', 'six weekends of documented reminders to the backup', 'six weeks of rising completion across all shifts'],
      0, 'the failure occurred on weekends. repeat checks under the conditions that need backup show whether the change works when coverage is thin.',
    ],
  ],
  fairness: [
    [
      'a clerk intended to select a new appointment but tapped an adjacent cancellation button. the recording shows a single tap. the appointment is restored. which response fits a just culture?',
      ['coach on the risk of skipping confirmation', 'test knowledge of the two scheduling policies', 'support the clerk and separate the buttons', 'add a second sign-off for new appointments'],
      2, 'the action departed from the clerk’s intention. reducing the chance of a repeat slip addresses the interface that allowed it.',
    ],
    [
      'after anonymous reporting starts, near-miss reports rise from 8 to 24 per 1,000 visits. what would best distinguish a change in event frequency from a change in willingness to report?',
      ['adjust report rates for staffing changes', 'audit both periods with the same independent method', 'compare the number of unique reporters', 'stratify reports by potential severity'],
      1, 'an independent source with a stable detection method can estimate how often misses occur. even a report rate per visit depends on who chooses to report.',
    ],
    [
      'a reviewer concludes that a junior technician “should have known” the label was wrong. which exercise best tests hindsight bias?',
      ['show peers the corrected label and ask what stood out', 'compare the event with prior errors by newer staff', 'ask peers to assess risk after seeing the incident report', 'let peers replay the original task blind to the outcome'],
      3, 'recreate the cues available at the time. knowing the answer in advance can make weak warning signs seem unmistakable.',
    ],
    [
      'a worker saw that a check was the last barrier to a serious mismatch. to beat a timer, they bypassed it despite an available safe route. a colleague caught the error. what response best fits?',
      ['review accountability and the timer incentive', 'coach on recognizing risk and adjust the timer', 'review it as an unintended omission', 'investigate the timer as the sole cause'],
      0, 'consciously disregarding a substantial, unjustifiable risk warrants review even when rescue succeeds. the organization still needs to understand the bypass.',
    ],
    [
      'the safety office receives 50 reports. 12 describe the same incident and the other 38 each concern a different event. how should the event count and the individual accounts be handled?',
      ['count 50 events and preserve every account', 'count 38 events and exclude the disputed cluster', 'count 39 events and link all accounts to their events', 'count 39 events and keep only the earliest report of each'],
      2, 'one shared event plus 38 distinct events gives 39. preserving all 50 accounts lets reviewers compare perspectives and recover details.',
    ],
    [
      'staff say they stopped reporting close calls because “nothing ever happens.” the reporting form already takes under a minute. what change most directly tests their concern?',
      ['send a receipt for each report', 'show what changed and whether it worked', 'post monthly counts of reviews', 'publish time to close investigations'],
      1, 'the missing step is feedback about what changed. track whether staff see the updates and believe their reports lead to action.',
    ],
  ],
  voice: [
    [
      'two clinics have different satisfaction scores despite similar visit lengths. which item most directly measures the patient’s experience of being invited to participate?',
      ['were the options explained clearly?', 'did you agree with the final plan?', 'did you have enough time for questions?', 'did anyone ask which option you preferred?'],
      3, 'asking for a preference invites participation. explaining options, allowing questions and reaching agreement can all happen without anyone eliciting that preference.',
    ],
    [
      'a clinic studies why people abandon portal enrollment. its invitation appears only after successful sign-in. what change addresses the biggest gap in the sampling frame?',
      ['draw a phone sample from all enrollment starts', 'send reminders after account activation', 'invite users immediately after sign-in', 'weight responses by portal activity'],
      0, 'the people unable to sign in have no route into the survey. use the list of starts, including unfinished attempts, and offer an accessible response channel.',
    ],
    [
      'a patient survey defines its top box as “always” among applicable answers. 60 choose always, 20 usually, 10 sometimes and 30 not applicable. what is the top-box score to one decimal place?',
      ['50.0%', '88.9%', '66.7%', '75.0%'],
      2, '90 people gave applicable answers. 60 ÷ 90 is 66.7%. including usually would measure the top two categories together.',
    ],
    [
      '“did the team explain the bill clearly and treat you respectfully?” scores poorly. the director wants to choose between a billing redesign and service coaching. what should change first?',
      ['rate the combined item from one to ten', 'ask about clarity and respect separately', 'compare simple and complex bills', 'stratify scores by billing agent'],
      1, 'one response covers two distinct experiences. splitting the question reveals which part needs work, even when patients feel differently about each.',
    ],
    [
      'a family council says, “we tell our story from scratch at every transfer.” which measure would best reveal whether a shared summary helped with that burden?',
      ['share of transfers with a signed summary', 'share of summaries opened by receiving staff', 'share of interviews completed within ten minutes', 'share of families reporting avoidable repetition'],
      3, 'the burden is avoidable repetition. a summary can be signed and opened while families still have to reconstruct the same history.',
    ],
    [
      'a team codes 44 complaints. 22 mention cost, 18 mention access and 8 mention both. how many complaints mention neither issue?',
      ['12', '4', '20', '8'],
      0, '22 + 18 counts eight complaints twice. 32 distinct complaints mention at least one issue, leaving 44 − 32 = 12 about other concerns.',
    ],
  ],
  charter: [
    [
      'a board wants fewer missed imaging visits across two clinics. which aim specifies the outcome, magnitude and deadline while leaving the team free to test different approaches?',
      ['send reminders for 95% of scans at both clinics by June 30', 'avert 100 missed scans by June 30 by adding calls', 'cut the combined missed-scan rate from 14% to 9% by June 30', 'reduce late cancellations by five points at both clinics'],
      2, 'the aim identifies the population, starting point, intended outcome and deadline. reminder coverage could improve even if attendance stays flat.',
    ],
    [
      'a committee weights impact 50%, equity 30% and feasibility 20%. higher scores are better. project X scores 5, 2, 3 and project Y scores 3, 5, 4 in that order. what is the weighted result?',
      ['X leads by 0.3', 'Y leads by 0.1', 'the projects tie', 'Y leads by 0.4'],
      1, 'X earns 2.5 + 0.6 + 0.6 = 3.7. Y earns 1.5 + 1.5 + 0.8 = 3.8. the narrow margin makes the chosen weights worth discussing.',
    ],
    [
      'a project ends Friday. fewer referrals now bounce back. exceptions still need daily review, including when the lead is away. which handoff most directly protects that gain?',
      ['publish exception counts to both shifts daily', 'route missed cases to the weekly team huddle', 'give the lead a daily checklist and cutoffs', 'set action thresholds for a lead and backup'],
      3, 'the daily work needs a home after the project closes. a named owner and an agreed response make a worsening signal actionable.',
    ],
    [
      'a new intake script worked for one experienced clerk on two quiet mornings. the sponsor needs to isolate how heavy demand affects that clerk’s performance. which next test best addresses this?',
      ['try the same clerk on a busy shift with a fallback', 'repeat the morning test with twice as many clerks', 'test at peak with a different clerk and supervisor', 'compare the pilot clerk with the prior quarter’s average'],
      0, 'hold the clerk and script constant while varying demand. switching staff at the same time makes the effect of volume harder to interpret. next, test with other staff too.',
    ],
    [
      'a committee must choose one project this quarter. the board requires every choice to close a documented access disparity. which decision method preserves that requirement?',
      ['give equity half the available points', 'screen for equity eligibility before scoring', 'award bonus points for an access gain', 'use equity to settle ties in rank'],
      1, 'a required criterion is a gate. even a large weight can let unrelated strengths compensate for a proposal that fails the requirement.',
    ],
    [
      'a team predicts a new checklist will save four minutes. the first test saves one minute, and observers record three duplicate fields. which action belongs in the study phase of this cycle?',
      ['remove duplicate fields and deploy the revision', 'predict how much time a shorter version will save', 'investigate the three-minute shortfall', 'run the revised form with the next patient'],
      2, 'study interprets what happened relative to the prediction. choosing a revision follows that interpretation, and trying it belongs to the next test.',
    ],
  ],
  mailing: [
    [
      'a team maps discharge mailings. the address feed refreshes weekly, a packet goes to a former address, and the patient misses a follow-up. which entry belongs in the failure mode column for delivery?',
      ['weekly address refresh', 'delivery to the former address', 'missed follow-up visit', 'address verification before dispatch'],
      1, 'the mode describes how delivery fails. the stale feed is a possible cause, the missed visit an effect and verification a control.',
    ],
    [
      'a team multiplies severity, occurrence and difficulty of detection. a redesign changes the three ratings from 8, 6, 5 to 8, 3, 2. how much does the priority score fall?',
      ['20%', '50%', '60%', '80%'],
      3, 'the score falls from 240 to 48. the decrease is 192 ÷ 240 = 80%. that describes the scoring tool, not a measured reduction in harm.',
    ],
    [
      'a local rule reviews severity-10 failures first, then ranks the remainder by severity × occurrence × detection difficulty. the risks are wrong recipient (10, 2, 2), late reminder (4, 8, 8), duplicate insert (3, 7, 9) and missing insert (8, 5, 6). which two come first, in order?',
      ['wrong recipient, late reminder', 'late reminder, missing insert', 'wrong recipient, missing insert', 'late reminder, wrong recipient'],
      0, 'the severity override puts wrong recipient first despite its score of 40. among the rest, late reminder scores 256, missing insert 240 and duplicate insert 189.',
    ],
    [
      'a bad spreadsheet row creates a matching but incorrect name on the letter and envelope. which check could detect that shared source error?',
      ['scan barcodes on the letter and envelope', 'recheck names against the print spreadsheet', 'match each name to the original order', 'ask a second reader to compare both items'],
      2, 'two outputs can agree because both inherited the same defect. check the pairing against a source independent of that bad row.',
    ],
    [
      'a new scanner holds 30 packets out of 1,000. independent review finds 24 mismatches among held packets and two among released packets. what fraction of actual mismatches escaped?',
      ['2 ÷ 970', '2 ÷ 26', '6 ÷ 30', '2 ÷ 1,000'],
      1, 'there were 24 caught and two missed mismatches. dividing by all releases answers a different question about the quality of released packets.',
    ],
    [
      'a mailing line occasionally pulls two sheets together. which redesign acts directly on the cause of double feeds before they occur?',
      ['weigh each packet before sealing', 'detect missing page numbers during assembly', 'stop the rollers on a thickness alert', 'separate sheets at the roller inlet'],
      3, 'the separator changes the feed mechanism itself. a sensor can contain a bad feed, but the sheets have already entered together.',
    ],
  ],
  timeliness: [
    [
      'a local clock starts at receipt and runs only from 8 am to 5 pm on weekdays. a request arrives Friday at 4 pm. with four working hours allowed and no holiday, when is it due?',
      ['Friday at 8 pm', 'Monday at 10 am', 'Monday at 11 am', 'Monday at noon'],
      2, 'one working hour elapses Friday. the remaining three begin at 8 am Monday and end at 11 am.',
    ],
    [
      'a site must complete at least 92% of 125 reviews on time. 108 are timely, 7 have missed and 10 still have time. how many of the 10 must meet the deadline?',
      ['7', '8', '9', '10'],
      0, 'the target requires 115 timely reviews because 0.92 × 125 = 115. the team needs seven more beyond the 108 already timely.',
    ],
    [
      'after a software upgrade, acknowledgment delays jump in exact 15-minute steps. staff report no change. what should the analyst check before attributing the jump to workflow?',
      ['whether shift changes now occur on quarter hours', 'whether the feed records batch time as event time', 'whether late cases cluster in high-volume specialties', 'whether 15-minute appointments are now more common'],
      1, 'regular steps suggest a clock or batching artifact. compare source and imported timestamps on the same records before redesigning the service.',
    ],
    [
      'two sites report timely decisions. east has 18 of 20 and west has 60 of 80. the director wants the chance a randomly selected decision across both sites was timely. what should appear?',
      ['82.5%', '75%', '90%', '78%'],
      3, 'combine 78 timely decisions across 100 total. 82.5% gives each site equal weight and answers a different question.',
    ],
    [
      'a corrective plan requires at least 95% timely in three consecutive months. at equal volumes the last three results were 96%, 94% and 99%, in that order. how many further qualifying months are needed if performance now holds?',
      ['zero months', 'one month', 'two months', 'three months'],
      2, 'the 94% month breaks the streak. the latest 99% starts a fresh qualifying run, so two more months at or above 95% are needed. pooling the three months conceals the lapse.',
    ],
    [
      'a queue starts Monday with 48 open appeals. 36 arrive, 41 close and 3 previously closed appeals reopen. no records leave by any other route. the report shows 40 open. what discrepancy should be reconciled?',
      ['the report understates the open count by 6', 'the report understates the open count by 3', 'the report overstates the open count by 3', 'the count balances exactly'],
      0, '48 + 36 − 41 + 3 = 46 open. check how reopened cases and other status changes entered the report before treating the apparent decline as improvement.',
    ],
  ],
} as const;
