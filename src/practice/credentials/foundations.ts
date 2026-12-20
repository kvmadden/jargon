import { q } from './engine.ts';
import { measure, rmf, trust } from './references.ts';

export const foundations = [
  q(
    'I.A',
    'scope of the system',
    'ai-types',
    'An organization replaces a trained model with a fixed lookup table of the model’s scores. A workflow engine still uses those scores to suspend accounts. What should an impact assessment consider when deciding whether the underlying risk was removed?',
    'How scores derived from the old model still influence account suspensions',
    [
      'Whether the runtime program still infers a score from trained parameters',
      'Runtime inference describes how a score is produced today. The suspension can still carry yesterday’s model errors.',
    ],
    [
      'How often table entries are recomputed after the training process ends',
      'Refresh frequency affects staleness. A perfectly current table can still reproduce biased rules.',
    ],
    [
      'Whether a reviewer can trace the path to the value returned by the table',
      'Tracing a lookup explains the path to a score. The same score can still cause an unjust suspension.',
    ],
    'Freezing the scores changes inference at runtime. It can preserve bias and the downstream decision path. A risk review follows those effects even if a technical classification changes.',
    trust,
  ),
  q(
    'I.A',
    'types of transparency',
    'ai-types',
    'An appeal team receives a technically faithful graph of activated features. Applicants cannot tell which information to correct or how a decision relates to their own records. Which gap best describes the complaint?',
    'The explanation lacks meaning for the affected audience.',
    [
      'The system cannot reproduce its prediction for the same inputs.',
      'Reproducibility asks whether the same conditions yield the same result. Nobody reported inconsistent results.',
    ],
    [
      'The model lacks a reliable account of its internal operations.',
      'The graph is explicitly faithful to the technical process. The missing piece is what an applicant can do with it.',
    ],
    [
      'The training data have insufficient documented provenance.',
      'Provenance tells you where the data came from. Even a complete history can leave an applicant unable to correct a decision.',
    ],
    'The concern is interpretation in the decision context. A faithful technical account can still fail to communicate what a particular decision means to its recipient.',
    trust,
  ),
  q(
    'I.A',
    'conflicting fairness objectives',
    'fairness',
    'A scoring policy equalizes the proportion of candidates selected across groups. An audit nevertheless finds different proportions selected among those independently judged qualified. Which fairness objective has been met?',
    'Demographic parity',
    [
      'Equality of opportunity',
      'Use qualified candidates as the denominator. Their selection rates differ here, so this condition fails.',
    ],
    [
      'Predictive parity',
      'Use selected candidates as the denominator. You need to know how many of them qualified, which the audit never reports.',
    ],
    [
      'Equalized odds',
      'This requires equal true-positive and false-positive rates across groups. The first rate already differs.',
    ],
    'Selection rates alone establish demographic parity. Equality of opportunity concerns the true-positive rate. Predictive parity conditions on being selected, and equalized odds compares both error rates.',
    measure,
  ),
  q(
    'I.B',
    'accountability across teams',
    'program-fit',
    'The provider certifies model performance, the integrator tests the interface and the customer signs a service agreement. Nobody has accepted responsibility for the combined workflow’s consequences. What assignment best closes that gap?',
    'Name a business owner with authority over end-to-end outcomes and residual risk.',
    [
      'Name the integrator to certify interoperability at each interface boundary.',
      'Interoperability can be perfect even when the combined process makes a harmful decision. Someone still has to own that outcome.',
    ],
    [
      'Make the provider the custodian of a consolidated system verification report.',
      'Collecting evidence does not give the custodian authority to accept the remaining business risk or stop the workflow.',
    ],
    [
      'Give internal audit responsibility for approving safeguards and testing their use.',
      'Giving audit responsibility for control design and testing creates a self-review problem. Operational ownership stays unresolved.',
    ],
    'Individual controls can pass while the assembled workflow fails. Accountable ownership needs authority over the operational outcome. Assigning implementation decisions to audit also compromises independence.',
    rmf,
  ),
  q(
    'I.B',
    'operating model',
    'program-fit',
    'A multinational insurer has mature regional risk teams and a common model registry. Regional laws and languages differ. Leadership requires comparable minimum controls, local discretion and central visibility of exceptions. Which structure best meets all three?',
    'Common mandatory controls with regional extensions and a central exception register',
    [
      'Regional discretion over all controls and a yearly summary of local audit results',
      'Locally chosen controls can diverge below the intended minimum. A yearly summary also hides individual exceptions until much later.',
    ],
    [
      'Corporate approval of every local release and one global validation protocol',
      'A single global protocol gives consistency but leaves little room to account for regional laws or language.',
    ],
    [
      'Model-family committees empowered to replace regional controls with benchmark results',
      'A model benchmark measures performance under chosen conditions. It cannot replace a jurisdiction’s required controls.',
    ],
    'A federated structure combines a common floor and exception reporting with local implementation. Retrospective comparison does not create minimum controls.',
    rmf,
  ),
  q(
    'I.B',
    'training effectiveness',
    'policies-training',
    'A company trained staff to recognize when an AI output needs escalation. Incident reports then doubled. Which evidence most directly tests the intended competence independently of changing incident volume?',
    'Performance on matched, unseen cases requiring both escalation and non-escalation',
    [
      'The number of reports per 1,000 AI-assisted transactions in the following month',
      'A rate adjusts for traffic volume. A real change in incident frequency can still explain the result.',
    ],
    [
      'The share of submitted reports the investigation team classifies as actionable',
      'This measures the quality of submitted reports. Incidents that staff failed to escalate never appear in that denominator.',
    ],
    [
      'Self-assessed confidence across teams after adjusting for attendance and tenure',
      'Confidence can rise faster than skill. You need to observe choices on cases with a known appropriate response.',
    ],
    'A test with known positives and negatives exposes both missed escalations and overreporting. Reviewing reports alone gives no view of problems that went unreported.',
    measure,
  ),
  q(
    'I.B',
    'independence',
    'program-fit',
    'A small firm cannot create a separate model-risk department. The model author proposes validating the model and accepting their own findings. What is the most proportionate way to strengthen the challenge function?',
    'Use a qualified independent reviewer to challenge assumptions and escalate disputes to the decision owner.',
    [
      'Have the author run a second validation package and publish the disagreement between the two packages.',
      'Independent software can repeat the same author’s assumptions about labels, exclusions and thresholds.',
    ],
    [
      'Have internal audit take ownership of the release criteria and implement them in the production workflow.',
      'Audit would be implementing the very controls it may later have to assess. That weakens independence.',
    ],
    [
      'Ask a steering committee to ratify a summary written and signed by the author at the next funding review.',
      'A committee signature adds authority. Technical challenge still depends entirely on what the author chose to summarize.',
    ],
    'Independence can come from a qualified reviewer outside the build decision. A second technique run by the same author adds evidence but leaves the conflict intact.',
    rmf,
  ),
  q(
    'I.C',
    'inventory granularity',
    'policies-training',
    'A single language model supports drafting, complaints triage and performance reviews. An inventory has one entry for the model. Which revision best enables risk-based oversight without losing visibility of shared dependencies?',
    'Link the model version to a record of each use, affected population and owner.',
    [
      'Create one entry per vendor contract with the highest associated risk classification.',
      'A contract can cover many uses with different affected groups. One maximum rating conceals which use needs action.',
    ],
    [
      'Create one entry per hosting environment, linked to uptime and incident histories.',
      'Hosting records help investigate outages. The same environment can host both low-stakes drafts and consequential personnel decisions.',
    ],
    [
      'Register each team that submits prompts and list its annual inference volume.',
      'Team volume measures activity. It can bury a small number of high-consequence decisions made by a high-volume team.',
    ],
    'Impact depends on use and population. Linked use records preserve both that context and the ability to identify every workflow affected by a model change.',
    rmf,
  ),
  q(
    'I.C',
    'material change trigger',
    'policies-training',
    'A model ranks invoices for audit. A software update leaves the model untouched but changes the workflow to withhold payment automatically above a cutoff. Which provision should require reapproval?',
    'A significant change to the consequence or autonomy of the decision',
    [
      'A measurable decline in the accuracy of the underlying prediction',
      'A score can remain equally accurate while its consequences become much more serious. An accuracy trigger would miss this change.',
    ],
    [
      'A change in the categories of training data used by the provider',
      'This update changed how staff use the output. A training-data trigger would never fire.',
    ],
    [
      'A material revision of the model’s computational architecture',
      'An unchanged architecture can support either a recommendation or an automatic hold. The workflow now exercises more authority.',
    ],
    'The workflow now acts on a recommendation. Materiality must capture the consequences of a decision even when accuracy, training inputs and model version stay fixed.',
    rmf,
  ),
  q(
    'I.C',
    'temporary risk exceptions',
    'policies-training',
    'An approved fallback fails a capacity test just before a limited pilot. Policy allows a temporary exception for noncritical traffic. Which record most directly prevents an exception from becoming an indefinite permission?',
    'A scoped waiver tied to safeguards with an approving owner and automatic expiration',
    [
      'A description of the missed control, target repair quarter and projected cost of delay',
      'A target repair quarter describes an intention. Permission could continue indefinitely if the repair slips.',
    ],
    [
      'An entry in the annual risk report and a reference to the vendor’s remediation backlog',
      'An annual entry records a risk and the vendor’s plan. Neither determines when the pilot must stop or be explicitly renewed.',
    ],
    [
      'A fresh pilot risk score and a commitment to track recovery time at monthly reviews',
      'Monthly review tracks performance. Without a binding endpoint, the same exception can roll forward at every review.',
    ],
    'A time-bound exception needs a decision owner, explicit exposure limits, protection while open and a point at which use stops or must be reviewed. A target date alone need not end permission.',
    rmf,
  ),
  q(
    'I.C',
    'evidence of control operation',
    'policies-training',
    'Policy requires escalation before staff release AI-generated adverse notices. An auditor wants evidence of operation during the last quarter. Which sample is least vulnerable to missing unreviewed notices?',
    'Start with distributed notices, then trace each sampled notice to dated approval evidence.',
    [
      'Start with escalation tickets, then reconcile completed tickets to distributed notices.',
      'A notice released without escalation creates no ticket. Sampling tickets systematically excludes the failures the auditor wants to find.',
    ],
    [
      'Start with manager approvals, then verify that the final text matches each approved draft.',
      'Starting from approvals tests whether the right text was sent for approved notices. It skips releases with no approval at all.',
    ],
    [
      'Start with reported complaints, then check whether staff used the correct escalation path.',
      'Only a subset of recipients complain. An unauthorized notice that nobody challenges would be invisible.',
    ],
    'Starting with the population of actual releases tests completeness. Tickets or approvals exclude bypassed controls by construction. Complaints identify a different, selected subset.',
    measure,
  ),
  q(
    'I.C',
    'third-party change controls',
    'vendor-assess',
    'A vendor refuses to share proprietary weights but will negotiate release terms. Silent updates have invalidated prior tests. Which clause most directly reduces recurrence without requiring ownership of the model?',
    'Advance change notice, access to a test version and a defined transition or rollback period',
    [
      'A detailed annual control report, source-code escrow and a cap on inference price changes',
      'An annual report can arrive months after a change. Escrow and price limits add little protection against silent releases.',
    ],
    [
      'A stronger warranty against infringement and the right to audit all training-data licenses',
      'The warranty and licenses address intellectual property exposure. A properly licensed update can still invalidate the customer’s tests.',
    ],
    [
      'Monthly availability reporting, service credits and a shorter critical incident response time',
      'A service can remain online and meet response commitments while delivering materially different predictions.',
    ],
    'A customer needs enough time, a candidate version to test and a way to avoid an unsafe cutover. Escrow and service credits address different events.',
    rmf,
  ),
];
