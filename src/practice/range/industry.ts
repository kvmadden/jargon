// Fictional contracts and study rules. References for the underlying distinctions:
// https://www.ashp.org/advocacy-and-issues/key-issues/white-bagging
// https://www.law.cornell.edu/cfr/text/21/11.50
// https://www.law.cornell.edu/cfr/text/21/11.70
// https://www.law.cornell.edu/cfr/text/21/11.10
// https://www.law.cornell.edu/cfr/text/45/164.514
// https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html
// https://www.fda.gov/drugs/development-resources/surrogate-endpoint-resources-drug-and-biologic-development
// https://www.fda.gov/drugs/risk-evaluation-and-mitigation-strategies-rems/roles-different-participants-rems
// https://www.fda.gov/regulatory-information/search-fda-guidance-documents/digital-health-technologies-remote-data-acquisition-clinical-investigations
// https://www.fda.gov/regulatory-information/search-fda-guidance-documents/real-world-data-assessing-electronic-health-records-and-medical-claims-data-support-regulatory
// https://www.fda.gov/media/184746/download
export const industry = {
  'industry-buy-and-bill': [
    [
      'a clinic buys a vial for $360, bills $510 and receives $420 for the vial plus $55 for administration. what did the product alone contribute before overhead?',
      ['$115', '$60', '$150', '$205'],
      1, 'use the amount collected for the vial less its acquisition cost. $420 − $360 = $60. service revenue and submitted charges answer different questions.',
    ],
    [
      'an outside specialty pharmacy owns the stock and bills the plan. the clinic signs for a named patient’s dose and bills only for giving it. which route is this?',
      ['buy-and-bill', 'brown bagging', 'white bagging', 'clinic stock delivery'],
      2, 'the outside pharmacy ships a specific patient’s dose to the clinic. in brown bagging the patient brings it. in buy-and-bill the clinic buys the dose.',
    ],
    [
      'a clinic receives a carton from a wholesaler. the carton lists a patient name. which document best resolves whether the clinic bought the contents?',
      ['the invoice’s bill-to account', 'the packing slip’s ship-to site', 'the lot number in clinic stock', 'the product line on a claim'],
      0, 'the bill-to account identifies who owes the wholesaler. a clinic can receive, store or submit a charge for an item without establishing who purchased it.',
    ],
    [
      'six visits use clinic stock. four use pharmacy shipments. the clinic bills $300 per stock dose and $40 per administration for all ten visits. what goes on its claims?',
      ['$1,800', '$2,040', '$3,400', '$2,200'],
      3, 'six product charges total $1,800. ten service charges add $400. the supplying pharmacy handles the other four product claims.',
    ],
    [
      'a clinic shifts half its visits to outside pharmacy supply. clinic drug claims fall by half. which analysis best tests whether fewer doses were given?',
      ['add drug claims across both payers’ files', 'match both sources to the treatment log', 'combine dispensing and shipment counts', 'compare all visits with paid claims'],
      1, 'the treatment log records doses given. an unused shipment can generate a claim, and a completed visit can end without treatment.',
    ],
    [
      'a dose ships Tuesday for a Friday visit. the charge for giving it requires completed treatment. the patient checks in but leaves before treatment and returns Monday for the dose. when is that charge earned?',
      ['Tuesday, when shipped', 'Friday, at check-in', 'Monday, when given', 'Friday, when prepared'],
      2, 'arrival and preparation can both precede a cancellation. the service charge belongs to Monday even if the product was billed earlier.',
    ],
    [
      'a site purchases ten vials at $200 each and uses eight. the eight generate $240 apiece in product receipts. two remain usable. what is the product margin on the eight used?',
      ['$320', '−$80', '$400', '$1,920'],
      0, 'eight used vials cost $1,600 and bring in $1,920. subtracting the purchase price of all ten mixes up current cash movement and cost of goods used.',
    ],
    [
      'a pharmacy and clinic each billed for the same visit. which finding most strongly suggests duplicate product billing?',
      ['one date on both paid claims', 'one authorization on both lines', 'a drug line and a service fee', 'two drug lines for one vial used'],
      3, 'one encounter can include separate payment for supply and administration. reconcile two product lines against units, reversals and the single vial before concluding duplication.',
    ],
  ],
  'industry-signed-record': [
    [
      'a trial export shows a signer and timestamp beside the correct record. nobody can tell whether the signer authored, reviewed or approved it. what is missing?',
      ['the signature’s meaning', 'the signer’s job title', 'the signature method', 'the record’s version'],
      0, 'a signature can represent different responsibilities. include what the signer attested to alongside the name and signing date and time.',
    ],
    [
      'release requires an investigator’s authorization. the investigator signs “reviewed” on v4 and “approved” on v3. a coordinator signs “approved” on v4. which action clears v4?',
      ['attach the v3 signoff to v4', 'add a second coordinator signoff', 'get investigator approval on v4', 'pair the two existing v4 entries'],
      2, 'an approval must join the right role, action and version in one record. none of the three entries has all three.',
    ],
    [
      'a trial requires approval of every released version. version 7 was approved at noon. a data correction created version 8 at 12:10. which history should the system preserve?',
      ['version 8 with the noon approval', 'signed 7, linked edit log, 8 pending', 'two approved versions with one timestamp', 'unsigned 7 and signed 8 with a correction note'],
      1, 'the original approval belongs to version 7. preserve it, link the change and obtain a separate approval for version 8 under this procedure.',
    ],
    [
      'a monitoring team must prove a corrected value can be recovered as it appeared just before a change. which test supplies that evidence?',
      ['match the editor to a valid login', 'compare the latest export to source', 'reconcile the number of edit events', 'replay the log to the prior state'],
      3, 'editor, count and final value can all be correct even if the original entry was overwritten. replay the history and verify the earlier value.',
    ],
    [
      'the source shows an approval at 23:30 UTC on March 8. the export shows March 9 at 00:30 UTC+1. what does this pair establish?',
      ['the export is an hour earlier', 'both show the same instant', 'the export is an hour later', 'the export is a day later'],
      1, 'subtract one hour from the UTC+1 display. the date rolls back to March 8 at 23:30 UTC. preserve offset information when reconciling signatures.',
    ],
    [
      'two signed records have identical titles and signer names. a file migration groups signatures by title. which test best detects a mix-up?',
      ['compare signature counts by record title', 'compare title and signer pairs', 'match signatures by record and revision', 'reconcile signing times by investigator'],
      2, 'a swap can preserve totals, names and dates. match each source signature to its exact destination record and version.',
    ],
    [
      'out of 50 releases, 46 have an approval and 48 have a documented independent check. 45 have both. the procedure requires both. how many need reconciliation?',
      ['5', '4', '2', '6'],
      0, 'subtract the 45 with both controls from 50. adding the two separate gap counts would count the record missing both twice.',
    ],
    [
      'signing times appear on screen and in raw exports. a required paper copy shows the signer, date and meaning but no time. which test best isolates the failure?',
      ['replay the signing session', 'reconcile source clock offsets', 'rebuild the source audit log', 'compare print input with output'],
      3, 'the source and raw export both contain the time. check how the print template maps and formats that field before reopening the signing process.',
    ],
  ],
  'industry-digital-validation': [
    [
      'a sensor specifies uniform sampling at 20 samples per second. an engineer runs a calibrated signal for one minute. which observation best verifies that schedule?',
      ['1,200 values in uneven bursts', '60 packets logged a second apart', '1,200 samples spaced 0.05 s apart', '20 samples in each of 59 seconds'],
      2, 'the rate requires 20 measurements each second. one divided by 20 gives a 0.05-second interval. burst totals and packet timing can conceal gaps in sampling.',
    ],
    [
      'a wrist sensor agrees with treadmill observers. the trial counts daily steps including short bouts, turns and household chores. which test best challenges validity for that use?',
      ['observe steps during ordinary routines', 'repeat treadmill trials at more speeds', 'compare with a second untested tracker', 'compare wear time on weekdays and weekends'],
      0, 'an independent reference in the intended setting tests whether the algorithm handles real movement. more precise treadmill results can still miss short bouts.',
    ],
    [
      'two walkers each take 100 observed steps. a device reports 90 and 110. what is the mean absolute error per walk?',
      ['0 steps', '5 steps', '20 steps', '10 steps'],
      3, 'each count misses by ten steps. signed errors cancel to zero, which can disguise poor agreement.',
    ],
    [
      'an algorithm passes 95 of 100 fast walks and 15 of 20 slow walks. the protocol requires at least 85% in each group. how many slow failures must become passes to clear the gate?',
      ['0', '2', '1', '3'],
      1, 'the fast group already passes. slow walks need 17 of 20, two more than observed. pooling gives 91.7% and hides the shortfall.',
    ],
    [
      'for reference durations of 20, 40 and 80 minutes, a monitor reports 32, 52 and 92. what best describes its error across these tests?',
      ['a constant percent excess', 'increasing absolute error', 'a fixed positive bias', 'an error that changes sign'],
      2, 'each difference is +12 minutes. relative error falls as duration increases, even though the absolute error stays fixed.',
    ],
    [
      'firmware and site mix change together. readings rise. both algorithms can replay stored raw signals. which comparison best isolates the software change?',
      ['paired outputs on one raw signal set', 'old versus new sites after launch', 'monthly readings within existing sites', 'new outputs against historical averages'],
      0, 'holding the inputs fixed isolates the algorithm. even within one site, the participants or activities can change over time.',
    ],
    [
      'an app sends one file on each of 180 out of 200 scheduled days. 162 of the 180 files pass a quality check. what fraction of scheduled days is usable?',
      ['90%', '81%', '89%', '72%'],
      1, '162 usable days divided by 200 scheduled days gives 81%. both upload success and quality among uploads are 90%, but each covers only one step.',
    ],
    [
      'staff-fitted devices work. at home, participants often attach theirs backwards. which evaluation best tests whether a revised guide solves that problem?',
      ['time staff fitting with each guide', 'quiz users on the new instructions', 'compare signal quality after coaching', 'observe unaided fitting by guide'],
      3, 'watch intended users try each guide without help and count orientation errors. recall and coached performance can overstate independent use.',
    ],
  ],
  'exam-real-world-evidence': [
    [
      'in a claims study, older members are more likely to receive outreach and to miss pickups. age is recorded before outreach. which role does this evidence most directly suggest when estimating the effect of outreach on pickup?',
      ['mediator', 'confounder', 'collider', 'effect modifier'],
      1, 'age precedes outreach and predicts both program assignment and pickup. an unadjusted comparison could mix age differences with program effects. effect modification would require evidence that the effect of outreach differs by age.',
    ],
    [
      'among members with mild and severe access barriers, late refill rates are 8% and 28%. a target population has 75% mild and 25% severe barriers. what rate follows with that mix?',
      ['18%', '23%', '8%', '13%'],
      3, '0.75 × 8% + 0.25 × 28% = 13%. the unweighted midpoint would assume equally sized groups.',
    ],
    [
      'a study labels people enrolled from January 1 if they survive and finish three coaching sessions by March. others remain controls. what bias threatens the mortality comparison from January 1?',
      ['immortal time bias', 'confounding by severity', 'differential loss to follow-up', 'lead-time bias'],
      0, 'membership in the coached group requires surviving long enough to finish. counting that earlier survival time as exposed gives the group an artificial advantage.',
    ],
    [
      'one clinic logs late refills from all pharmacies. another sees only its own claims. which analysis best checks whether capture drives the difference?',
      ['standardize the clinics to one age mix', 'compare people using each home site', 'repeat with a common all-site source', 'restrict both clinics to a shared year'],
      2, 'a missing outside claim can look like a late refill. equalize outcome capture before attributing differences to clinic practice.',
    ],
    [
      'weighting balances recorded risks. transport barriers may affect enrollment and attendance but were never captured. which concern survives even excellent balance?',
      ['residual confounding', 'measurement of a mediator', 'immortal time bias', 'differential follow-up'],
      0, 'weighting addresses variables in the model. an unmeasured common cause can still distort the estimated effect.',
    ],
    [
      'every high-risk patient received outreach. other risk levels include both groups. which assumption fails for an adjusted comparison among high-risk patients?',
      ['consistent outcome recording', 'overlap in treatment assignment', 'independent follow-up', 'stable exposure definitions'],
      1, 'the probability of remaining untreated is zero in that stratum. a model can extrapolate but cannot create an observed comparison there.',
    ],
    [
      'one group contributes 30 admissions over 300 observed person-months. the other contributes 90 over 1,200. what is the first group’s admission rate ratio versus the second?',
      ['0.33', '0.75', '3.00', '1.33'],
      3, 'the two rates are 0.10 and 0.075 per person-month. divide in the requested order. comparing 30 with 90 alone ignores observation time.',
    ],
    [
      'a team has linked a year of transactions to program enrollment. which output addresses whether participants refilled more often than comparable nonparticipants?',
      ['claim counts before and after enrollment', 'share with complete linkage by group', 'adjusted difference in refill rates', 'balance of baseline refill rates'],
      2, 'a between-group outcome contrast addresses the question. baseline balance and linkage checks support interpretation but give no follow-up result.',
    ],
  ],
  'tech-trial-evidence': [
    [
      'a trial records fatigue with a validated patient questionnaire and also measures a blood marker. which comparison most directly estimates whether participants felt better?',
      ['marker change between study arms', 'marker levels by survey response', 'survey completion by study arm', 'score changes between study arms'],
      3, 'patients reported the symptom directly. a marker needs evidence connecting it to the patient experience in the relevant setting.',
    ],
    [
      'a biomarker predicts later disability in untreated patients. a new intervention changes the marker. what additional evidence most directly supports using that change as a surrogate for benefit?',
      ['marker effects predict disability effects across trials', 'duplicate assays agree across laboratories', 'baseline levels predict untreated disability', 'marker changes precede functional improvement'],
      0, 'prognosis and treatment response are different questions. a strong baseline predictor can change during treatment without changing disability.',
    ],
    [
      'at week 12, events occurred in 6 of 100 controls and 4 of 100 treated participants. what are the absolute and relative risk reductions, respectively?',
      ['2 points and 50%', '2 points and 33.3%', '4 points and 66.7%', '6 points and 2%'],
      1, 'the difference is 6% − 4% = 2 percentage points. divide by the control risk of 6% to obtain a relative reduction of one third.',
    ],
    [
      'a trial counts the first urgent visit or death per person. 50 of 500 controls and 35 of 500 treated participants meet this endpoint. no breakdown is available. which finding follows?',
      ['urgent visits fell by 3 points', 'deaths fell by 30% relatively', 'composite risk fell by 3 points', 'both components fell by 15%'],
      2, 'the combined risk went from 10% to 7%. one component could even have risen while the other drove the decrease.',
    ],
    [
      'a trial records symptoms at baseline and week six only. half the participants improve by the second assessment. which sentence can the report defend?',
      ['half scored better at six weeks', 'half improved for six weeks', 'median time to relief was six weeks', 'half maintained relief through week six'],
      0, 'a pair of measurements supports a change between visits. neither the onset of relief nor its continuity between visits was observed.',
    ],
    [
      'a prespecified primary function test misses its threshold. one of 20 exploratory scales improves with an unadjusted p of 0.04. what conclusion about that scale is most defensible?',
      ['the scale establishes benefit on its own', 'the primary result rules out any benefit', 'the scale confirms the function endpoint', 'the result warrants an independent test'],
      3, 'the prespecified primary test missed. testing 20 exploratory scales creates many chances for a small p-value. the signal can motivate a separate confirmatory study.',
    ],
    [
      'a program requires safety review after any wording change. a translated risk guide passes the language check, then a sentence is simplified. which signoff covers release?',
      ['safety review of the original translation', 'safety review of the final wording', 'language review of the final wording', 'editorial approval of the simplified text'],
      1, 'both the review function and the exact version matter. the new wording was absent when the prior safety review took place.',
    ],
    [
      'an eight-week survey records improvement in 70 of 80 respondents from 100 enrolled. the other 20 have no recorded outcome. without assumptions about them, what are the tightest bounds for the enrolled group?',
      ['70% to 87.5%', '50% to 90%', '70% to 90%', '80% to 100%'],
      2, 'if none of the missing participants improved, 70 of 100 improved. if all did, 90 of 100 improved. 87.5% describes respondents.',
    ],
  ],
  'tech-trial-delivery': [
    [
      'a site expects 60 daily readings. it receives 63 uploads including 6 duplicate copies. three of the remaining readings are invalid. what share of expected readings is usable?',
      ['95%', '90%', '100%', '85%'],
      1, '63 − 6 − 3 = 54 valid unique readings. divide by the 60 expected observations.',
    ],
    [
      'the schedule calls for one reading per person per day for a week. eight finish the week. two others exit after day three and owe nothing thereafter. how many readings are due?',
      ['56', '60', '70', '62'],
      3, 'eight full weeks contribute 56 observations. the two shorter schedules add six. the protocol stops counting after exit.',
    ],
    [
      'a device log contains the scheduled reading. its upload queue still says pending. the central database is blank. where should the team investigate first?',
      ['device dispatch and server receipts', 'sensor activation and raw sampling', 'database joins and report filters', 'file deduplication after ingestion'],
      0, 'collection succeeded and the queue has yet to finish. check transmission and receiving logs before treating the observation as never collected.',
    ],
    [
      'the schedule allows one reading per local calendar day. a device at UTC−5 records at 23:50 and 00:10 across midnight. the batch uploads at 08:00 local time. how many daily slots do these satisfy?',
      ['one, by batch date', 'one, by UTC date', 'two, by site-local date', 'one, by elapsed time'],
      2, 'the readings fall on consecutive local dates. a UTC conversion places both on the later UTC date, and the single batch preserves both collection times.',
    ],
    [
      'one device records morning and evening sessions for six days. all sessions arrive, plus two identical retransmissions. an analyst keeps one row per device and date. what share of the 12 scheduled sessions will the resulting table show as complete?',
      ['50%', '85.7%', '100%', '116.7%'],
      0, 'six device-days yield six retained rows against 12 expected sessions. a session key would preserve both valid readings while removing resends.',
    ],
    [
      'a depot ships 30 kits. the site confirms 26, of which 3 are on hold and 5 others have been assigned. how many received kits are free to assign?',
      ['22', '23', '18', '21'],
      2, 'start with 26 confirmed receipts. subtract three held and five assigned. the four still in transit cannot enter available stock.',
    ],
    [
      'the depot expects receipts for 12 distinct kit IDs. the site logs 12 receipts for those IDs. just one ID appears twice, and every other reported ID appears once. what follows?',
      ['two IDs still lack receipts', 'one ID still lacks a receipt', 'one kit definitely went missing', 'all expected IDs have receipts'],
      1, '12 entries with one duplicate cover 11 distinct IDs. a missing receipt leaves the physical location uncertain.',
    ],
    [
      'a trial counts uploads received within 24 hours separately from eventual completeness. all 40 readings eventually arrive intact. eight arrived late. what should the dashboard show?',
      ['80% complete and 80% timely', '80% complete and 100% timely', '100% complete and 20% timely', '100% complete and 80% timely'],
      3, 'all 40 readings count for eventual completeness. only 32 of 40 met the arrival window. late and missing are separate statuses.',
    ],
  ],
  'industry-research-export': [
    [
      'a planned HIPAA Safe Harbor export drops names from columns. a sample note still contains a patient’s email address. which check failed?',
      ['scrubbing the column headings', 'checking geographic detail', 'screening free-text fields', 'checking coded identifiers'],
      2, 'the identifier matters wherever it appears. include narrative fields in the removal and verification process before releasing the file.',
    ],
    [
      'a covered pharmacy plans a HIPAA Safe Harbor export of adult visits. which field can it retain as listed for a 42-year-old, assuming no other identifying issue?',
      ['full admission date', 'admission month and year', 'admission month alone', 'admission year alone'],
      3, 'Safe Harbor generally permits the year of an individual’s visit. more specific calendar dates require different treatment. age over 89 adds a further restriction.',
    ],
    [
      'a research export needs a three-digit ZIP field under HIPAA Safe Harbor. the combined area for one prefix has exactly 20,000 people in current Census data. what goes in that field?',
      ['000', 'the original prefix', 'the full five-digit ZIP', 'the first two digits and zero'],
      0, 'the original three-digit prefix requires a combined population above 20,000. at the threshold or below, use 000 when keeping this field.',
    ],
    [
      'a Safe Harbor export groups older adults as “90+.” which pair of retained years still reveals that one person’s age exceeds 89?',
      ['visit 2025 and discharge 2025', 'birth 1928 and visit 2025', 'diagnosis 2010 and visit 2025', 'enrollment 1999 and visit 2025'],
      1, 'the birth and visit years together imply age 96 or 97. Safe Harbor also addresses dates that reveal ages above 89. the other pairs alone do not imply that age.',
    ],
    [
      'all listed identifiers are gone, but a covered entity knows a recipient can identify one patient from a rare event in a note. which step addresses the remaining Safe Harbor problem?',
      ['encrypt the transfer', 'obtain a confidentiality pledge', 'remove the revealing detail and reassess', 'replace the record’s internal code'],
      2, 'actual knowledge of identifiability blocks Safe Harbor even after the listed fields are removed. reassess the remaining information before release.',
    ],
    [
      'a covered entity is considering the HIPAA Expert Determination route for an export with precise service dates. what evidence best supports this route?',
      ['documented methods and a very small risk finding', 'a signed agreement governing a limited data set', 'scientific justification for exact service dates', 'a completed Safe Harbor checklist with a waiver'],
      0, 'a qualified expert must determine that identification risk is very small in context and document the methods and results. a limited data set follows a different route.',
    ],
    [
      'a covered pharmacy proposes a HIPAA limited data set for research. it retains visit dates and removes the required direct identifiers. which step belongs in that route?',
      ['obtain a de-identification opinion', 'strip dates down to the year', 'apply the Safe Harbor ZIP rule', 'secure a data use agreement'],
      3, 'a limited data set remains protected health information. the agreement controls permitted uses, recipients and safeguards. date retention alone does not make a data set eligible.',
    ],
    [
      'a research team requests four location and contact fields. which can remain under HIPAA limited data set identifier rules if needed for research?',
      ['the patient’s street address', 'the patient’s city', 'the patient’s mobile number', 'the patient’s email address'],
      1, 'the limited data set rules permit city information but exclude street addresses, telephone numbers and medical record numbers. check the purpose and agreement too.',
    ],
  ],
  'industry-safety-handoff': [
    [
      'a study requires one receipt per unique notice. 14 uploads include two confirmed retransmissions with no changes. ten distinct notices have matched receipts. how many still need one?',
      ['2', '4', '6', '12'],
      0, '14 uploads represent 12 distinct notices. ten are acknowledged, leaving two gaps. count matched notice IDs rather than messages.',
    ],
    [
      'a vendor resends notice K with a newly reported outcome. the study tracks each update within the original case. K already has a receipt for its initial version. which record closes the new handoff?',
      ['K v1 with a new send time', 'new case L with an initial receipt', 'K v2 with its own receipt', 'K v2 linked to the v1 receipt'],
      2, 'retain the original case ID and prove the safety team received the changed content. the original acknowledgment covers only what was sent then.',
    ],
    [
      'a trial only accepts confirmations from qualified safety reviewers. all notices have automated upload receipts. which new entry closes one of these handoffs?',
      ['gateway logged the notice number', 'assigned reviewer confirmed its ID', 'coordinator forwarded its ID', 'reviewer logged into the queue'],
      1, 'a receipt must connect the designated person’s action to that notice. a successful upload or login leaves that link unverified.',
    ],
    [
      'a sponsor delegates safety routing to a vendor. which review best tests whether exceptions reach the designated safety team?',
      ['audit routing rules against the contract', 'compare aggregate sends and receipts', 'trace flags through vendor dispatch', 'match flagged IDs to team receipts'],
      3, 'link individual exceptions across the handoff and inspect how gaps were resolved. sponsor oversight still matters when a vendor performs the task.',
    ],
    [
      'a study measures time from site awareness to team receipt. the site learns at 08:10 and uploads at 08:25. the team receives the notice at 08:50 and completes review at 09:05. elapsed time to receipt?',
      ['25 minutes', '40 minutes', '55 minutes', '15 minutes'],
      1, '08:10 to 08:50 is 40 minutes. starting at upload omits the site delay, while ending at review measures a later step.',
    ],
    [
      'the site sends four updates with keys A1, A2, B1 and C1. each version needs a distinct receipt. the team logs A1, B1, A1 and C1. which action correctly resolves the discrepancy?',
      ['request a fresh case ID for A1', 'link one A1 receipt to each A version', 'close all four by matching case IDs', 'verify receipt of A2 separately'],
      3, 'the second A1 is a repeat. equal log totals conceal a missing acknowledgment for the newer version of A.',
    ],
    [
      'during an outage the backup lead takes any notice without a team receipt. P has an upload confirmation only, Q has a team receipt, R has a pending retry. which go to backup?',
      ['P and R', 'R only', 'P only', 'Q and R'],
      0, 'an upload confirmation and a retry both fall short of a team receipt. Q has already reached the team.',
    ],
    [
      'a site reports 100 notices. all 100 have receipts, 93 have completed qualified reviews and 89 of those reviews met the local target. what share of all notices has a documented timely review?',
      ['93%', '95.7%', '89%', '100%'],
      2, '89 of the 100 notices have a completed timely review. using only the 93 completed reviews would omit all seven still pending.',
    ],
  ],
  'industry-claims-history': [
    [
      'the ledger shows Q7 paid, Q7 reversed, then Q7 paid again before cutoff. the dashboard counts distinct fill keys with a final paid status. what does this history contribute?',
      ['zero fills', 'one fill', 'two fills', 'three fills'],
      1, 'the resubmission restores paid status on the same key. two payment events still describe one qualifying fill.',
    ],
    [
      'a paid event occurs Friday. it reverses Monday. the report uses status as of each day’s close, with no backdating. what should Friday and Monday show for that key?',
      ['0 then 0', '0 then 1', '1 then 1', '1 then 0'],
      3, 'Friday’s snapshot precedes the reversal. Monday’s snapshot includes it. a historical snapshot and a later restatement can legitimately differ.',
    ],
    [
      'one person has three fill keys ending paid, paid and reversed. a second person has one paid key. what are the counts of people with a paid fill and final paid fills, respectively?',
      ['2 and 3', '3 and 3', '2 and 4', '1 and 2'],
      0, 'the first person contributes two paid fills, the other one. counting people collapses the first two fills to one person.',
    ],
    [
      'an extract has 100 initially paid fills. 18 later reverse, and 7 of those are paid again under their original keys. all others stay paid. how many distinct keys finish paid?',
      ['82', '107', '89', '75'],
      2, '100 − 18 + 7 = 89. resubmission restores seven of the reversed keys without creating new fills.',
    ],
    [
      'two status events for the same key share a timestamp. the paid event has sequence 58 and the reversal has 57. the reversal arrives last. the issuing system increments sequence with each change. which status applies?',
      ['reversed by arrival order', 'paid by event sequence', 'unresolved by timestamp', 'reversed by status priority'],
      1, 'the source sequence breaks the time tie. file arrival can change during transfer. event 58 supersedes 57.',
    ],
    [
      'of 600 final paid claims, 480 match confirmed pickups. the pickup log has 500 entries including cash purchases. which estimate measures how often a final paid claim corresponds to confirmed pickup?',
      ['480 ÷ 500', '500 ÷ 600', '480 ÷ 620', '480 ÷ 600'],
      3, 'start with the paid claims and count matched pickups within them. 480 ÷ 500 asks the reverse question.',
    ],
    [
      'two plans use fill key 014 for unrelated fills. a person can use both plans on the same date. each plan guarantees unique fill keys only within its own feed. which grouping reliably preserves both histories?',
      ['plan and fill key', 'fill key and service date', 'plan and prescription date', 'fill key and patient'],
      0, 'the plan defines the key’s scope. grouping on 014 alone would splice unrelated transactions into one history.',
    ],
    [
      'in a sample, 80 of 100 final paid keys have confirmed pickups, 12 have documented returns and 8 lack pickup records. what is the highest possible pickup rate if only those 8 are uncertain?',
      ['80%', '87.0%', '88%', '92%'],
      2, 'at most 80 + 8 = 88 of 100 were picked up. dropping the unknowns gives 80/92, a different calculation that does not bound the full group.',
    ],
  ],
  'industry-launch-gates': [
    [
      'a launch requires a current contract and certification at the same site. 20 have contracts, 18 have certification and 15 have both. among sites with at least one credential, what share can launch?',
      ['15 of 20', '18 of 23', '15 of 23', '15 of 38'],
      2, '20 + 18 − 15 = 23 distinct sites with at least one credential. only the 15 in the overlap meet both requirements. adding the two lists without removing the overlap counts those sites twice.',
    ],
    [
      'a chain has a national supply contract. two branches share a billing address and a pharmacist. this program certifies locations individually. which evidence covers the new branch?',
      ['active certificate for its site ID', 'certificate for the billing address', 'the pharmacist’s training record', 'active account for the chain'],
      0, 'a branch needs its own entry. a shared professional, address or contracting entity can span locations with different certification status.',
    ],
    [
      'certification must be active on the service date. a renewal is filed Thursday, the old certificate runs through Friday and the new one starts Tuesday. which visits qualify under an active contract?',
      ['Friday and Monday', 'Monday and Tuesday', 'Friday through Tuesday', 'Friday and Tuesday'],
      3, 'the filed application leaves a gap from Saturday through Monday. check the effective interval covering each service date.',
    ],
    [
      'a pharmacy joins a distribution network. a product requires separate REMS certification. no certification record accompanies the network entry. which status can the analyst assign?',
      ['both conditions met', 'network met, REMS unknown', 'network met, REMS failed', 'REMS met, network pending'],
      1, 'the network entry establishes a commercial relationship. missing evidence of certification leaves that condition unresolved.',
    ],
    [
      'the launch team requires one authorized site ID on both ledgers. the network lists site 42. the certificate lists site 24 with the same street address. what should happen before activation?',
      ['merge by street address and product', 'retain the latest effective site ID', 'resolve IDs with both owners', 'join by clinic name and location'],
      2, 'a shared address can house different sites. reconcile the identity mismatch before joining approvals.',
    ],
    [
      'in a fictional program, the product REMS requires certification of prescribing clinicians. the supply contract separately requires pharmacy training. the distributor waives that training next month. which requirement remains under the REMS?',
      ['prescriber certification', 'pharmacy training', 'both requirements', 'pharmacy certification'],
      0, 'the product-specific REMS defines its own conditions. keep the distributor’s training requirement visible as a separate contractual check.',
    ],
    [
      'a network has 40 sites. five lack a contract and six lack certification. two lack both. how many satisfy both requirements?',
      ['29', '31', '33', '35'],
      1, 'five plus six minus two gives nine sites missing at least one requirement. subtract nine from 40.',
    ],
    [
      'the commercial roster refreshed today, but the certification file predates a known suspension. the alert omits the affected site ID. which check best establishes who can still launch?',
      ['reconcile active contract dates by site', 'compare roster totals with the old file', 'refresh only the newly added branches', 'check current program status for every site'],
      3, 'a previous match can go stale. identify the affected site from the authoritative program record and apply the decision as of release.',
    ],
  ],
  'industry-lookback': [
    [
      'a study requires no prior qualifying claim on days −90 through −1 inclusive before day 0. all data are complete. the only prior claim is on day −90 and qualifies. how does it affect eligibility?',
      ['it precedes the window', 'it excludes this start', 'it ends observation early', 'it replaces the index date'],
      1, 'the first day is included. an event on day −91 would fall outside this window.',
    ],
    [
      'the study requires 60 complete prior days in both feeds. enrollment spans all 60, pharmacy has all 60 and medical lacks a week. no prior claim appears. which status fits?',
      ['prior use observed', 'clean start observed', 'coverage interrupted', 'history incomplete'],
      3, 'coverage and data availability are separate conditions. a missing feed leaves uncertainty about prior administrations despite continuous enrollment.',
    ],
    [
      'a record has 150 complete prior days. the only earlier qualifying claim is on day −75. which clean windows does it pass when both end on day −1?',
      ['60 days only', '90 days only', 'both 60 and 90 days', 'neither 60 nor 90 days'],
      0, 'the claim lies inside the 90-day window but outside the 60-day window. a shorter definition can include more repeat users.',
    ],
    [
      'of 120 potential starts, 20 lack continuous coverage. among the 100 remaining, ten lack a complete feed and 15 of the fully observed records show prior use. how many meet a clean-window rule?',
      ['85', '90', '75', '105'],
      2, 'remove each disjoint group in order. 120 − 20 − 10 − 15 leaves 75 observed starts without prior use.',
    ],
    [
      'a study flags the first paid claim after 180 fully observed days without one. a participant has a paid claim 14 months earlier. how should the team describe the new claim?',
      ['first recorded use on file', 'continuation within the window', 'restart after 180 days off therapy', 'start under the claims rule'],
      3, 'a claim 14 months ago lies outside the window. the gap in claims establishes eligibility under this definition without proving a gap in medication use.',
    ],
    [
      'a study requires uninterrupted coverage from day −30 through −1. a person has coverage on −31 through −17 and −15 through −1. what is missing?',
      ['two days at the start', 'one day inside the window', 'one day at the end', 'nothing, the periods total 30 days'],
      1, 'day −16 is uncovered. day −31 adds to the sum but falls outside the required period. continuity depends on the dates.',
    ],
    [
      'the study counts final paid claims only. one prior fill is reversed and never replaced. a different prior fill reverses and is paid again by cutoff. how many prior fills count?',
      ['0', '2', '1', '3'],
      2, 'follow each key through cutoff. the canceled fill contributes zero and the successful resubmission contributes one.',
    ],
    [
      'extending a clean window from 90 to 180 days removes 40 starts. 25 lack enough history, 20 show older use and five have both issues. how many were lost to incomplete history alone?',
      ['20', '25', '15', '5'],
      0, 'subtract the five overlapping exclusions from the 25 with incomplete history. assigning all 25 to missing data would include five with known older use.',
    ],
  ],
} as const;
