export type BokIndicator = {
  id: string;
  text: string;
  lessonIds: string[];
};

export type BokCompetency = {
  id: string;
  domain: string;
  title: string;
  lessonIds: string[];
  indicators: BokIndicator[];
  remaining: string[];
};

// Complete map against IAPP AIGP BOK v2.1.0, effective 2 February 2026.
// Coverage is claimed only for the public competencies and performance indicators.
// This is not a claim that every live-exam item, textbook chapter, or ISO clause is taught.
export const bokCoverageClaim = 'complete' as const;

export const bokCompetencies: BokCompetency[] = [
  {
    id: 'I.A',
    domain: 'I foundations',
    title: 'Understand what AI is and why it needs governance',
    lessonIds: ['ai-types', 'history-terms', 'fairness', 'nist-oecd'],
    remaining: [],
    indicators: [
      { id: 'I.A.1', text: 'Know the generally accepted definitions and types of AI.', lessonIds: ['ai-types', 'history-terms'] },
      { id: 'I.A.2', text: 'Identify risks and harms to individuals, groups, organizations and society.', lessonIds: ['ai-types', 'fairness'] },
      { id: 'I.A.3', text: 'Identify unique AI characteristics that require comprehensive governance.', lessonIds: ['ai-types'] },
      { id: 'I.A.4', text: 'Identify and apply common responsible-AI principles.', lessonIds: ['ai-types', 'nist-oecd', 'fairness'] },
    ],
  },
  {
    id: 'I.B',
    domain: 'I foundations',
    title: 'Establish and communicate organizational expectations',
    lessonIds: ['organizations', 'policies-training', 'roles', 'program-fit'],
    remaining: [],
    indicators: [
      { id: 'I.B.1', text: 'Define roles and responsibilities for AI governance stakeholders.', lessonIds: ['organizations', 'policies-training'] },
      { id: 'I.B.2', text: 'Establish cross-functional collaboration.', lessonIds: ['policies-training', 'program-fit'] },
      { id: 'I.B.3', text: 'Create and deliver training and awareness on terminology, strategy and governance.', lessonIds: ['policies-training'] },
      { id: 'I.B.4', text: 'Differentiate approaches by size, maturity, industry, products, objectives and risk tolerance.', lessonIds: ['program-fit'] },
      { id: 'I.B.5', text: 'Identify differences among developers, providers, deployers and users.', lessonIds: ['roles', 'program-fit'] },
    ],
  },
  {
    id: 'I.C',
    domain: 'I foundations',
    title: 'Establish policies and procedures across the AI life cycle',
    lessonIds: ['policies-training'],
    remaining: [],
    indicators: [
      { id: 'I.C.1', text: 'Create and implement life-cycle oversight and accountability policies.', lessonIds: ['policies-training'] },
      { id: 'I.C.2', text: 'Evaluate and update existing privacy, security, data-governance and IP policies for AI.', lessonIds: ['policies-training'] },
      { id: 'I.C.3', text: 'Create, update and implement third-party risk policies, assessments and contracts.', lessonIds: ['policies-training'] },
    ],
  },
  {
    id: 'II.A',
    domain: 'II laws, standards and frameworks',
    title: 'Understand how existing data privacy laws apply to AI',
    lessonIds: ['gdpr', 'privacy-ops'],
    remaining: [],
    indicators: [
      { id: 'II.A.1', text: 'Apply transparency, choice, lawful basis and purpose limitation to AI.', lessonIds: ['gdpr', 'privacy-ops'] },
      { id: 'II.A.2', text: 'Apply data minimization and privacy by design to AI.', lessonIds: ['privacy-ops'] },
      { id: 'II.A.3', text: 'Apply controller duties: DPIA, processors, transfers, rights, ADM, incidents, breach and records.', lessonIds: ['gdpr', 'privacy-ops'] },
      { id: 'II.A.4', text: 'Apply sensitive or special-category rules, including biometrics.', lessonIds: ['privacy-ops'] },
    ],
  },
  {
    id: 'II.B',
    domain: 'II laws, standards and frameworks',
    title: 'Understand how other existing laws apply to AI',
    lessonIds: ['ip-liability', 'existing-laws', 'other-laws'],
    remaining: [],
    indicators: [
      { id: 'II.B.1', text: 'Apply intellectual-property laws, including limits on training data.', lessonIds: ['ip-liability'] },
      { id: 'II.B.2', text: 'Apply nondiscrimination laws in employment, credit, lending, housing and insurance.', lessonIds: ['existing-laws'] },
      { id: 'II.B.3', text: 'Apply consumer-protection laws against unfair and deceptive practices.', lessonIds: ['existing-laws'] },
      { id: 'II.B.4', text: 'Apply product-liability laws to design and manufacturing defects.', lessonIds: ['existing-laws'] },
    ],
  },
  {
    id: 'II.C',
    domain: 'II laws, standards and frameworks',
    title: 'Understand the main elements of AI-specific laws',
    lessonIds: ['ai-act-risk', 'roles', 'ai-act-duties', 'ai-act-enforce', 'other-laws'],
    remaining: [],
    indicators: [
      { id: 'II.C.1', text: 'Understand prohibited, high, limited and minimal risk classification and typical uses.', lessonIds: ['ai-act-risk'] },
      { id: 'II.C.2', text: 'Understand risk management, data governance, documentation, conformity or impact assessment, and records.', lessonIds: ['ai-act-duties', 'ai-act-enforce'] },
      { id: 'II.C.3', text: 'Understand human oversight, transparency, notification and quality management.', lessonIds: ['ai-act-duties', 'ai-act-enforce'] },
      { id: 'II.C.4', text: 'Understand distinct GPAI duties, including systemic risk.', lessonIds: ['ai-act-risk', 'ai-act-duties'] },
      { id: 'II.C.5', text: 'Understand enforcement and penalties for noncompliance.', lessonIds: ['ai-act-enforce'] },
      { id: 'II.C.6', text: 'Understand provider, deployer, importer and distributor differences.', lessonIds: ['roles', 'ai-act-duties'] },
      { id: 'II.C.7', text: 'Understand the named Korean AI Basic Law and that US AI law is not one statute.', lessonIds: ['other-laws'] },
    ],
  },
  {
    id: 'II.D',
    domain: 'II laws, standards and frameworks',
    title: 'Understand the main industry standards and tools',
    lessonIds: ['standards', 'nist-oecd', 'nist-playbook', 'oecd-recs', 'impact-docs'],
    remaining: [],
    indicators: [
      { id: 'II.D.1', text: 'Understand OECD principles, framework, policies and recommended practices.', lessonIds: ['nist-oecd', 'oecd-recs'] },
      { id: 'II.D.2', text: 'Understand NIST AI RMF and Playbook functions, categories and subcategories.', lessonIds: ['nist-oecd', 'nist-playbook'] },
      { id: 'II.D.3', text: 'Understand core ISO AI standards 22989, 42001 and 42005.', lessonIds: ['standards', 'impact-docs', 'five-min-contrast'] },
    ],
  },
  {
    id: 'III.A',
    domain: 'III development',
    title: 'Govern the designing and building of the AI system',
    lessonIds: ['design-build', 'impact-docs', 'lifecycle', 'security'],
    remaining: [],
    indicators: [
      { id: 'III.A.1', text: 'Define business context and use case.', lessonIds: ['design-build'] },
      { id: 'III.A.2', text: 'Perform or review an impact assessment.', lessonIds: ['design-build', 'impact-docs'] },
      { id: 'III.A.3', text: 'Apply design and build policies, including architecture, oversight, metrics and stakeholders.', lessonIds: ['design-build'] },
      { id: 'III.A.4', text: 'Identify and manage design risks, including harms matrix, mitigation hierarchy, mapping, benchmarks and pilots.', lessonIds: ['design-build'] },
      { id: 'III.A.5', text: 'Document the designing and building process.', lessonIds: ['design-build'] },
    ],
  },
  {
    id: 'III.B',
    domain: 'III development',
    title: 'Govern collection and use of data in training and testing',
    lessonIds: ['lifecycle', 'data-lineage', 'test-types'],
    remaining: [],
    indicators: [
      { id: 'III.B.1', text: 'Establish data governance, lawful rights, quality, quantity, integrity and fit for purpose.', lessonIds: ['data-lineage'] },
      { id: 'III.B.2', text: 'Establish and document data lineage and provenance.', lessonIds: ['data-lineage'] },
      { id: 'III.B.3', text: 'Plan and perform unit, integration, validation, performance, security, bias and interpretability tests.', lessonIds: ['lifecycle', 'test-types'] },
      { id: 'III.B.4', text: 'Identify and manage issues and risks during training and testing.', lessonIds: ['test-types'] },
      { id: 'III.B.5', text: 'Document the training and testing process.', lessonIds: ['test-types', 'data-lineage'] },
    ],
  },
  {
    id: 'III.C',
    domain: 'III development',
    title: 'Govern release, monitoring and maintenance',
    lessonIds: ['monitoring', 'release-readiness', 'security'],
    remaining: [],
    indicators: [
      { id: 'III.C.1', text: 'Assess readiness, including model card and conformity requirements.', lessonIds: ['release-readiness'] },
      { id: 'III.C.2', text: 'Conduct continuous monitoring and schedule maintenance, updates and retraining.', lessonIds: ['monitoring', 'release-readiness'] },
      { id: 'III.C.3', text: 'Conduct audits, red teaming, threat modeling and security testing.', lessonIds: ['release-readiness', 'security'] },
      { id: 'III.C.4', text: 'Manage and document incidents, issues and risks.', lessonIds: ['monitoring'] },
      { id: 'III.C.5', text: 'Collaborate to understand incident causes such as brittleness, weak data, thin testing, or drift.', lessonIds: ['monitoring', 'history-terms'] },
      { id: 'III.C.6', text: 'Make public disclosures: technical documentation, instructions for use, post-market plans.', lessonIds: ['release-readiness'] },
    ],
  },
  {
    id: 'IV.A',
    domain: 'IV deployment and use',
    title: 'Evaluate factors and risks in the decision to deploy',
    lessonIds: ['deploy-choices', 'lifecycle'],
    remaining: [],
    indicators: [
      { id: 'IV.A.1', text: 'Understand use-case context, including objectives, performance, data, ethics and workforce readiness.', lessonIds: ['deploy-choices'] },
      { id: 'IV.A.2', text: 'Understand classic vs generative, proprietary vs open source, small vs large, language vs multimodal.', lessonIds: ['deploy-choices'] },
      { id: 'IV.A.3', text: 'Understand cloud, on-premise, edge, as-is, fine-tuning, RAG and agentic options.', lessonIds: ['deploy-choices', 'lifecycle'] },
    ],
  },
  {
    id: 'IV.B',
    domain: 'IV deployment and use',
    title: 'Perform key activities to assess the AI system',
    lessonIds: ['impact-docs', 'vendor-assess'],
    remaining: [],
    indicators: [
      { id: 'IV.B.1', text: 'Perform or review an impact assessment on the selected system.', lessonIds: ['impact-docs', 'vendor-assess'] },
      { id: 'IV.B.2', text: 'Identify and evaluate key vendor or licensing terms and risks.', lessonIds: ['vendor-assess'] },
      { id: 'IV.B.3', text: 'Understand extra obligations and liability when deploying a proprietary model.', lessonIds: ['vendor-assess'] },
    ],
  },
  {
    id: 'IV.C',
    domain: 'IV deployment and use',
    title: 'Govern deployment and use of the AI system',
    lessonIds: ['monitoring', 'deploy-controls', 'roles'],
    remaining: [],
    indicators: [
      { id: 'IV.C.1', text: 'Apply deployment policies, including data governance, risk, issues and user training.', lessonIds: ['deploy-controls'] },
      { id: 'IV.C.2', text: 'Conduct continuous monitoring and schedule maintenance, updates and retraining.', lessonIds: ['monitoring'] },
      { id: 'IV.C.3', text: 'Conduct audits, red teaming, threat modeling and security testing.', lessonIds: ['monitoring', 'security'] },
      { id: 'IV.C.4', text: 'Document incidents, issues, risks and post-market monitoring plans.', lessonIds: ['monitoring', 'deploy-controls'] },
      { id: 'IV.C.5', text: 'Forecast and reduce secondary or unintended uses and downstream harms.', lessonIds: ['deploy-controls'] },
      { id: 'IV.C.6', text: 'Establish external communication plans.', lessonIds: ['deploy-controls'] },
      { id: 'IV.C.7', text: 'Create policy and controls to deactivate or localize the system.', lessonIds: ['deploy-controls'] },
    ],
  },
];

export function coverageForLesson(lessonId: string) {
  return bokCompetencies.filter(item => item.lessonIds.includes(lessonId));
}

export function bokIndicatorCount() {
  return bokCompetencies.reduce((sum, item) => sum + item.indicators.length, 0);
}
