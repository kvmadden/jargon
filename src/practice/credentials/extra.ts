import { q } from './engine.ts';
import { measure, rmf, trust, privacy, eeoc, eu, metric } from './references.ts';

export const extra = [
  q(
    'I.A',
    'learning paradigms',
    'ai-types',
    'A recommendation policy selects an action, observes a reward only for that action and updates future choices. There is no independently labeled best action for each customer. Which approach best describes this learning setup?',
    'Reinforcement learning',
    [
      'Supervised multiclass classification',
      'A conventional classifier learns from a known target class. Here the learner observes a reward only for the action it selected.',
    ],
    [
      'Unsupervised representation learning',
      'Finding structure in unlabeled data does not describe adapting a policy in response to an action’s payoff.',
    ],
    [
      'Self-supervised sequence prediction',
      'Self-supervision derives a target from the input itself. This feedback comes from what happens after an action.',
    ],
    'Decisions influence the feedback the learner observes. Learning an action policy from rewards is reinforcement learning. A complete label for every decision is unnecessary.',
    trust,
  ),
  q(
    'I.B',
    'reporting incentives',
    'program-fit',
    'After a team adds a penalty for reported AI incidents, reports drop. Independent checks still uncover the same error rate. What change would best distinguish improvement from suppression of reports?',
    'Pair independent sampling with reporting measures and remove incentives to hide near misses.',
    [
      'Standardize incidents per number of employees and compare teams within each department.',
      'Changing the denominator adjusts for staffing. The same incentive to suppress an incident still affects the numerator.',
    ],
    [
      'Increase the evidentiary burden for an incident so the reporting definition is consistent.',
      'A stricter burden can discourage reporting even further. It still depends on staff volunteering the evidence.',
    ],
    [
      'Reward reductions in substantiated incidents and retain the existing intake process.',
      'A reward tied to fewer substantiated cases can be earned by keeping a questionable event out of intake altogether.',
    ],
    'The reporting incentive affects the observed count. Independent checks supply a denominator outside self-reporting. Changing the unit of the reported count alone leaves the distortion.',
    rmf,
  ),
  q(
    'I.C',
    'responsibility at retirement',
    'policies-training',
    'A lender retires a model. Appeals on earlier decisions remain possible and retention limits still apply. Which plan best balances these obligations?',
    'Stop inference and restrict access to decision records by model version for the required term.',
    [
      'Preserve the running service in read-only mode with every historical input for future recreation.',
      'Keeping every input and a running service indefinitely could breach retention limits and preserve unnecessary access.',
    ],
    [
      'Retain aggregate fairness reports and delete all decision-level records at shutdown.',
      'Group scores cannot reconstruct the reason for a particular adverse decision when someone appeals.',
    ],
    [
      'Keep a copy of the latest weights and rely on the current pipeline to reproduce earlier decisions.',
      'A newer pipeline paired with the latest weights may behave very differently from the version used at the time.',
    ],
    'Retirement separates serving from evidence retention. Earlier versions, relevant inputs and decisions may be needed, subject to authorized limits. Current weights alone cannot reconstruct them.',
    rmf,
  ),
  q(
    'II.A',
    'impact assessment timing',
    'gdpr',
    'A controller plans systematic, extensive automated profiling that will form the basis of decisions with significant effects. A human will genuinely decide each case. Which statement about GDPR Article 35 is most accurate?',
    'An impact assessment can be required before processing despite genuine human decisions.',
    [
      'A formal assessment is triggered only when the final outcome is solely automated.',
      'Sole automation is important to another GDPR provision. Article 35 can cover significant decisions based on automated evaluation even with a human decision maker.',
    ],
    [
      'An assessment first becomes mandatory when individuals challenge an adverse result.',
      'The assessment belongs before the high-risk processing begins. Waiting for a complaint defeats its preventive purpose.',
    ],
    [
      'A controller can transfer the pre-processing assessment obligation to its software provider.',
      'A supplier can help supply evidence or conduct analysis. The controller remains responsible for ensuring the assessment is carried out.',
    ],
    'Article 35(3)(a) covers systematic extensive automated evaluations on which significant decisions are based. Article 22’s solely automated criterion should not be imported into this separate assessment trigger.',
    privacy,
  ),
  q(
    'II.B',
    'accessible selection',
    'existing-laws',
    'A US employer uses automated speech analysis for a role requiring written editing. A qualified applicant identifies a speech disability and requests a text alternative. Oral fluency is not part of the job. Under the ADA, what issue should the employer address first?',
    'Whether an effective accommodation would let the assessment measure editing skill accurately',
    [
      'Whether the speech model produces similar average scores across the entire applicant pool',
      'An average across applicants can conceal a specific access barrier. The question concerns an individual’s opportunity to demonstrate a job-related skill.',
    ],
    [
      'Whether the vendor can demonstrate high test–retest reliability for people without disabilities',
      'Repeatability for people without the relevant barrier supplies little evidence that the test assesses this person fairly.',
    ],
    [
      'Whether applying the identical speech protocol to every candidate demonstrates consistent treatment',
      'Identical procedures can measure the disability instead of editing ability. An accessible alternative may be required.',
    ],
    'An inaccessible test may measure a disability instead of the relevant skill. Evaluate effective reasonable accommodations. Uniform treatment and average accuracy cannot resolve the individual access issue.',
    eeoc,
  ),
  q(
    'II.C',
    'operator responsibility',
    'roles',
    'A company deploys a third party’s high-risk AI system in the EU. It controls input data and uses the system within the provider’s instructions. Under Article 26, which is a deployer responsibility in that situation?',
    'Verify relevance and adequate representation of controlled inputs for their intended use.',
    [
      'Issue an EU declaration of conformity for the provider’s unchanged high-risk system.',
      'The declaration is a provider obligation for the unchanged system. The facts do not say the deployer has taken on the provider role.',
    ],
    [
      'Create the original provider’s technical documentation before placing the system on the market.',
      'Original technical documentation supports market placement by the provider. This organization is using an already supplied system.',
    ],
    [
      'Draft the provider’s quality management procedures covering design and development controls.',
      'The provider runs the development quality system. The deployer has more direct control over local use and input data.',
    ],
    'Article 26(4) assigns input-data duties to deployers to the extent they control the inputs. Original market placement and conformity duties generally sit with the provider.',
    eu(26),
  ),
  q(
    'II.D',
    'risk profiles',
    'nist-playbook',
    'Two divisions both use the NIST AI RMF. One prioritizes timely anomaly detection in logistics and the other equitable eligibility decisions. Which mechanism most directly translates the common functions into each division’s own selected outcomes and priorities?',
    'An AI RMF use-case profile',
    [
      'A generic model card',
      'A model card documents characteristics and limits of a model. The same model can serve several uses with different risk priorities.',
    ],
    [
      'A vendor conformity declaration',
      'A conformity declaration conveys a supplier’s claim against requirements. It cannot set each division’s operating priorities.',
    ],
    [
      'A cross-model benchmark suite',
      'A benchmark compares performance on common tasks. The divisions first need to select which outcomes matter in each setting.',
    ],
    'A profile tailors the framework’s outcomes to the application, resources and risk tolerance. Benchmarking evaluates performance. A model card describes a model rather than the intended set of risk outcomes.',
    'https://www.nist.gov/itl/ai-risk-management-framework',
  ),
  q(
    'III.A',
    'abstention policy',
    'design-build',
    'A classifier can abstain and send a case to review. A new version increases accuracy among automated decisions from 93% to 98% but reduces automated coverage from 85% to 40%. Which evidence is essential before declaring a net improvement?',
    'Automated errors and the outcomes and delays of manual review at each coverage level',
    [
      'A significance test comparing the old and new accuracy among automated decisions',
      'Statistical significance on accepted cases still ignores the much larger group routed to humans. The evaluated populations have changed.',
    ],
    [
      'The distribution of uncertainty scores and error types among automatically accepted records',
      'This describes the 40% that remained automated. A gain there could be outweighed by errors or delays on the other 60%.',
    ],
    [
      'A model complexity comparison adjusted for the training cost of the rejection option',
      'Training cost is relevant to affordability. It does not show whether people get better or timelier decisions after referral.',
    ],
    'Selective accuracy can increase by rejecting hard cases. Net impact includes referred cases, errors behind the fallback, waiting time and review capacity.',
    measure,
  ),
  q(
    'III.B',
    'weighted precision',
    'test-types',
    'An evaluation reports 90 true positives, 30 false positives, 10 false negatives and 870 true negatives. When an analyst reviews a flagged case, what fraction of such reviews should identify a true positive under the same conditions?',
    '75%',
    [
      '90%',
      '90 ÷ (90 + 10) measures recall among actual positives. Start with the 120 flags that reach the analyst.',
    ],
    [
      '96%',
      '(90 + 870) ÷ 1,000 gives overall accuracy. It includes the many correctly cleared cases the analyst never reviews.',
    ],
    [
      '97%',
      '870 ÷ (870 + 30) rounds to 97%. That is specificity among actual negatives, a different denominator from all flags.',
    ],
    'The analyst sees the 120 flagged cases. Precision is 90/120. Recall uses 100 actual positives and overall accuracy uses all 1,000 observations.',
    metric,
  ),
  q(
    'III.C',
    'silent coverage failure',
    'release-readiness',
    'A document classifier logs predictions only for records successfully parsed. A redesign leaves accuracy among parsed records unchanged. The business reports more missing decisions. What should be added to the release dashboard?',
    'The share of incoming records successfully parsed within each document format',
    [
      'Confidence intervals around the weekly accuracy of the documents that produced predictions',
      'Tighter intervals around accuracy can still describe a shrinking subset. Cases that failed parsing never produced a prediction.',
    ],
    [
      'The percentage of logged predictions that received manual adjudication before release',
      'Manual review among logged predictions excludes the exact records that disappeared before prediction.',
    ],
    [
      'Prediction entropy for each document template successfully loaded by the classifier',
      'Entropy describes uncertainty on documents the system could read. The missing decisions occur upstream of that calculation.',
    ],
    'A missing prediction never enters the current denominator. Measuring the incoming population and losses along the pipeline reveals coverage failures invisible in conditional accuracy.',
    measure,
  ),
  q(
    'III.C',
    'reproducible updates',
    'release-readiness',
    'A model release uses a feature store that can revise historical values after late records arrive. The model binary and source commit are archived. Two weeks later the team cannot reproduce the release scores. What additional evidence is most directly useful?',
    'Point-in-time feature values and transformation versions as served for the evaluation',
    [
      'The most recent corrected feature table and a list of the late-arriving source identifiers',
      'A revised table may contain values unavailable on release day. Identifiers alone cannot reconstruct the old feature values.',
    ],
    [
      'An expanded performance summary with confidence intervals for each release metric',
      'Confidence intervals summarize uncertainty in the original metrics. They cannot recreate an individual input during replay.',
    ],
    [
      'A statement from the feature owner confirming the current schema has not changed',
      'The schema can stay identical while the contents of every row change. The original values must be recoverable.',
    ],
    'The same schema can contain different values over time. Scores require the actual historical inputs, transformation state and model version, rather than the latest corrected view.',
    measure,
  ),
  q(
    'IV.A',
    'human availability',
    'deploy-choices',
    'An agent is proposed for overnight international orders. A named supervisor must approve regulated exceptions within ten minutes. A trial confirms the agent detects nearly every exception, but no supervisor is on duty for several time zones. What is the decisive deployment constraint?',
    'Staff availability and response times across the proposed hours of operation',
    [
      'The sensitivity of the exception classifier across the full historical order distribution',
      'Even perfect detection can leave every exception waiting past the deadline when nobody is on duty.',
    ],
    [
      'The latency added by the agent’s classification and order-confirmation pipeline',
      'Removing seconds from the software cannot satisfy a ten-minute human review requirement during a staffing gap.',
    ],
    [
      'The rate at which supervisors agreed with the agent during the daytime pilot',
      'Daytime agreement tells you how staffed reviewers decide. It cannot tell you who will answer an overnight escalation.',
    ],
    'An approval control must be operationally available. Detection and daytime agreement cannot fill an uncovered shift. Limit the use window or provide a workable review path.',
    rmf,
  ),
  q(
    'IV.B',
    'before and after controls',
    'impact-docs',
    'A deployment assessment rates exposure as minor because a manual appeal route is planned. The route has no staffing, testing or owner. What should the assessor record?',
    'Current risk distinct from the projected exposure if the appeal process proves effective',
    [
      'Residual risk as minor once a funded implementation date has been formally approved',
      'An approved budget and date support implementation plans. Neither provides a functioning appeal route for someone harmed today.',
    ],
    [
      'The lower exposure as current risk with the unfinished work recorded in the next annual plan',
      'Giving the control credit now hides current exposure. A planning note cannot establish whether anyone can actually appeal.',
    ],
    [
      'An average of the original and projected ratings to reflect uncertainty about implementation',
      'Averaging two ratings produces a number that describes neither the current system nor the proposed system after implementation.',
    ],
    'A proposed safeguard is a treatment plan. Present residual risk depends on measures that operate now. Document the evidence and owner needed to change that rating.',
    rmf,
  ),
  q(
    'IV.C',
    'distribution versus error',
    'monitoring',
    'A monitoring alert detects a sharp shift in customer age. Outcome labels arrive in 60 days. Which report is best supported by the evidence today?',
    'Input drift is visible now while a change in error rates still needs outcome evidence.',
    [
      'The concept learned by the model changed and the model needs immediate retraining.',
      'A change in the age distribution can occur with the relationship between age and outcomes unchanged. The alert alone cannot justify retraining.',
    ],
    [
      'The alert demonstrates a calibration error concentrated in the fastest-growing group.',
      'Calibration compares probabilities with observed frequencies. This cohort has no mature outcomes yet.',
    ],
    [
      'The increase in representation establishes a corresponding improvement in access and accuracy.',
      'More customers in a group can reflect a change in demand. It establishes neither the cause of access nor decision accuracy.',
    ],
    'Distribution shift can warrant urgent investigation and sampling. It does not, on its own, demonstrate a changed conditional relationship, error rate or social benefit.',
    measure,
  ),
  q(
    'IV.C',
    'affected-party remedies',
    'deploy-controls',
    'A service resolves an incorrect identity match by editing the primary record. Two external partners received the earlier decision, and a downstream system still blocks enrollment. Which evidence best demonstrates effective remediation?',
    'Verified corrections by downstream recipients and a successful enrollment check',
    [
      'A closed case in the master record with the original match and reviewer’s correction',
      'Closing the source record confirms only the first correction. The downstream service is still blocking the person.',
    ],
    [
      'The deployment of an updated model that reduces similar errors in a validation set',
      'Better future validation results can coexist with a continuing restriction on the original person.',
    ],
    [
      'An automated notice informing the person that an internal change has been made',
      'A notification shows that the service sent a message. Only a downstream check can demonstrate that the block was removed.',
    ],
    'Correcting a row does not necessarily repair the consequence. Trace the output through the recipients and verify the affected person can use the service.',
    rmf,
  ),
].map((item) => ({ ...item, probe: true }));
