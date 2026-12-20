import { q } from './engine.ts';
import { measure, rmf, trust } from './references.ts';

export const deployment = [
  q(
    'IV.A',
    'fitting the task',
    'deploy-choices',
    'A laboratory must predict the probability that a shipment will be late using 18 structured fields. A compact gradient-boosted model and a language model tie on discrimination. The compact model is well calibrated locally, meets latency requirements and costs less. The language model can generate explanations that have not been validated. What is the strongest selection rationale?',
    'Use the compact predictor because the decision depends on usable probabilities within operating constraints.',
    [
      'Use the language model because a generated rationale provides stronger evidence of individual prediction fidelity.',
      'A plausible generated explanation may describe a reason the predictor never used. Its fidelity has not been tested.',
    ],
    [
      'Average both models because equal discrimination establishes complementary errors and better calibration.',
      'The same ranking performance can come from nearly identical errors. An ensemble’s calibration would need its own evaluation.',
    ],
    [
      'Use the language model because generating a probability in text makes calibration less sensitive to case mix.',
      'Writing a number as text changes its presentation. Calibration can still vary when the population changes.',
    ],
    'Ranking, calibration and resource cost are separate criteria. A plausible explanation can misdescribe a prediction, and equally good rankings do not demonstrate independent errors.',
    trust,
  ),
  q(
    'IV.A',
    'adaptation choices',
    'deploy-choices',
    'An assistant already retrieves accurate, current policy text. It repeatedly misroutes nuanced requests into the wrong category of a stable internal taxonomy despite prompt refinements. Many licensed labeled examples are available. What next experiment most directly addresses this residual failure?',
    'Compare a supervised task adaptation against the baseline on held-out routing examples.',
    [
      'Expand the retrieved policy context and evaluate how often a relevant passage is present.',
      'The system already finds the correct passage. Testing retrieval again leaves the routing mistake unmeasured.',
    ],
    [
      'Move the base model to an isolated server and compare its token processing latency.',
      'Local hosting can affect latency or data exposure. Neither issue explains a consistent semantic classification error.',
    ],
    [
      'Require valid category codes using a constrained decoder and measure syntax compliance.',
      'A decoder can force a valid code while still picking the wrong valid code for the request.',
    ],
    'The error is semantic classification within a stable set of valid codes. A constrained decoder can still select the wrong valid code. Retrieval quality is already adequate.',
    measure,
  ),
  q(
    'IV.A',
    'approval boundaries',
    'deploy-choices',
    'A service assistant reads a return request, proposes a refund and can invoke a payment service. The company permits autonomous refunds up to a per-customer daily total. What design best implements this limit even if several requests arrive together?',
    'Enforce the cumulative limit at transaction execution with shared state and escalation.',
    [
      'Include the remaining allowance in the assistant’s context before each decision.',
      'Concurrent requests could each see the same remaining balance and spend it twice. The limit must hold at execution.',
    ],
    [
      'Have a second model review the proposed amount before issuing each payment request.',
      'The second model could approve two individually acceptable payments that exceed the daily total together.',
    ],
    [
      'Restrict individual payment calls to the daily amount and audit repeated calls overnight.',
      'An overnight review discovers the excess after payment. A per-call cap never adds up the customer’s other calls.',
    ],
    'The binding rule spans multiple actions. A service enforcing the shared total when a transaction commits can prevent concurrent overspending. Checking each amount separately cannot.',
    rmf,
  ),
  q(
    'IV.A',
    'modality tradeoffs',
    'deploy-choices',
    'A catalog service must identify discrepancies between a written label and a symbol on a package. Optical text extraction reliably captures all words but discards symbols. Which experiment most directly tests the value of adding visual input?',
    'Compare image-plus-text and text-only systems on paired examples where the symbols vary.',
    [
      'Measure the text-only model’s accuracy on additional examples containing longer descriptions.',
      'Longer descriptions change the text workload. They leave the missing visual signal unavailable in both conditions.',
    ],
    [
      'Compare image resolution and transcription quality across devices used by different stores.',
      'Device comparisons may reveal capture problems. They do not test whether the added symbol helps detect the discrepancy.',
    ],
    [
      'Measure the agreement of two image captioners on a sample of unlabeled product photos.',
      'Two captioners can agree on an incorrect symbol. The experiment also lacks a text-only baseline and known task outcomes.',
    ],
    'Hold the textual evidence stable and vary the visual distinction. Caption agreement is not a test of the downstream discrepancy decision.',
    measure,
  ),
  q(
    'IV.A',
    'workforce readiness',
    'design-build',
    'A contact center has 320 staff-minutes per hour available for mandatory exception review. The pilot forecasts 180 exceptions per hour at a mean of two minutes each. Model accuracy exceeds the validation target. What follows most directly?',
    'The average workload already exceeds capacity before accounting for peaks.',
    [
      'The system has spare capacity for 140 additional exceptions per hour.',
      'Subtracting 180 cases from 320 minutes mixes units. First convert the available minutes to cases at two minutes each.',
    ],
    [
      'The estimated backlog is 40 exceptions per hour at the current review speed.',
      'The deficit is 40 staff-minutes per hour. At two minutes per review that corresponds to 20 exceptions.',
    ],
    [
      'The workflow is feasible if the average review time stays below three minutes.',
      'The break-even time is 320 divided by 180, about 1.78 minutes. Even a two-minute average creates a queue.',
    ],
    'The queue requires 360 staff-minutes per hour. Available capacity handles 160 cases, leaving a deficit of 20 cases, or 40 staff-minutes, each hour.',
    rmf,
  ),
  q(
    'IV.B',
    'assurance boundaries',
    'vendor-assess',
    'A supplier shares an independent management-system audit and a model evaluation from a different language. The intended deployment makes consequential decisions in a dialect absent from that evaluation. Which unresolved question is most important for the deployment assessment?',
    'How local error patterns would affect speakers of the dialect under the proposed workflow',
    [
      'Whether the auditor’s accreditation covers every office where the provider employs staff',
      'An audit of additional offices cannot tell you whether speakers of the missing dialect will receive worse decisions.',
    ],
    [
      'How the vendor’s development calendar compares with those of its primary competitors',
      'A competitor timetable does not establish local validity or the severity of errors in the proposed use.',
    ],
    [
      'Whether the supplier has repeated the same evaluation since its last management review',
      'Repeating the same evaluation could confirm reliability for the tested language while continuing to exclude local speakers.',
    ],
    'Process assurance and performance in another language do not establish local fitness. Focus on the foreseeable impact in the specific population and operational setting.',
    measure,
  ),
  q(
    'IV.B',
    'shared service terms',
    'vendor-assess',
    'A cloud vendor promises not to use customer inputs for model training. The customer has a binding 24-hour deletion requirement for all copies, including diagnostics. Which information is most relevant before approving production?',
    'How soon the provider and its subprocessors delete all stored copies of prompt data',
    [
      'Whether the vendor trains a separate safety classifier on data it collects from other customers',
      'The condition concerns deletion of this customer’s inputs. Training practices with other customers’ data leave that question open.',
    ],
    [
      'How long each version of the model and its checkpoints are retained after retirement',
      'Model retention and prompt-log retention have separate lifecycles. A retired model’s deletion date says little about backups from today.',
    ],
    [
      'Whether the contract transfers ownership of generated text and purchased customizations',
      'Ownership allocates rights. A provider may still keep diagnostic copies of data the customer owns.',
    ],
    'Excluding training does not limit retention for abuse monitoring, support or backup. The customer needs evidence covering each actual copy and any material exception.',
    rmf,
  ),
  q(
    'IV.B',
    'in-house responsibility',
    'vendor-assess',
    'An insurer is replacing a hosted service with a model it builds and operates internally. Procurement proposes closing the system’s impact assessment because no external model vendor remains. Which response is best?',
    'Review how the transfer changes control ownership and what risks remain for affected people.',
    [
      'Retain the existing assessment and substitute the internal team’s name for the former supplier.',
      'A name change would leave the old split of duties intact on paper. The insurer has just inherited development and release decisions.',
    ],
    [
      'Close the deployment assessment after infrastructure security approves the internal environment.',
      'Infrastructure security addresses one part of deployment. A secure system can still make harmful or unfair decisions.',
    ],
    [
      'Limit the new review to financial losses previously covered by the vendor’s indemnity.',
      'Indemnity allocates some financial exposure. It says little about consumer harms or the controls now needed inside the organization.',
    ],
    'Insourcing changes control ownership and may add developer responsibilities. It does not remove effects on applicants. A transition should identify responsibilities and controls that no longer have a supplier.',
    rmf,
  ),
  q(
    'IV.C',
    'rollback scope',
    'deploy-controls',
    'A recommendation engine is disabled once incorrect prices appear. The live API now returns the correct prices, but a mobile queue, cached offers and scheduled emails can still distribute earlier recommendations. What action most directly completes containment?',
    'Quarantine pending outputs and invalidate affected caches before resuming distribution.',
    [
      'Verify the live model checksum and extend monitoring of the corrected endpoint.',
      'This checks new responses. Pending messages can bypass the corrected endpoint entirely.',
    ],
    [
      'Move the corrected service to a second region and switch all traffic to that region.',
      'A new region receives future traffic. The app and mail queue can still deliver prices produced in the old region.',
    ],
    [
      'Remove the defective model from the registry and preserve a copy for technical analysis.',
      'Preserving the old model helps the investigation. Removing it from a registry cannot recall an offer already in a queue.',
    ],
    'Outputs can outlive a model. Containment follows distribution paths to queued and cached decisions. A correct live endpoint does not retract those artifacts.',
    rmf,
  ),
  q(
    'IV.C',
    'override monitoring',
    'monitoring',
    'An organization requires human sign-off. Aggregate override rates fall from 14% to 2% while reviewer workload doubles and the model version is unchanged. Which investigation most directly tests whether oversight is deteriorating?',
    'Blindly re-adjudicate sampled approvals and compare missed errors by workload and period.',
    [
      'Compare the current mean model output with the prior month and check for input drift.',
      'Drift could change how often a reviewer should disagree. It cannot establish whether reviewers actually let incorrect decisions through.',
    ],
    [
      'Interview reviewers who overrode the model and summarize the reasons for their objections.',
      'This only reaches people who intervened. Missed interventions are likely to be hiding among approvals.',
    ],
    [
      'Compare aggregate approval rates for high-volume teams with the lowest-volume teams.',
      'A high approval rate can indicate easy cases or missed errors. Independent review is needed to distinguish them.',
    ],
    'The important failure is an incorrect recommendation that a reviewer accepted. Review an independent sample including accepted decisions and compare it with earlier performance.',
    measure,
  ),
  q(
    'IV.C',
    'incident communication',
    'deploy-controls',
    'A confirmed translation fault sent incorrect deadline dates to a known subset of claimants. A manual correction and extension process exists. Engineering is still determining the cause. What first communication best reduces immediate harm?',
    'Contact each affected claimant with the right date and how to get help or an extension.',
    [
      'Wait for a verified account of the failure before sending individual correction notices.',
      'The wrong dates are already confirmed. Waiting for a cause risks letting the original deadline pass for affected people.',
    ],
    [
      'Post a public correction with accuracy statistics and the share affected by language.',
      'A general announcement may miss the exact recipients and leave them unable to identify their own deadline.',
    ],
    [
      'Issue an internal alert asking claims staff to explain the problem to people who call.',
      'People relying on the incorrect date may never call. An internal alert reaches only the subset who seek help.',
    ],
    'People can act on corrected information and a remedy now. The final root cause may follow. Passive disclosure risks missing people about to lose a right or benefit.',
    rmf,
  ),
  q(
    'IV.C',
    'measuring human and AI performance',
    'monitoring',
    'A decision-support system has 92% standalone accuracy on a representative sample. A pilot team reports lower accuracy after adopting it. Which design best estimates the effect on the operational decision?',
    'Randomize availability of support across matched cases and independently judge final decisions.',
    [
      'Compare the model with the most experienced reviewer on cases where the two initially disagreed.',
      'Restricting the sample to disagreements with one expert changes the population and overlooks the combined workflow.',
    ],
    [
      'Compare only accepted model recommendations with unaided decisions from the previous year.',
      'Accepted suggestions form a selected subset. A different year can also bring a different workload or case mix.',
    ],
    [
      'Measure final reviewer agreement with suggestions and stratify the rate by confidence score.',
      'High agreement is compatible with reviewers repeating the model’s mistakes. Independent outcome labels are essential.',
    ],
    'The outcome of interest is the combined decision, compared with a credible no-assistance baseline. Restricting analysis to accepted or disputed suggestions selects on behavior after exposure.',
    measure,
  ),
  q(
    'IV.C',
    'changing intended use',
    'deploy-controls',
    'An assistant approved for internal drafting begins sending drafts directly to external recipients after a routing change. The drafts are accurate on a spot check. What is the most appropriate immediate response?',
    'Reinstate human approval while investigating the impact of messages already sent.',
    [
      'Retain automatic sending while the original evaluation is repeated on a larger sample.',
      'The original evaluation covered drafts reviewed by staff. Increasing its sample size cannot authorize sending messages automatically.',
    ],
    [
      'Document the new routing as a change of use and update the user instructions first.',
      'Updating the inventory helps accountability later. The system could keep sending unreviewed messages during that work.',
    ],
    [
      'Restrict training to the most recently approved templates and monitor complaint rates.',
      'Template selection affects content. The observed defect is that the workflow bypasses its required approval.',
    ],
    'The authorization was for drafts with review. Containment restores that boundary and establishes prior exposure. A small accuracy sample cannot authorize a new decision path.',
    rmf,
  ),
  q(
    'IV.C',
    'localizing deployment',
    'deploy-controls',
    'A regional rule limits where specific inputs may be processed. A supplier offers a local inference endpoint but uses global diagnostics and automatic failover. Which acceptance test most directly verifies the required boundary?',
    'Trace tagged records across all processing paths during normal use and a failover drill.',
    [
      'Check the inference endpoint, its routing table and the supplier’s data-center inventory.',
      'These records can describe the intended routing while leaving actual diagnostics and emergency routing unobserved.',
    ],
    [
      'Review the model’s training locations and document the residence of its development staff.',
      'This rule concerns where the supplied inputs are processed at runtime. The original training location answers a separate question.',
    ],
    [
      'Compare response latency from each office with and without the regional endpoint enabled.',
      'A slow or fast response cannot identify where a diagnostic copy went or where failover traffic will be processed.',
    ],
    'Location controls must cover actual processing paths including diagnostics and fallback. The primary endpoint address establishes little about these other flows.',
    rmf,
  ),
];
