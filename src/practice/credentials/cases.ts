import { q, series } from './engine.ts';
import { eu, privacy, eeoc, rmf, measure } from './references.ts';

// Three decisions per case. Each decision stands on the vignette alone.
export const cases = [
  series(
    'A benefits plan uses predicted spending to select members for a fixed number of outreach calls. The stated aim is to reduce preventable deterioration. Spending predictions are equally accurate in two regions. At the same predicted spending, members in the rural region have more untreated conditions. Interviews identify barriers to seeing a clinician.',
    q(
      'I.A',
      'the proxy for need',
      'fairness',
      'Which problem best explains why the plan could meet its technical target while failing its stated aim?',
      'The measured target reflects access to care as well as underlying need.',
      [
        'The score systematically underpredicts claims spending in the rural region.',
        'The facts do not establish a regional spending error. People may spend less than their clinical need suggests because they face barriers to care.',
      ],
      [
        'The referral threshold differs by region even at the same predicted spending.',
        'Even an identical threshold could disadvantage members whose spending understates their need. No separate cutoff is described.',
      ],
      [
        'The rural input distribution has shifted since the model entered service.',
        'Drift requires a comparison across time. This case compares two regions at a given predicted spending level.',
      ],
      'Spending can be measured accurately yet represent need differently across groups. The facts establish a proxy problem. They give no evidence of a new distribution or different thresholds.',
      measure,
    ),
    q(
      'III.A',
      'incremental benefit',
      'design-build',
      'The plan can randomize offers of outreach in a pilot. It wants to know which members will benefit most from a call. Which analysis most directly supports that choice?',
      'Compare outcomes for randomized outreach offers and usual care within each baseline risk band.',
      [
        'Rank members by predicted deterioration without outreach and compare the top band with other bands.',
        'High baseline risk tells you who may deteriorate. It does not establish whose outcome would change because of an offer.',
      ],
      [
        'Within each band, compare people who answer the phone with those who decline to participate.',
        'People who answer may have different access or motivation. Comparing them with decliners loses the advantage of randomized assignment.',
      ],
      [
        'Estimate post-call improvement among members who chose to complete the entire intervention.',
        'Completers are a selected group. Improvement could reflect recovery over time or other care in the absence of a call.',
      ],
      'Risk and benefit differ. Comparing randomized offers within pre-intervention groups estimates the effect of the offer while preserving allocation. Conditioning on participation reintroduces selection.',
      measure,
    ),
    q(
      'IV.C',
      'monitoring the whole pathway',
      'deploy-controls',
      'After rollout, the plan wants an early warning that the selection system is again overlooking members with unmet need. Which measure gives the best evidence?',
      'Selection rates in independently sampled high-need groups in each region',
      [
        'The share of completed calls that led to a new referral in each region',
        'Looking only at completed calls excludes everyone overlooked by selection or never reached. That is the group the plan needs to observe.',
      ],
      [
        'The regional difference in mean prediction error for next quarter’s spending',
        'The spending forecasts can remain excellent even when spending misses unmet need. This would monitor the old proxy again.',
      ],
      [
        'The number of members contacted per thousand eligible members by region',
        'Equal numbers of calls per thousand can conceal very different success rates in reaching the people with the greatest need.',
      ],
      'To detect omissions you need a denominator that includes the overlooked. Call outcomes exclude them, and equal contact rates can conceal different levels of need.',
      measure,
    ),
  ),
  series(
    'A staffing company licenses a résumé ranking service. For EU clients it evaluates candidates’ personal attributes and creates a shortlist. A recruiter sees the ranking before choosing whom to interview. For a US client a validation study finds that one criterion disproportionately excludes a protected group. The criterion is job-related and consistent with business necessity.',
    q(
      'II.C',
      'Annex III exception',
      'ai-act-risk',
      'Assume the EU use falls within Annex III recruitment and constitutes profiling of natural persons. Which fact is decisive under the Article 6(3) exception?',
      'Profiling prevents reliance on the exception for this Annex III use.',
      [
        'A recruiter’s final choice makes the scoring a preparatory activity.',
        'A later human decision does not cancel the explicit profiling condition for this Annex III system.',
      ],
      [
        'Ranking without issuing rejections brings the service within the exception.',
        'Producing a shortlist can affect access to an interview. The profiling provision still applies even without a final rejection.',
      ],
      [
        'Client ownership of the interview criteria moves the service outside Annex III.',
        'Who owns the criteria may matter for responsibilities. It does not change the stated recruitment purpose or profiling activity.',
      ],
      'The profiling proviso blocks this exception for an Annex III system. Retaining human involvement matters for other rules but cannot erase the proviso.',
      eu(6),
    ),
    q(
      'II.B',
      'alternatives in selection',
      'existing-laws',
      'Under the US Title VII disparate-impact framework, which additional finding would most directly challenge continued use despite the validation study?',
      'The employer refused an equally effective alternative that reduces the disparity.',
      [
        'The supplier had no demographic fields in the training set used for validation.',
        'Disparities can arise through proxies or selection rules even without demographic inputs. Missing demographic fields do not establish a safer alternative.',
      ],
      [
        'Applicants had no opportunity to explain gaps in their employment records.',
        'An opportunity to explain gaps may improve the process. The facts do not show it is equally effective and less discriminatory.',
      ],
      [
        'The scoring formula used variables correlated with other successful job tests.',
        'Correlation may support validity. The key remaining issue is whether another practice could meet the business need with less disparity.',
      ],
      'A showing of job relevance and necessity does not end the inquiry. An effective, less discriminatory alternative that the employer refuses can still matter.',
      eeoc,
    ),
    q(
      'IV.C',
      'automation bias',
      'deploy-controls',
      'To test whether seeing the ranking anchors recruiters, which audit would best isolate its effect on their judgments?',
      'Randomize when recruiters see rankings and compare judgments on matched cases.',
      [
        'Measure agreement between recruiters and rankings during a typical hiring cycle.',
        'Recruiters might agree because both assess the same qualifications. Agreement alone cannot separate shared evidence from anchoring.',
      ],
      [
        'Compare hires’ job performance across teams with different override rates.',
        'Hiring outcomes vary with applicant pools and team practice. Only hired people have performance records, further limiting the comparison.',
      ],
      [
        'Survey recruiters on how often they consult the full application before deciding.',
        'Recruiters may read every application and still be anchored by the first score they saw. Self-report cannot isolate that influence.',
      ],
      'Varying score exposure isolates its contribution. Agreement could simply reflect good predictions. Override rates also depend on case mix, and self-reports measure perceptions.',
      measure,
    ),
  ),
  series(
    'A software firm processes support tickets for several European retailers under their instructions. It now wants to pool ticket text to train a classifier that it will market independently. Each ticket is split into message fragments before random assignment to training and testing. Retailers must be able to demonstrate what happens to their data after termination.',
    q(
      'II.A',
      'new processing purposes',
      'privacy-ops',
      'The software firm independently determines the purpose and essential means of the pooled training. What is its GDPR role for that operation?',
      'An independent controller for the new training operation',
      [
        'A processor under the original support contract',
        'The support contract describes processing under instruction. The firm independently sets a new commercial purpose for the pooled training.',
      ],
      [
        'A joint controller with every contributing retailer by virtue of supply',
        'Supplying material alone does not establish joint determination of the new purpose and essential means.',
      ],
      [
        'A subprocessor for the buyers of the future classifier',
        'The future buyers have not instructed this firm to train on their behalf. It is creating the classifier for its own market.',
      ],
      'Role follows the facts of each processing activity. Article 28(10) treats a processor that determines purposes and means as controller for that processing. That classification does not authorize the use.',
      privacy,
    ),
    q(
      'III.B',
      'unit of independence',
      'test-types',
      'To estimate accuracy on wholly new tickets from these same retailers, which change most directly addresses an optimistic evaluation?',
      'Allocate complete tickets to partitions so their fragments always stay together.',
      [
        'Balance the number of fragments per retailer after random allocation.',
        'Equal retailer totals still allow fragments of one conversation to appear on both sides. The test could reward recognizing that ticket.',
      ],
      [
        'Remove exact duplicate fragments before creating the original partitions.',
        'Related messages may paraphrase one another or share names and context. Exact deduplication leaves those connections intact.',
      ],
      [
        'Estimate the variance of accuracy across several random fragment splits.',
        'Repeating the same fragment-level split can yield precise estimates of a systematically optimistic result.',
      ],
      'Related fragments share ticket-specific clues even when no text is identical. Grouping by ticket matches the intended unit of generalization. Repeated splits can reproduce the same bias.',
      measure,
    ),
    q(
      'IV.B',
      'contract exit',
      'vendor-assess',
      'Which term best addresses the retailers’ need for verifiable exit while avoiding a promise that deleting source text automatically removes model influence?',
      'Require verified disposition of every ticket copy and derivative down to the model version.',
      [
        'Renew the confidentiality and access controls for retained data after the service ends.',
        'Confidentiality can reduce exposure while leaving copies and derivatives in storage. The retailer still lacks an account of their disposition.',
      ],
      [
        'Require a signed purge certificate covering production tables, indexes and active replicas.',
        'This certificate addresses active databases. It omits backup copies and any distinct treatment required for trained artifacts.',
      ],
      [
        'Provide the retailer with a complete export of its ticket history before revoking access.',
        'Returning a copy gives the retailer access to its records. It provides no evidence about copies remaining with the supplier.',
      ],
      'An artifact-specific schedule can state what is removed, retained or replaced, by whom and with what evidence. A database deletion certificate covers just one layer.',
      rmf,
    ),
  ),
  series(
    'A publisher’s writing assistant answers questions from licensed manuals. After a release, citations still open but point to sections that no longer support the answer. The release changed both the document index and the generator. The content team also plans to let the assistant issue credits to subscribers without further approval.',
    q(
      'IV.A',
      'evidence retrieval',
      'deploy-choices',
      'Which observation most clearly locates a failure in generation rather than retrieval?',
      'The supplied passage states the opposite of the answer generated from it.',
      [
        'The correct passage appears at rank 14, below the context cutoff of ten.',
        'Rank 14 falls outside the ten supplied passages. The generator never received the evidence, so retrieval is implicated.',
      ],
      [
        'The source was updated after the last scheduled refresh of the document index.',
        'An index that predates the correction can return obsolete text. The generator could follow that stale passage faithfully.',
      ],
      [
        'The search query lost the product edition during its normalization step.',
        'Dropping the edition changes which passage the search can find before the generator receives its context.',
      ],
      'Inspect the evidence actually supplied to the model. A contradiction of correct context implicates its use in generation. A retrieval result outside the context is never seen by the generator.',
      measure,
    ),
    q(
      'III.C',
      'release attribution',
      'release-readiness',
      'Which investigation best distinguishes a generator regression from an index regression and detects a possible interaction?',
      'Replay the same queries across all four old and new index–generator combinations.',
      [
        'Replay current queries on the last release and compare its aggregate support rate.',
        'Comparing the two complete releases changes both components together. The difference cannot identify which change caused it.',
      ],
      [
        'Compare cases with working citations and broken citations from the new release.',
        'A link can open successfully yet provide contradictory evidence. A working link says little about either component’s contribution.',
      ],
      [
        'Restore the prior index, then inspect a new sample of queries from the next day.',
        'A different day introduces a new query mix. A single rollback also leaves the other old/new pairing untested.',
      ],
      'A crossed comparison holds the questions fixed and varies both components independently. Comparing complete releases can show that something changed without identifying the cause.',
      measure,
    ),
    q(
      'I.C',
      'authority to act',
      'policies-training',
      'Which policy change most directly addresses the additional exposure from granting the assistant credit-issuing authority?',
      'Check the authority to issue or reverse credits within defined limits before launch.',
      [
        'Require a higher citation-support threshold for responses that discuss subscriber refunds.',
        'Better citations can improve an explanation of a refund. They cannot prevent the wrong account from receiving a credit.',
      ],
      [
        'Add refund language to the review of licensed materials used to update the index.',
        'Document review may improve the policy information supplied to the assistant. It cannot constrain what the payment interface will execute.',
      ],
      [
        'Require reports of refund value by support channel, customer group and territory.',
        'Aggregated reports can reveal a trend after money has moved. They cannot enforce an individual transaction limit or reverse a mistake.',
      ],
      'Generating an answer and executing a transaction carry different consequences. Authorization, limits and recovery govern the new power. Better text alone does not constrain it.',
      rmf,
    ),
  ),
  series(
    'A small manufacturer buys a defect detector for three plants. The quality director owns the process, the vendor updates the model, and only local supervisors can stop the line. One plant uses a different camera. A central committee meets quarterly. A missed defect could force a recall.',
    q(
      'I.B',
      'local response authority',
      'program-fit',
      'Which arrangement best preserves central accountability while allowing a timely response to a suspected cluster of missed defects?',
      'Set central escalation criteria and authorize local stops with a named restart approver.',
      [
        'Assign the quality director each stop decision and require immediate notification from all sites.',
        'Requiring approval from a distant director adds delay when only the supervisor can stop the line. Central criteria can preserve oversight without that delay.',
      ],
      [
        'Allow the vendor to approve a stop once the alert is confirmed as a model defect.',
        'A cluster could arise from lighting or camera alignment. Waiting for proof of a model defect exposes the plant to avoidable losses.',
      ],
      [
        'Let each site choose its thresholds and submit a consolidated report at the next meeting.',
        'Uncoordinated thresholds and quarterly reporting can let the same defect pattern recur at another plant before anyone connects it.',
      ],
      'The plant must be able to act before causation is clear. Common triggers and restart authority preserve oversight without routing every urgent decision through a remote gate.',
      rmf,
    ),
    q(
      'II.D',
      'NIST functions',
      'nist-playbook',
      'The committee has quantified the camera risk. It now chooses to fund replacement at one plant and accept a smaller residual risk elsewhere. Which NIST AI RMF function best describes this step?',
      'Manage',
      [
        'Govern',
        'Govern sets roles, policy and risk tolerance. This committee is applying those rules to decide how to treat a specific risk.',
      ],
      [
        'Map',
        'Map would identify the plant context and the camera as a source of exposure. The committee already knows both.',
      ],
      [
        'Measure',
        'Measure would quantify how much the camera affects performance. That work has already been completed.',
      ],
      'Prioritizing responses and allocating resources to identified risks is Manage. Govern sets the decision structure. Map establishes context and Measure characterizes the risk.',
      rmf,
    ),
    q(
      'IV.B',
      'use-specific evidence',
      'vendor-assess',
      'The vendor’s aggregate sensitivity meets target. What evidence would most directly support accepting the detector at the plant with the different camera?',
      'A local study on that camera with adjudicated defects and uncertainty by severity',
      [
        'A larger pooled validation with narrow confidence intervals across the original plants',
        'More observations from the old cameras reduce uncertainty for those cameras. They cannot establish performance under the new imaging conditions.',
      ],
      [
        'A third-party audit of the vendor’s process for verifying new manufacturing customers',
        'A supplier’s onboarding process can be sound even if the detector misses a critical defect at this plant.',
      ],
      [
        'A signed model card reporting the original training data and overall defect distribution',
        'A model card can reveal a coverage gap in the training set. It cannot quantify local sensitivity for serious defects.',
      ],
      'Performance on the target hardware and consequential defect types is the open question. Larger samples from other cameras can precisely estimate the wrong operating conditions.',
      measure,
    ),
  ),
  series(
    'A railway predicts failures in the next 48 hours. An alarm triggers an inspection. Missing a failure costs 40 times as much as an unnecessary inspection. The validation set artificially contains equal numbers of failures and nonfailures. After a firmware update at two depots, alarms there triple. Verified failure labels arrive a month later.',
    q(
      'III.A',
      'asymmetric loss',
      'design-build',
      'Assume deployment probabilities are calibrated, costs are fixed and correct decisions have zero cost. Above approximately what predicted failure probability does inspection minimize expected cost?',
      '2.44%',
      [
        '5.00%',
        'At 5% the expected cost of skipping is already 40 × 0.05 = 2, versus 0.95 for inspecting. The crossover happens earlier.',
      ],
      [
        '40.00%',
        'Forty is the cost multiplier. As the cost of a miss increases the threshold for taking preventive action falls.',
      ],
      [
        '97.56%',
        '40 ÷ 41 is the complementary probability of no failure at the boundary. The question asks for the probability of failure.',
      ],
      'Compare the loss of missing a failure, 40p, with the loss of inspecting a nonfailure, 1 − p. They cross at 1/41. The reciprocal 40/41 applies to the opposite error costs.',
      measure,
    ),
    q(
      'III.B',
      'evaluation sampling',
      'lifecycle',
      'Conditional on the true label, validation cases were randomly sampled. Which estimate can most defensibly be transferred to a much lower-prevalence fleet without adjusting for prevalence, assuming the same within-class distributions and threshold?',
      'The fraction of actual failures detected',
      [
        'The fraction of alerts identifying a failure',
        'Precision conditions on being flagged. A smaller share of actual failures means false alarms can make up a larger share of the alerts.',
      ],
      [
        'The number of inspections per thousand journeys',
        'The inspection rate combines true detections and false alarms weighted by how common each class is. Those weights change in the fleet.',
      ],
      [
        'The probability of no failure after a negative prediction',
        'The fraction of negative predictions that are truly safe depends on the underlying rate of failure, even when sensitivity is fixed.',
      ],
      'Sensitivity conditions on actual failures. Positive and negative predictive values, and the population alert rate, depend on the mix of failures and nonfailures.',
      measure,
    ),
    q(
      'III.C',
      'unlabeled change',
      'monitoring',
      'Which immediate investigation would best distinguish a measurement change from a change in physical conditions without waiting for the labels?',
      'Compare paired readings under both firmware versions on identical sensor inputs.',
      [
        'Re-estimate the optimal decision threshold using the new weekly alert rate.',
        'A shift in alert volume can arise from several different causes. A new threshold could conceal a firmware error.',
      ],
      [
        'Compare predictions at updated depots with those at the most similar unchanged depots.',
        'Similar depots may still differ in workload or environmental conditions. A paired test removes these physical differences.',
      ],
      [
        'Ask inspectors to assess a sample of newly alerted trains for physical damage.',
        'Inspecting only alerted trains can confirm some defects but leaves the sensor and physical-condition explanations entangled.',
      ],
      'Paired replay changes only the firmware. Comparison depots can differ in conditions. Inspecting alerts is useful for safety but gives no corresponding output under the previous firmware.',
      measure,
    ),
  ),
  series(
    'An EU bank will deploy a vendor’s high-risk system to evaluate the creditworthiness of natural persons under Annex III point 5(b). It is not a fraud detector. The bank has a GDPR data protection impact assessment. It proposes issuing decisions without intervention, relying on contractual necessity. Assume the cited EU provisions apply.',
    q(
      'II.C',
      'complementary impact assessments',
      'impact-docs',
      'How should the bank address Article 27 of the EU AI Act?',
      'Reuse overlapping privacy findings and assess the remaining fundamental rights impacts before deployment.',
      [
        'Obtain the provider’s conformity documentation and file it instead of conducting a bank-specific rights assessment.',
        'A provider’s conformity work covers the supplied system. The bank still needs to examine its own use and the people affected by it.',
      ],
      [
        'Rely on the completed privacy assessment because private banks fall outside the assessment obligation.',
        'Article 27 specifically reaches the listed creditworthiness use. The existing privacy analysis may cover part of the work, leaving other rights to assess.',
      ],
      [
        'Complete a fundamental rights assessment after the first operational review using the observed rejection rates.',
        'Observed rejection rates can inform monitoring. Waiting for them would miss the required assessment before the first deployment.',
      ],
      'Article 27 specifically reaches these creditworthiness deployers. A GDPR assessment can supply overlapping work. The bank must address remaining rights impacts before first deployment.',
      eu(27),
    ),
    q(
      'II.A',
      'contesting automated decisions',
      'gdpr',
      'Assume the bank demonstrates necessity under GDPR Article 22(2)(a). Which bundle directly addresses the minimum protections in paragraph 3?',
      'Access to human intervention, an opportunity to express a view and a way to challenge the decision',
      [
        'An explanation of the risk band, publication of the main variables and independent annual validation',
        'Transparency and validation may improve accountability. They leave the applicant without a guaranteed route to have a person reconsider this decision.',
      ],
      [
        'Explicit consent, withdrawal without penalty and portability of the application to another bank',
        'Consent is a different possible basis. The problem already establishes contractual necessity and asks which safeguards follow.',
      ],
      [
        'Notice of processing, a copy of the applicant’s records and access to the supervisory authority',
        'Access to personal data and regulatory complaint channels can be useful. The minimum set also requires a chance to express a view and contest the outcome.',
      ],
      'Contractual necessity is a possible exception, not the end of the analysis. Paragraph 3 protects a person’s ability to obtain human intervention, present their position and contest the decision.',
      privacy,
    ),
    q(
      'I.B',
      'oversight competence',
      'policies-training',
      'What exercise would most directly establish that the bank’s appeal reviewers can provide effective intervention?',
      'Check whether reviewers detect plausible errors in denials and document justified reversals.',
      [
        'Test reviewers on the model card and verify they can identify every field supplied to the model.',
        'Knowing the input fields tests familiarity. A reviewer could list all of them and still miss an unjust denial.',
      ],
      [
        'Compare monthly reviewer agreement rates with the vendor’s reference decisions.',
        'Agreement can be high when both reviewers and the system repeat the same error. Test for appropriate disagreement in known cases.',
      ],
      [
        'Require each reviewer to shadow an experienced analyst until their response times converge.',
        'Similar response times show comparable speed. They cannot establish whether anyone spotted an error or could reverse a decision.',
      ],
      'Effective review depends on recognizing a failure and having the ability to change its consequence. Agreement with the original system is a poor measure when that system is wrong.',
      rmf,
    ),
  ),
  series(
    'A transit kiosk transcribes speech and looks up fare rules. Audio cannot leave the device. Every kiosk must work through two-hour network outages. The vendor’s new accent model improves global accuracy, but a community group reports more incorrect senior fare quotes in one language. The system logs separate transcripts and rule lookups.',
    q(
      'IV.A',
      'offline operation',
      'deploy-choices',
      'Which design best satisfies both constraints while retaining a way to refresh fare rules?',
      'On-device speech inference and a verified local copy of a versioned fare table',
      [
        'On-device speech inference and requests for current fares from a private endpoint',
        'The speech step stays local, but a private endpoint still becomes unreachable during an outage. The kiosk would lose fare information.',
      ],
      [
        'Regional inference on encrypted audio with local caching of recent fare quotes',
        'Encryption protects data in transit. It still sends audio off the device, and recent fare quotes may omit a new trip.',
      ],
      [
        'Cloud speech inference with deletion after transcription and a locally stored fare table',
        'Later deletion cannot undo the transfer off the device. Remote speech processing also depends on the unavailable network.',
      ],
      'Local processing addresses the audio restriction. An independently refreshable local table still serves unseen routes when connectivity drops. Encryption does not keep audio on the device.',
      rmf,
    ),
    q(
      'III.C',
      'component testing',
      'test-types',
      'Which test best separates an accent-model regression from a defect in the fare lookup?',
      'Replay identical audio on both versions and test the lookup step with verified transcripts.',
      [
        'Compare the two versions’ overall word error rates on a balanced multilingual speech corpus.',
        'A favorable average can conceal rare mistakes in words that decide senior eligibility. The test also leaves the lookup step untouched.',
      ],
      [
        'Compare logs for senior fares with the most frequent full-fare queries in that language.',
        'Senior and full-fare requests can differ in both wording and applicable rules. The comparison does not isolate either component.',
      ],
      [
        'Ask speakers to rate the accuracy of complete kiosk interactions before and after the upgrade.',
        'User ratings capture the combined experience. A bad rating cannot distinguish misheard speech from a rule applied incorrectly.',
      ],
      'A fixed recording isolates the speech change and a known transcript bypasses speech to test downstream logic. Whole-system ratings and average word errors do not isolate the fault.',
      measure,
    ),
    q(
      'IV.C',
      'localized containment',
      'deploy-controls',
      'The language-specific regression is confirmed. A tested previous version remains approved for that language, and the other language packs operate independently. Which response most directly limits harm while preserving access?',
      'Revert that language pack and check fare accuracy for new and potentially affected past trips.',
      [
        'Keep the pack active with a translated warning and give senior customers a correction process.',
        'A warning shifts detection and correction to passengers while a tested, approved fallback is available.',
      ],
      [
        'Suspend every kiosk language until the vendor demonstrates a higher global accuracy score.',
        'A global pause withdraws working services and a better average might still conceal the language-specific problem.',
      ],
      [
        'Raise the speech-confidence cutoff across all languages and compare the new rejection rates.',
        'A higher threshold can reject more speakers in every language. High-confidence recognition errors could still produce the same wrong fare.',
      ],
      'The tested local fallback directly addresses the affected population without withdrawing other access. Retrospective review addresses prior effects. A warning leaves the known failure active.',
      rmf,
    ),
  ),
  series(
    'A college uses an advisory model to prioritize tutoring. Staff gradually begin using a low priority score to decline scholarship applications. A student organization finds that peer mentoring groups lose members because students now avoid courses labeled difficult. No transcript has changed. The college is redesigning the system.',
    q(
      'I.A',
      'levels of harm',
      'ai-types',
      'Which finding most clearly illustrates a broader effect that an audit limited to individual prediction accuracy would miss?',
      'The erosion of peer learning networks as course choices change',
      [
        'The rate of low-priority scores among students who later failed',
        'This measures how often individual outcomes were missed. An accuracy audit can already capture those mistakes.',
      ],
      [
        'The calibration error for students entering by transfer',
        'Calibration examines how well predicted probabilities match outcomes for a subgroup. It leaves the health of the peer network unmeasured.',
      ],
      [
        'The proportion of incorrect individual course labels',
        'Incorrect labels are direct prediction errors. The peer network could erode even if each label was perfectly accurate.',
      ],
      'Loss of a social support network is a collective, indirect effect. Individual-level accuracy and error rates may remain stable as behavior changes.',
      measure,
    ),
    q(
      'I.C',
      'reuse controls',
      'policies-training',
      'Which policy provision would most directly prevent the scholarship use recurring unnoticed?',
      'Record permitted decisions and require approval before a score enters another decision process.',
      [
        'Require tutoring advisers to recertify the model’s original improvement target each semester.',
        'Recertifying the original goal checks the tutoring program. It gives the team no way to detect another office’s new use.',
      ],
      [
        'Replace numerical scores with three broad priority bands and distribute the same report.',
        'A category can be reused just as easily as a number. The underlying authorization problem survives the format change.',
      ],
      [
        'Require the scholarship office to publish a single threshold for each year of study.',
        'A published threshold standardizes the scholarship decision without establishing that this score should be used for scholarships at all.',
      ],
      'An approved score can be inappropriate in a new context. Purpose-bound access, review of new decision paths and enforceable use limits address reuse independently of score format.',
      rmf,
    ),
    q(
      'III.A',
      'testing assumptions',
      'design-build',
      'The redesign team proposes hiding the difficulty label. Which pilot most directly tests whether the display itself contributes to avoidance?',
      'Compare enrollment for equivalent lists with label visibility assigned at random.',
      [
        'Survey students who dropped difficult courses about their reasons for leaving.',
        'Students deterred from enrolling would never appear among those who dropped the course. The survey also lacks a comparison condition.',
      ],
      [
        'Compare current enrollment with the years before the tutoring program launched.',
        'Enrollment can change with instructors, course offerings and the economy across years. Visibility is not isolated.',
      ],
      [
        'Compare label accuracy across students exposed to different tutoring schedules.',
        'Accurate labels can influence behavior too. This experiment varies tutoring schedules rather than whether the label appears.',
      ],
      'Randomizing the display holds the underlying course information constant. A historical comparison mixes the label with other changes in the program.',
      measure,
    ),
  ),
  series(
    'A retailer licenses a forecasting model that sends suggested orders to a warehouse. Stores can override suggestions. A proposed retraining pipeline treats final orders as demand. In a pilot, managers learn that larger submitted orders win a greater share of limited inventory, and the volume of final orders rises sharply.',
    q(
      'IV.B',
      'rights to reuse',
      'vendor-assess',
      'The license permits internal inference but is silent on adapting the vendor’s weights. The retailer owns the order records. Which unresolved issue is most relevant before adapting the model?',
      'Whether the license covers operational use of a version with modified weights',
      [
        'Whether the retailer can change order quantities without notifying the vendor',
        'Operational permission to override an order says little about the rights to alter the supplier’s trained model.',
      ],
      [
        'Whether the provider retains title to the application that displays forecasts',
        'Ownership of the display application is separate from the license covering adaptation of model weights.',
      ],
      [
        'Whether a store’s override counts as acceptance under the supply agreement',
        'Contractual acceptance of an order affects the transaction. It cannot grant a right to adapt the underlying model.',
      ],
      'Rights in business data do not establish rights in licensed model weights. The relevant boundary is permission for adaptation and subsequent use.',
      rmf,
    ),
    q(
      'IV.C',
      'strategic responses',
      'monitoring',
      'Which pattern is the strongest evidence of strategic use of the allocation rule rather than genuine demand growth?',
      'Orders jump at the allocation incentive boundary despite stable uncensored sales nearby.',
      [
        'Forecast errors grow more variable in stores that carry a larger range of seasonal products.',
        'Seasonal products can create genuine forecasting difficulty. This pattern lacks a connection to where gaming pays off.',
      ],
      [
        'Order volume and independent reservations increase together across all new stores.',
        'Rising independent reservations support a real increase in demand. They weaken the claim that the extra orders are purely strategic.',
      ],
      [
        'Order quantities vary more after managers receive permission to override recommendations.',
        'Overrides can capture genuine local knowledge. Greater variation alone gives no evidence about the motive behind them.',
      ],
      'A discontinuity at the incentive coupled with unchanged independent demand is more diagnostic of gaming than variance or growth alone.',
      measure,
    ),
    q(
      'III.B',
      'endogenous targets',
      'data-lineage',
      'Which action should precede using final orders as labels for consumer demand?',
      'Validate them against independent demand evidence and distinguish strategic overrides from sales.',
      [
        'Cap order quantities at the regional upper percentile and compute the remaining variance.',
        'Trimming extreme orders can remove symptoms while leaving strategic behavior among ordinary-sized orders.',
      ],
      [
        'Add the model’s previous recommendation as an input and forecast final orders more precisely.',
        'Predicting managerial ordering behavior more precisely can reproduce the effect of the allocation rule and still misestimate consumer demand.',
      ],
      [
        'Balance the sample by store and retrain against the most recent allocation period.',
        'Balancing stores changes representation. If the same incentive distorts the recent labels, better representation still leaves the target biased.',
      ],
      'Strategic orders encode a response to the allocation policy. Clipping, balancing and improved prediction do not establish whether the target represents consumer demand.',
      measure,
    ),
  ),
];
