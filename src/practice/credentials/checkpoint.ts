import { arrange, q, series, type Form } from './engine.ts';
import { eu, rmf, measure, metric } from './references.ts';
const questions = [
  q(
    'III.B',
    'time of prediction',
    'test-types',
    'A hospital predicts a missed appointment 48 hours in advance. A random test split gives an AUC of .94. A split by patient gives .93. The strongest feature is the final number of reminder attempts, including calls made on the appointment day. What would most directly test whether the reported performance is usable?',
    'Rebuild every record as it existed 48 hours before the visit and evaluate later appointments.',
    [
      'Hold out a second hospital with the same reminder workflow and compare the ranking of features.',
      'The second hospital can repeat the same leakage if the final count includes calls placed after prediction time.',
    ],
    [
      'Estimate calibration by number of calls, separately for first visits and return visits.',
      'Calibration against a future feature may look excellent in historical records. That feature is unavailable when an actual prediction is needed.',
    ],
    [
      'Remove duplicate appointments and repeat cross-validation with patient-level grouping.',
      'Grouping prevents the same patient appearing across partitions. It cannot stop each record from containing future events.',
    ],
    'The reminder count contains future information. Separating patients still leaks it. Reconstructing the prediction cutoff and using a later cohort tests what could actually run.',
    'https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring',
  ),
  q(
    'II.D',
    'scope of a standard',
    'standards',
    'A company already audits its AI management system against ISO/IEC 42001. Its acquisition team wants guidance specifically for assessing how one proposed system affects people and society throughout its life cycle. Which publication most directly meets the request?',
    'ISO/IEC 42005',
    [
      'ISO/IEC 23894',
      '23894 covers managing AI-related risk broadly. The buyer is asking for the more specific assessment of a system’s impacts.',
    ],
    [
      'ISO/IEC 22989',
      '22989 provides common concepts and terminology. It can define the terms in an assessment without supplying the assessment approach.',
    ],
    [
      'ISO/IEC 42001',
      '42001 sets requirements for an organization’s AI management system. The question narrows the focus to one deployment’s effects.',
    ],
    '42005 addresses AI system impact assessments. 23894 covers broader AI risk management, 22989 defines concepts, and 42001 sets management system requirements.',
    'https://www.iso.org/standard/42005',
  ),
  q(
    'I.B',
    'risk acceptance',
    'program-fit',
    'An independent model team validates an underwriting model but identifies a material risk outside the product director’s delegated limit. The release committee can delay launch but has no authority to accept the exception. Who should decide whether that risk can be accepted?',
    'The authority assigned to approve exceptions at that level of exposure',
    [
      'The head of independent validation who quantified the remaining exposure',
      'Validation quantifies and challenges the risk. Knowing its magnitude does not confer authority to accept it.',
    ],
    [
      'The release committee chair who can withhold technical approval',
      'A release committee can stop a launch while lacking permission to approve a policy exception. The case explicitly separates the two.',
    ],
    [
      'The underwriting director who owns the model’s commercial outcome',
      'Owning a commercial outcome normally matters, but this risk exceeds the director’s delegated limit.',
    ],
    'Validation supplies evidence and a release gate can stop a release. Acceptance beyond a delegated limit belongs to the authorized exception owner.',
    rmf,
  ),
  ...series(
    'A transit authority buys a demand forecast from a vendor. The forecast drives the next day’s bus schedule. On routes with crowded buses, fare taps omit passengers left at stops. A three-month pilot reduces average operating costs and increases the number left behind in two districts.',
    q(
      'III.A',
      'target validity',
      'design-build',
      'Which change addresses the measurement problem most directly?',
      'Estimate unmet boardings separately and incorporate them into the demand target.',
      [
        'Reweight records from crowded routes while retaining fare taps as the target.',
        'Larger weights duplicate the information already present. No additional taps appear for passengers who could not board.',
      ],
      [
        'Optimize the forecast for absolute error in the two districts before comparing costs.',
        'A lower forecasting error can mean better prediction of constrained boardings. The target would still miss people left behind.',
      ],
      [
        'Calibrate predictions to the ratio of taps to available seats on each route.',
        'The ratio measures use of the supplied seats. Once the bus fills, it cannot distinguish a small excess demand from a large one.',
      ],
      'Boardings reflect capacity as well as demand. Reweighting the same censored label can fit recorded riders better while still missing those who could not board.',
      measure,
    ),
    q(
      'IV.C',
      'feedback loops',
      'monitoring',
      'Which additional observation most strongly supports a self-reinforcing deployment effect?',
      'Service cuts lower recorded taps, which drive a further cut in the next schedule.',
      [
        'Crowded routes had higher historical forecast errors before the pilot began.',
        'A problem that predates the rollout may indicate historical bias. It cannot show that today’s schedule changes tomorrow’s training signal.',
      ],
      [
        'Ridership declines during a holiday in both pilot and comparison districts.',
        'The comparison districts also declined, supporting an external seasonal cause rather than a response to the deployment.',
      ],
      [
        'Districts using different ticket readers show a consistent gap in recorded taps.',
        'Different readers can introduce measurement bias. A stable gap alone does not show that a decision made the next gap worse.',
      ],
      'A feedback loop needs a path from the decision to the next input. Historical error, seasonality and reader differences can create gaps without that path.',
      measure,
    ),
    q(
      'IV.B',
      'vendor evidence',
      'vendor-assess',
      'The vendor updates the model each weekend. The authority must reconstruct which forecast drove any particular cut. Which contract provision is most useful for that requirement?',
      'Retain versioned input and output records linked to each run and provide audit access.',
      [
        'Give advance notice of material releases and provide a quarterly model performance report.',
        'Release notices and quarterly performance averages cannot reconstruct the inputs and output behind a particular past schedule.',
      ],
      [
        'Permit the authority to inspect the current model and an annual third-party assessment.',
        'The current version may have replaced the one that drove a cut. A yearly audit need not preserve run-level evidence.',
      ],
      [
        'Set a minimum route-level service threshold and require credits for underperformance.',
        'A service floor provides a remedy for poor performance. It supplies no record of which forecast led to a decision.',
      ],
      'The question concerns reconstruction of a specific decision. Notice and aggregate evidence help oversight but do not identify the exact version, input snapshot and result.',
      rmf,
    ),
  ),
  q(
    'II.C',
    'AI value chain',
    'roles',
    'Under the EU AI Act’s Article 25 framework, a firm takes a general transcription system that was not high-risk and changes its intended purpose to rank job applicants. The resulting system qualifies as high-risk. It keeps the original name. Which classification follows from this change?',
    'The firm takes on provider obligations for the resulting high-risk system.',
    [
      'The firm remains a deployer because the original brand still appears.',
      'Rebranding is only one possible trigger. The change of purpose independently makes this a high-risk use under the facts supplied.',
    ],
    [
      'The firm becomes a distributor because the base component remains unchanged.',
      'A distributor makes a system available in the supply chain. Repurposing it into a high-risk application goes beyond that role.',
    ],
    [
      'The firm assumes provider duties only after trading the system to another firm.',
      'The relevant trigger is the change of intended purpose that creates a high-risk system. A later sale is unnecessary here.',
    ],
    'Changing intended purpose so a previously non-high-risk system becomes high-risk is an independent trigger under Article 25(1)(c). Rebranding and resale are separate questions.',
    eu(25),
  ),
  q(
    'III.C',
    'drift diagnosis',
    'monitoring',
    'A warranty model uses product age, model number and repair history. Their joint distribution has stayed stable. After a policy change, the same combinations now correspond to lower approval rates. Labels and collection methods are verified. What best describes the change?',
    'Concept drift in the relationship between predictors and outcome',
    [
      'Covariate shift in the mix of cases presented to the model',
      'Covariate shift would show up in the mix of inputs. The case holds that joint distribution stable.',
    ],
    [
      'Training leakage through the inclusion of post-decision variables',
      'Leakage needs information unavailable at prediction time entering training or evaluation. A policy change alone does not imply leakage.',
    ],
    [
      'Sampling bias from selective follow-up of approved claims',
      'Selective follow-up could distort labels, but the problem explicitly verifies label collection. Look at the outcomes for the same inputs.',
    ],
    'The change is in the conditional outcome given the same inputs. Covariate shift concerns the input mix. A change in the headline approval rate alone would be weaker evidence.',
    'https://www.ibm.com/think/topics/model-drift',
  ),
  q(
    'I.A',
    'group metrics',
    'fairness',
    'Two sites have the same sensitivity and false-positive rate for a screening model. Neither rate is zero or one. The event is substantially rarer at site B. Which quantity must be lower at B?',
    'The proportion of alerts that are true events',
    [
      'The proportion of true events that generate alerts',
      'That fraction is sensitivity, which is held equal at the two sites. It starts with true events rather than alerts.',
    ],
    [
      'The proportion of non-events that are correctly cleared',
      'That fraction is specificity. It equals one minus the false-positive rate, so it also stays equal.',
    ],
    [
      'The proportion of actual events that escape detection',
      'This is the false-negative rate. It equals one minus sensitivity and therefore stays equal.',
    ],
    'With equal sensitivity and false-positive rates, lower prevalence lowers positive predictive value. The other options are sensitivity, specificity and the false-negative rate.',
    metric,
  ),
  q(
    'II.A',
    'automated decisions',
    'gdpr',
    'A controller in the EU uses an automated score to refuse an essential service. A staff member confirms each refusal but sees no underlying facts and cannot override it. Which fact is most important when deciding whether the process is effectively solely automated under GDPR Article 22?',
    'Whether the staff member can evaluate and change the particular outcome',
    [
      'Whether an independent compliance team chose the model’s cutoff initially',
      'Setting a cutoff involves people in system design. It says nothing about who examines or can change an individual refusal.',
    ],
    [
      'Whether a human can hear an appeal after the refusal has taken effect',
      'An appeal may offer an important safeguard. It occurs after the initial refusal and cannot make that earlier decision human-led.',
    ],
    [
      'Whether the controller published the principal factors used in scoring',
      'Transparency can help people understand a score. It gives the person confirming the refusal no ability to question or reverse it.',
    ],
    'Token confirmation may leave a decision effectively automated. A later appeal can be a safeguard. It does not itself establish human involvement in the original decision.',
    'https://www.edpb.europa.eu/sme/be-compliant/respect-individuals-rights_en',
  ),
  q(
    'IV.A',
    'architecture choice',
    'deploy-choices',
    'An internal assistant must answer from policies that change daily. Document permissions vary by employee. The compliance team must reproduce the passage supporting each answer. Which design addresses all three needs most directly?',
    'Retrieve versioned passages under the caller’s permissions and retain their identifiers.',
    [
      'Fine-tune a model nightly on the latest corpus and retain a training manifest per version.',
      'A training manifest can identify a corpus. It cannot show which passage supported an answer or enforce changing user permissions at request time.',
    ],
    [
      'Place the current policy set in a shared context and apply output filters by department.',
      'The assistant would already have seen restricted content before filtering. Department-wide filters can also miss differences between individual employees.',
    ],
    [
      'Train a smaller model for each business unit and log the active model identifier.',
      'A model identifier locates a version of the model. It cannot identify the supporting paragraph or enforce within-unit document permissions.',
    ],
    'Retrieval can apply per-user access checks before generation, refresh documents independently and preserve source versions. A model identifier cannot establish which passage supported a particular answer.',
    'https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview',
  ),
  q(
    'I.C',
    'policy boundaries',
    'policies-training',
    'A policy requires review before a team buys or trains AI. Several existing software subscriptions now enable embedded assistants that process client files. Which revision would close this gap most directly?',
    'Make activation of a new AI capability or material use change a review trigger.',
    [
      'Require software providers to renew their security attestations every six months.',
      'A supplier’s periodic security review can pass while a team silently enables processing for a new category of files.',
    ],
    [
      'Ask business owners to reconcile AI invoices with the model register each quarter.',
      'An existing subscription may include the new feature at no extra charge. The invoice might never change.',
    ],
    [
      'Extend the training-data register to include licensed and open-source data sets.',
      'The exposure occurs when users send files to an enabled feature. The team may never acquire a training dataset.',
    ],
    'No new purchase or training occurred. Reviewing the capability when it is enabled addresses the blind spot even when the vendor and invoice never change.',
    rmf,
  ),
];
export const checkpoint: Form = {
  id: 'check-1',
  title: 'AIGP · cold check',
  items: arrange(questions, 'CBDADBCADCAB'),
  split: false,
  seconds: 1200,
};
