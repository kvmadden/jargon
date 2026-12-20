export type AigpPracticeItem = {
  id: string;
  competency: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  source: string;
};

const bok = 'https://prod.iapp.org/media/pdf/certification/AIGP_Cert_BOK_2025_FINAL_v2.1.0.pdf';
const iapp = 'https://iapp.org/certify/aigp/';
const nist = 'https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf';
const playbook = 'https://airc.nist.gov/airmf-resources/playbook/';
const oecd = 'https://www.oecd.org/en/topics/ai-principles.html';
const aiAct = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689';
const gdpr = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679';
const iso42001 = 'https://www.iso.org/standard/81230.html';
const korea = 'https://www.msit.go.kr/eng/bbs/view.do?bbsSeqNo=42&mId=4&nttSeqNo=1214&sCode=eng';

// Original questions written from public official material. Not copied from a
// textbook, the IAPP practice exam, or unofficial dumps. Harder than the first
// 12-question ChatGPT screening.
export const aigpPractice: AigpPracticeItem[] = [
  {
    id: 'aigp-p01',
    competency: 'I.A',
    prompt: 'A vendor says the product is “not AI” because a person still clicks approve. The system ranks applicants with a trained model. What is the governance-relevant fact?',
    options: [
      'Human approval means the product is outside AI governance.',
      'A trained ranking model can still be an AI system even if a person makes the final click.',
      'Only generative chat systems count as AI for governance.',
      'ISO catalog numbers decide whether a product is AI.',
    ],
    answer: 1,
    explanation: 'BOK I.A asks for generally accepted definitions and types of AI. A human in the loop does not by itself remove a trained model from AI governance. Generative systems are one type, not the definition.',
    source: bok,
  },
  {
    id: 'aigp-p02',
    competency: 'I.A',
    prompt: 'Which characteristic most clearly requires AI-specific governance beyond ordinary software change control?',
    options: [
      'The software is written in Python.',
      'The model can drift, amplify bias, and produce hard-to-explain outputs after deployment.',
      'The vendor has a privacy policy.',
      'The company already has a help desk.',
    ],
    answer: 1,
    explanation: 'BOK I.A.3 asks for unique AI characteristics that require comprehensive governance: opacity, drift, data dependence, and the ability to scale harms.',
    source: bok,
  },
  {
    id: 'aigp-p03',
    competency: 'I.B',
    prompt: 'A 40-person hospital and a global platform both deploy the same recruiting model. What should differ first?',
    options: [
      'Only the hospital needs governance, because healthcare is regulated.',
      'The governance approach should reflect size, maturity, industry, use case, and risk tolerance.',
      'Both must copy the same ISO certificate before any use.',
      'Recruiting models are always prohibited.',
    ],
    answer: 1,
    explanation: 'BOK I.B.4 requires differentiating approaches by size, maturity, industry, products, objectives, and risk tolerance. Healthcare use can raise impact, but that is not the only difference.',
    source: bok,
  },
  {
    id: 'aigp-p04',
    competency: 'I.B',
    prompt: 'Who is the deployer if a clinic licenses a vendor model and uses it on its own patients?',
    options: [
      'The clinic, because it uses the system under its authority.',
      'The cloud host, because the model runs on servers.',
      'The patient, because the output concerns the patient.',
      'The ISO committee that published 42001.',
    ],
    answer: 0,
    explanation: 'BOK I.B.5 and the EU AI Act distinguish provider and deployer. The clinic using the system under its authority is the deployer. Hosting is not the same role.',
    source: aiAct,
  },
  {
    id: 'aigp-p05',
    competency: 'I.C',
    prompt: 'An existing privacy policy never mentions model training. What is the first I.C action?',
    options: [
      'Ignore privacy policy because AI is a new field.',
      'Evaluate and update existing privacy, security, data-governance, and IP policies for AI use.',
      'Replace the privacy policy with a model card.',
      'Wait until an incident occurs.',
    ],
    answer: 1,
    explanation: 'BOK I.C.2 requires evaluating and updating existing policies so they cover AI. A model card does not replace organizational policy.',
    source: bok,
  },
  {
    id: 'aigp-p06',
    competency: 'II.A',
    prompt: 'A bank uses solely automated credit denial with legal effect. Which GDPR issue is most on point?',
    options: [
      'Article 22 automated decision-making, plus transparency and a lawful basis.',
      'Only copyright in the training set.',
      'Only the OECD labour-market recommendation.',
      'ISO/IEC 23894 certification.',
    ],
    answer: 0,
    explanation: 'GDPR Article 22 restricts solely automated decisions with legal or similarly significant effects. BOK II.A also requires transparency, lawful basis, and purpose limitation. 23894 is guidance, not a certificate.',
    source: gdpr,
  },
  {
    id: 'aigp-p07',
    competency: 'II.A',
    prompt: 'A hospital wants to train on identified radiology images “because the model needs more data.” Which privacy control is missing first?',
    options: [
      'Data minimization and a lawful basis, including sensitive-data rules.',
      'A larger GPU cluster.',
      'Renaming the project so it is not called AI.',
      'Publishing the images to improve transparency.',
    ],
    answer: 0,
    explanation: 'BOK II.A.2 and II.A.4 require minimization, privacy by design, and sensitive or special-category rules, including health and biometric data.',
    source: bok,
  },
  {
    id: 'aigp-p08',
    competency: 'II.B',
    prompt: 'A hiring model rejects applicants over 50 at a much higher rate, with no job-related justification. Which existing-law family is most directly implicated?',
    options: [
      'Nondiscrimination law in employment.',
      'Only ISO terminology in 22989.',
      'Only GPAI systemic-risk duties.',
      'Only the OECD research-investment recommendation.',
    ],
    answer: 0,
    explanation: 'BOK II.B.2 applies nondiscrimination laws in employment, credit, lending, housing, and insurance. Age discrimination in hiring is an employment nondiscrimination issue.',
    source: bok,
  },
  {
    id: 'aigp-p09',
    competency: 'II.B',
    prompt: 'A company markets a diagnostic model as “FDA-cleared and 99% accurate” with no such clearance or evidence. Which existing-law family fits best?',
    options: [
      'Consumer-protection law against unfair or deceptive practices.',
      'Only data-lineage documentation.',
      'Only the NIST Manage function.',
      'Only open-source licensing.',
    ],
    answer: 0,
    explanation: 'BOK II.B.3 applies consumer-protection laws against unfair and deceptive practices. A false clearance claim is a deception issue, not only a documentation issue.',
    source: bok,
  },
  {
    id: 'aigp-p10',
    competency: 'II.C',
    prompt: 'Under the EU AI Act, social scoring by public authorities that leads to unjustified detrimental treatment is:',
    options: [
      'Limited risk, requiring only a chatbot notice.',
      'A prohibited practice.',
      'Always high-risk but allowed after a DPIA.',
      'Out of scope because it is not generative.',
    ],
    answer: 1,
    explanation: 'The AI Act prohibits certain practices, including specified social scoring. Limited-risk transparency duties are a different tier. A DPIA does not legalize a prohibited practice.',
    source: aiAct,
  },
  {
    id: 'aigp-p11',
    competency: 'II.C',
    prompt: 'A GPAI model with systemic risk has extra duties beyond ordinary GPAI documentation. What is the governance point?',
    options: [
      'GPAI duties are identical for every model size.',
      'Systemic-risk GPAI has additional evaluation, mitigation, and incident duties.',
      'GPAI is always prohibited.',
      'GPAI duties apply only to deployers, never providers.',
    ],
    answer: 1,
    explanation: 'BOK II.C.4 asks for distinct GPAI duties, including systemic risk. The AI Act adds extra obligations for GPAI models with systemic risk.',
    source: aiAct,
  },
  {
    id: 'aigp-p12',
    competency: 'II.C',
    prompt: 'Korea’s AI Basic Act is in force. What is the accurate study fact from the public MSIT page?',
    options: [
      'It is a US federal statute that replaced HIPAA.',
      'It took effect 22 January 2026, with a grace period of at least one year, and names high-impact areas including healthcare and recruitment.',
      'It applies only to ISO-certified companies.',
      'It is the same instrument as the EU AI Act.',
    ],
    answer: 1,
    explanation: 'MSIT’s English page states the Act took effect 22 January 2026, with a grace period of at least one year, and lists high-impact areas including healthcare, recruitment, credit, transport, public services, and education.',
    source: korea,
  },
  {
    id: 'aigp-p13',
    competency: 'II.D',
    prompt: 'Which statement about ISO numbers is correct?',
    options: [
      '42001 is impact-assessment guidance; 42005 is management-system requirements.',
      '42001 is AI management system requirements; 42005 is AI system impact assessment guidance; 23894 has no natural digit decode.',
      '22989 is a risk-management certificate.',
      'The trailing digits are official exam topic codes.',
    ],
    answer: 1,
    explanation: 'ISO/IEC 42001 specifies AI management system requirements. ISO/IEC 42005 is impact-assessment guidance. 23894 is risk-management guidance with no natural decode. Catalog numbers are not exam topic codes.',
    source: iso42001,
  },
  {
    id: 'aigp-p14',
    competency: 'II.D',
    prompt: 'A team maps NIST AI RMF work only to Measure. Which function is still required to set culture, roles, and accountability?',
    options: [
      'Govern.',
      'Map, because mapping replaces governance.',
      'Only the Playbook’s Measure 2 category.',
      'ISO/IEC 22989.',
    ],
    answer: 0,
    explanation: 'NIST AI RMF 1.0 has four functions: Govern, Map, Measure, and Manage. Govern is cross-cutting and covers culture, roles, and accountability. Measure does not replace it.',
    source: nist,
  },
  {
    id: 'aigp-p15',
    competency: 'II.D',
    prompt: 'Besides the five OECD values-based principles, what else does the OECD AI package include?',
    options: [
      'Five recommendations for policymakers.',
      'A mandatory global AI certificate.',
      'The EU AI Act fine schedule.',
      'ISO/IEC 42005 clauses.',
    ],
    answer: 0,
    explanation: 'The OECD AI Principles include five values-based principles and five recommendations for policymakers. BOK II.D.1 asks for principles, framework, policies, and recommended practices.',
    source: oecd,
  },
  {
    id: 'aigp-p16',
    competency: 'III.A',
    prompt: 'Before building a triage model, the team skips use-case definition and impact assessment and starts coding. Which III.A step was skipped first?',
    options: [
      'Define business context and use case, then perform or review an impact assessment.',
      'Publish a post-market monitoring plan before any design exists.',
      'File an EU conformity mark on day one.',
      'Deactivate the production system.',
    ],
    answer: 0,
    explanation: 'BOK III.A starts with business context and use case, then impact assessment, then design policies and risk management. Post-market plans belong later, at release and use.',
    source: bok,
  },
  {
    id: 'aigp-p17',
    competency: 'III.B',
    prompt: 'Training data cannot be traced to a source, license, or collection date. Which III.B control is missing?',
    options: [
      'Data lineage and provenance.',
      'A larger context window.',
      'A deployer instruction manual only.',
      'An OECD international-cooperation memo.',
    ],
    answer: 0,
    explanation: 'BOK III.B.2 requires establishing and documenting data lineage and provenance. Without source, rights, and history, quality and lawful use cannot be shown.',
    source: bok,
  },
  {
    id: 'aigp-p18',
    competency: 'III.B',
    prompt: 'The team ran only accuracy on a held-out set. Which test family is still missing for III.B?',
    options: [
      'Bias, security, robustness, and interpretability tests, among others named in the BOK.',
      'Only a marketing A/B test.',
      'Only ISO certificate renewal.',
      'Only a press release.',
    ],
    answer: 0,
    explanation: 'BOK III.B.3 lists unit, integration, validation, performance, security, bias, and interpretability tests. Accuracy alone is not the full set.',
    source: bok,
  },
  {
    id: 'aigp-p19',
    competency: 'III.C',
    prompt: 'After launch, accuracy falls because the input population changed. What is the III.C issue?',
    options: [
      'Drift, which continuous monitoring and scheduled retraining are meant to catch.',
      'A prohibited social-scoring practice by definition.',
      'Proof that 42001 was the wrong catalog number.',
      'A reason to skip incident documentation.',
    ],
    answer: 0,
    explanation: 'BOK III.C requires continuous monitoring, maintenance, and incident analysis, including drift. Drift is a monitoring issue, not automatically a prohibited practice.',
    source: bok,
  },
  {
    id: 'aigp-p20',
    competency: 'III.C',
    prompt: 'What belongs in release readiness besides a passing accuracy number?',
    options: [
      'A model card or equivalent documentation, conformity checks where required, and a monitoring plan.',
      'Only a vendor logo.',
      'Only the OECD principle list.',
      'Deleting training logs to reduce storage.',
    ],
    answer: 0,
    explanation: 'BOK III.C.1 and III.C.6 require readiness assessment, documentation such as a model card, conformity where required, and public or user disclosures including post-market plans.',
    source: bok,
  },
  {
    id: 'aigp-p21',
    competency: 'IV.A',
    prompt: 'A clinic can buy a proprietary model, fine-tune an open model, or use RAG on its policies. What must IV.A evaluate?',
    options: [
      'Use-case context and the tradeoffs among model type, hosting, fine-tuning, RAG, and agentic options.',
      'Only which option has the shortest vendor name.',
      'Only whether the model is generative.',
      'Only ISO catalog order.',
    ],
    answer: 0,
    explanation: 'BOK IV.A covers use-case context and the differences among classic vs generative, proprietary vs open source, hosting, fine-tuning, RAG, and agentic options.',
    source: bok,
  },
  {
    id: 'aigp-p22',
    competency: 'IV.B',
    prompt: 'A vendor contract lets the vendor reuse clinic prompts to train future models and limits audit rights. What is the IV.B action?',
    options: [
      'Identify and evaluate key vendor or licensing terms and risks before deployment.',
      'Accept the terms because the model is proprietary.',
      'Treat the contract as out of scope for governance.',
      'Replace the contract review with a five-minute identifier drill.',
    ],
    answer: 0,
    explanation: 'BOK IV.B.2 and IV.B.3 require evaluating vendor or licensing terms and extra obligations when deploying a proprietary model.',
    source: bok,
  },
  {
    id: 'aigp-p23',
    competency: 'IV.C',
    prompt: 'Staff start using a summarizer to draft denial letters, a use the impact assessment never considered. What is the IV.C duty?',
    options: [
      'Forecast and reduce secondary or unintended uses and downstream harms.',
      'Ignore the new use because the original use case was approved.',
      'Wait for an ISO auditor to notice.',
      'Disable logging so the new use is not recorded.',
    ],
    answer: 0,
    explanation: 'BOK IV.C.5 requires forecasting and reducing secondary or unintended uses and downstream harms. An approved original use does not cover a new high-impact use.',
    source: bok,
  },
  {
    id: 'aigp-p24',
    competency: 'IV.C',
    prompt: 'A deployed model starts producing unsafe recommendations. What control must already exist?',
    options: [
      'A policy and controls to deactivate or localize the system.',
      'A requirement to keep the model running until the next annual audit.',
      'A ban on documenting the incident.',
      'A rule that only the vendor may pause the system, even if patients are at risk.',
    ],
    answer: 0,
    explanation: 'BOK IV.C.7 requires policy and controls to deactivate or localize the system. Incident documentation and monitoring are also required; waiting for an annual audit is not a deactivation control.',
    source: bok,
  },
  {
    id: 'aigp-p25',
    competency: 'II.D',
    prompt: 'The NIST AI RMF Playbook is best described as:',
    options: [
      'Suggested actions organized by Govern, Map, Measure, and Manage categories.',
      'A replacement for the EU AI Act.',
      'A certifiable management-system standard.',
      'A list of ISO catalog numbers.',
    ],
    answer: 0,
    explanation: 'The Playbook offers suggested actions aligned to AI RMF functions and categories. It is not a law, a certificate, or an ISO catalog.',
    source: playbook,
  },
  {
    id: 'aigp-p26',
    competency: 'I.C',
    prompt: 'A third-party model will process customer data. Which I.C control is required?',
    options: [
      'Third-party risk policies, assessments, and contracts.',
      'A public claim that vendors need no review.',
      'Only an internal hackathon.',
      'Deleting the vendor name from the inventory.',
    ],
    answer: 0,
    explanation: 'BOK I.C.3 requires creating, updating, and implementing third-party risk policies, assessments, and contracts.',
    source: bok,
  },
];

export const aigpExamFacts = {
  questions: 100,
  scored: 85,
  pretest: 15,
  minutes: 180,
  passingScaled: 300,
  scale: '100-500',
  source: iapp,
};

export function scoreAigpPractice(answers: Record<string, number>) {
  const items = aigpPractice.map(item => ({
    id: item.id,
    correct: answers[item.id] === item.answer,
  }));
  const correct = items.filter(item => item.correct).length;
  return { correct, total: aigpPractice.length, items };
}
