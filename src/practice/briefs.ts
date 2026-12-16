import type { PracticeId } from './study-path';

// These are ways to reason through the fictional cases. No result represents a learner’s experience.
export const briefs: Record<PracticeId, { example: string; check: string; followUp: string }> = {
  'mc-measures': {
    example: 'I’d hold off on teaching Store A’s script. Its 90% pickup rate leaves out the 50 people the team couldn’t reach. Counting everyone your plan flagged, A had 50 pickups in seven days and B had 65, each out of 100. I’d ask how B reached 30 more people. Then I’d randomly assign the scripts within each store, keep call times comparable and check pickups across both full lists.',
    check: 'Did you count the five pickups at each store that happened without a conversation?',
    followUp: 'Yes. Change the 90% assumption. Suppose A reached only 40 people and 38 picked up. Its rate among contacts would rise to 95%. With five more pickups outside those calls, overall pickup would fall from 50% to 43%.',
  },
  'mc-access': {
    example: 'I’d keep this inhaler on our follow-up list. Your plan took 24 hours to review the request. The claim paid at hour 30, and at hour 72 the patient still couldn’t afford the $96 copay. I’d have the pharmacist call the patient today, check how much supply remains and work with the plan and prescriber on affordable options. I’d check the pharmacy’s pickup log before reporting that the patient got the inhaler.',
    check: 'Did you say who owes the patient a call and which record would confirm pickup?',
    followUp: 'I’d keep the original case on the 72-hour report as unconfirmed. The pharmacist would document each attempt, set the next contact time and escalate unresolved access concerns to the prescriber.',
  },
  'mc-pdc': {
    example: 'I’d ask the pharmacy to check what happened between days 61 and 80. Counting the early refill from day 31 gives us coverage through day 60. Only 20 days from the last fill count because days 101–110 fall outside the window. That gives us 80 covered days of 100, exactly at the cutoff. Before I coach the store, I’d check for another fill or a change in treatment and ask the member how they actually took the medication.',
    check: 'Did you explain why the final ten days of supply fall outside the calculation?',
    followUp: 'I’d ask what’s left, where it came from and whether the directions changed. I’d compare that with dispensing records. Extra tablets could reflect an earlier supply, a dose change or missed doses.',
  },
  'mc-equity': {
    example: 'I’d ask the discharge team to repeat the test at one site. Our 70% district pickup rate hid a 40% rate for patients with a ride barrier and 80% for those with reliable transportation. With earlier calls, seven of ten patients in the test picked up within 48 hours. Two rides still fell through, and median walk-in waits rose from 16 to 19 minutes. I’d have the coordinator confirm each ride and track pickups and wait times again.',
    check: 'Did you compare the two groups directly and mention what happened to walk-in patients?',
    followUp: 'I’d pause expansion. I’d check each group’s counts and rates because a change in who entered the program could lift the average. I’d ask the patients whose rides fell through where the handoff failed before repeating the test.',
  },
  'mc-variation': {
    example: 'I’d hold the performance warning. Pickup fell from 56% to 50% in week 16, right on the district’s baseline median. That week drops out of the count. By week 19 we have six observations above the line, which suggests the process may have improved. I’d check the weekly patient mix and whether each site started earlier handoffs as planned before drawing conclusions about any one pharmacy.',
    check: 'Did you explain why a tie preserves the sequence and why the district chart cannot identify a struggling site?',
    followUp: 'A correction to 49% in week 16 would break the sequence and leave just three points above the median. I’d reconsider site coaching if repeated misses at one pharmacy traced back to a specific step the team needed help with.',
  },
  'mc-safety': {
    example: 'I’d start with what the sender saw. A discharge referral looked complete as soon as it left the queue. The pharmacy never got it, and a pharmacist caught the problem on a callback before harm occurred. I’d keep the task open until the pharmacy confirms receipt. Before rollout, I’d simulate a missing confirmation across a shift change and check who escalates it, how long the patient waits and whether the patient gets the medication.',
    check: 'Did you distinguish confirmation that a referral arrived from confirmation that the patient obtained the medication?',
    followUp: 'I’d assign the open task to the on-duty coordinator with a named backup and a deadline. The incoming shift would review overdue cases, contact the pharmacy directly and verify patient access even if the original pharmacist was away.',
  },
  'mc-value': {
    example: 'I’d hold expansion and have the coordinator resolve both overdue referrals today. The pilot gained 12 percentage points in timely pickups. Comparison sites gained six, leaving an estimated six-point benefit at $0.60 per member per month. Volunteer sites could already have been improving faster. The transportation gap widened from 12 to 18 points. In 30 days, I’d reconsider if the gain holds, the gap returns to 12 points or less and no referrals are overdue.',
    check: 'Did you give the committee an action for today and measurable conditions for the next funding decision?',
    followUp: 'I’d ask finance for complete spending data from comparable groups over the same period and several months of earlier trends. The $12,000 monthly cost works out to $400 per estimated additional pickup. I’d need credible reductions in downstream spending that exceed program costs before claiming net savings.',
  },
  'launch': {
    example: 'I’d ask one store to walk me through the first prescription it couldn’t fill. The test claim pays, and the store hits a block when it tries to order. I’d ask our account lead to get the chain’s ordering file corrected, then have the store verify delivery and follow through to pickup.',
    check: 'Did you name who can fix the block and how the store would verify it?',
    followUp: 'I’d compare the claim response with the order record. A paid claim and a backordered item point to supply. A rejection citing a new plan restriction goes to market access.',
  },
  'customer-pbr': {
    example: 'We got 20 more claims paid in May, yet seven-day pickup fell from 60% to 55% across 400 first prescriptions each month. Paid prescriptions with no ready status doubled from 40 to 80. Before we order more stock, can we check how many were actually waiting for inventory?',
    check: 'Did you locate the growing queue and offer a way to test your explanation?',
    followUp: 'I’d ask the partner for stock exceptions by store for both months by Friday. My team would check for missing ready timestamps, then track seven-day pickup in the next group.',
  },
  'customer-time-to-fill': {
    example: 'I’d hesitate to move referrals to Team B. Its median among completed fills landed in the first two days. When I count all 100 referrals per team, B still has 35 people waiting at day 14 and A has ten. I’d compare similar cases and ask each team to review its open referrals.',
    check: 'Did you put the people still waiting back into the comparison?',
    followUp: 'I’d add the share of all referrals filled by day seven. Team A reached 80 of 100 and Team B reached 60 of 100.',
  },
  'industry-buy-and-bill': {
    example: 'I’d ask the benefit administrator which supply route the agreement calls for. If the specialty pharmacy bills for the drug, I’d trace its shipment to the clinic. If the clinic buys the drug, I’d check its stock record. Either way, I’d confirm the administration separately with the clinic.',
    check: 'Did you separate the drug claim from the record of administration?',
    followUp: 'For clinic stock, the clinic carries the purchase risk, so I’d call its buyer. For a patient-specific shipment, I’d call the specialty pharmacy and verify who bears any loss under the agreement.',
  },
  'exam-real-world-evidence': {
    example: 'I’d compare members with the same starting risk. A had 14% late refills and B had 26%. Within each program, though, 10% of lower-risk members and 30% of higher-risk members refilled late. Give both programs an even mix and each comes out at 20%. I’d hold off on crediting the program.',
    check: 'Did you explain how a different mix of patients could produce the entire gap?',
    followUp: 'Volunteers might have had fewer refill barriers before they enrolled. I’d compare their prior refill patterns with those of eligible people who declined and flag any differences we couldn’t measure.',
  },
  'industry-claims-history': {
    example: 'I’d group transactions by fill, remove confirmed duplicates and read each history in order through the reporting cutoff. Three of four fills ended paid, including one that went through twice with a reversal in between. Before calling that a pickup rate, I’d compare both paid and unpaid fills with verified pickups.',
    check: 'Did you count each fill once and state what a paid claim can establish?',
    followUp: 'I’d check for a successful resubmission on the same fill before the cutoff. If the reversal was still the last event then, I’d exclude that fill from the paid count.',
  },
  'exam-fhir': {
    example: 'I’d ask the interface team to trace one test order by its identifier. Did the pharmacy receive the MedicationRequest and route it to the right queue? Then I’d ask whether the pharmacy sent back a MedicationDispense linked to that order. A missing link could make completed work look like an abandoned prescription.',
    check: 'Did you distinguish an order that never arrived from a missing dispense record?',
    followUp: 'I’d have a pharmacist find the test order in the intended queue and process it. I’d verify that the resulting completed dispense links back to that same order in the feed.',
  },
  'systems-authorization': {
    example: 'I’d ask the office to show me the last step it can verify. Here the questionnaire is complete. I’d look for a submission record, match its identifier to a payer acknowledgment, then check separately for a decision. Until we find that submission, I’d keep the request open with the office.',
    check: 'Did you give separate evidence for submitting the request, confirming receipt and receiving a decision?',
    followUp: 'I’d assign the office’s authorization coordinator to check with the payer, escalate any transmission problem and update the patient by an agreed time, even if the answer is still pending.',
  },
  'systems-cutover': {
    example: 'I’d recommend holding the rollout. The workflow test and rollback rehearsal passed, but two records are missing from a critical interface test. I’d have the IT lead rerun the test and account for every record. Once all critical tests pass, I’d take the results to the steering group for a release decision.',
    check: 'Did you specify a release condition and who verifies it?',
    followUp: 'I’d confirm rollback authority before launch. The steering group owns release here. I’d ask it to name who can order an immediate rollback and have IT rehearse that call with each site.',
  },
  'ai-review': {
    example: 'I’d keep the flags hidden for now. The assistant got 990 of 1,000 decisions right and still missed five of the ten incomplete scans. After a fix, I’d require at least 90% detection in each source and at most five false alarms per 1,000 fresh packets. Then I’d try one store with staff still checking every packet.',
    check: 'Did you explain how a missed scan could disappear in the overall accuracy figure?',
    followUp: 'I’d sample both flagged and passed packets from each source, with extra checks on scans that passed. Reviewers would judge completeness before seeing the flag. I’d account for those sampling rates before estimating overall performance.',
  },
  'applied-holdout': {
    example: 'Before testing, I’d require better overall routing and zero new missed escalations. I’d give both versions the same 100 requests we held back from development. Correct routes rose from 82 to 88. The revised version caught only seven of ten required escalations. The original caught all ten. I’d keep the original prompt in place.',
    check: 'Did you set a rule for missed escalations before looking at the results?',
    followUp: 'I’d add the missed cases to our permanent regression tests. Once we’ve fixed the problem, I’d have an independent reviewer compare both prompts on fresh requests that include enough high-risk cases to judge the fix.',
  },
  'applied-policy-sources': {
    example: 'I’d open the approved guide with the technician. Page two supports weekday hours. The holiday answer has no citation, and Saturday’s hours came from an unapproved website. I’d restrict answers to the guide and retest all three questions in fresh sessions. The last two should go to a person.',
    check: 'Did you read the passage and check whether it supports the exact claim?',
    followUp: 'The assistant should say it can’t verify the hours and route the question to the designated staff member. I’d check that someone received the request before promising a callback.',
  },
  'economics': {
    example: 'I’d count the $600 fixed expense and $2 for each of 200 participants, then confirm that the $1,000 total covers staff time. We saw 120 pickups versus 100 with usual care. If the pilot caused all 20 extra pickups, at $60 each that leaves $200 after costs, a 20% return.',
    check: 'Did you explain why only pickups above usual care count toward the benefit?',
    followUp: 'If the pilot caused only ten extra pickups, the benefit falls to $600. We’d lose $400. I’d hold expansion until we can defend at least 17 additional pickups at the same cost.',
  },
  'delivery': {
    example: 'I’d flag the missing test file at noon Monday and hold outreach. When the pharmacy team could find only nine of ten records, I’d trace the missing one with the data lead. After the routing fix, I’d have the receiving pharmacist demonstrate all ten in the right queues and document the result before Wednesday’s sign-offs.',
    check: 'Did you say what the receiving team had to demonstrate before you closed the issue?',
    followUp: 'I’d give the next site the same ten test records, expected destinations and an escalation contact. The local lead would run the check independently and bring any missing record to the pilot lead before release.',
  },
  'decision': {
    example: 'Please authorize up to $1,000 for one shorter workflow test. Pickup reached 60% versus 50% with usual care. We can’t tell how much of that gap came from differences between groups. We need 17 extra pickups per 200 to cover costs, and staff spent eight minutes against a six-minute limit. I’d bring both measures back in four weeks before expanding.',
    check: 'Did you give the sponsor a decision, a reason for caution and a review date?',
    followUp: 'At $500, even the original $600 fixed cost exceeds the budget. I’d cut the rollout and price a smaller rehearsal using existing resources. I’d preserve the time limit and a fair comparison before making any funding claim.',
  },
  'ops-capacity': {
    example: 'I’d get both managers on one call. East has 14 calls due by four and can handle eight. West has 12 due and can handle ten. I’d assign the floater 30 minutes for East and ten for West. East can set aside ten minutes after four for its two later calls. I’d have both managers check back in half an hour.',
    check: 'Did you tie each store’s share of the floater’s time to its promised callbacks?',
    followUp: 'At 3:30, if West loses 15 minutes to a rush, I’d have the duty lead check capacity again. With six calls due at each store and four floater slots, I’d send three to East and one to West and secure 15 minutes of help for West by 3:40. If help falls through, West’s manager should flag the three promises at risk.',
  },
};
