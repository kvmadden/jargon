import type { AigpTimedItem } from './timed-exam';

const bok = 'https://prod.iapp.org/media/pdf/certification/AIGP_Cert_BOK_2025_FINAL_v2.1.0.pdf';
const nist = 'https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf';
const aiAct = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689';
const gdpr = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679';
const iso42001 = 'https://www.iso.org/standard/81230.html';
const korea = 'https://www.msit.go.kr/eng/bbs/view.do?bbsSeqNo=42&mId=4&nttSeqNo=1214&sCode=eng';
const wipo = 'https://www.wipo.int/about-ip/en/';

function item(
  n: number,
  competency: string,
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  explanation: string,
  source: string,
): AigpTimedItem {
  return {
    id: 'aigp-s' + String(n).padStart(3, '0'),
    competency,
    domain: competency.startsWith('IV') ? 'IV' : competency.startsWith('III') ? 'III' : competency.startsWith('II') ? 'II' : 'I',
    prompt,
    options,
    answer,
    explanation,
    source,
  };
}

export type AigpShortSet = {
  id: string;
  title: string;
  items: AigpTimedItem[];
};

// Original 5-question short sets written from public BOK v2.1 and other public
// official pages. Not an official IAPP exam. Not copied from the textbook, the
// paid practice exam, unofficial dumps, or the 100-question set.
const shortItems: AigpTimedItem[] = [
  item(1, 'I.A', 'A vendor says a tool is not AI because it never generates text or images. It still ranks insurance claims with a trained model. What does I.A require you to notice?',
    ['Only generative systems are AI, so ranking is out of scope.', 'A trained ranking model can be an AI system even when it produces no generated media.', 'Insurance software is never AI.', 'ISO catalog order decides whether ranking is AI.'],
    1, 'BOK I.A asks for generally accepted definitions and types of AI. Generative tools are one type, not the whole definition.', bok),
  item(2, 'II.A', 'A clinic wants to reuse appointment notes to train a marketing model. The original notice covered care scheduling only. What should be checked first?',
    ['Purpose limitation, lawful basis, and whether the new use is compatible with the original purpose.', 'Only whether the model is generative.', 'Only the GPU vendor.', 'Only whether the notes are stored on-premise.'],
    0, 'BOK II.A applies transparency, lawful basis and purpose limitation to AI. A new incompatible purpose is not covered by the old notice.', gdpr),
  item(3, 'III.A', 'A team starts coding a triage model before naming the decision it will support, the users, or the harm if it is wrong. Which III.A step was skipped?',
    ['Defining business context and the use case.', 'Buying the official textbook.', 'Printing an ISO catalog number.', 'Waiting for a public incident.'],
    0, 'BOK III.A.1 requires defining business context and use case before treating the build as governed.', bok),
  item(4, 'IV.A', 'A hospital wants a generative assistant that will retrieve internal policies. Leadership treats this as identical to buying a small on-device classifier. What should IV.A keep distinct?',
    ['Classic vs generative systems, and options such as RAG, fine-tuning, cloud or on-premise.', 'Only the vendor logo.', 'Only whether staff like chat interfaces.', 'Only ISO catalog order.'],
    0, 'BOK IV.A.2 and IV.A.3 distinguish classic vs generative systems and deployment options such as RAG, fine-tuning, cloud and on-premise.', bok),
  item(5, 'I.B', 'A vendor built the model, a clinic uses it on its patients, and a nurse reads the score. Which I.B distinction matters first?',
    ['Developer, deployer and user can be different roles with different duties.', 'Whoever clicks last is the only accountable party.', 'Vendors have no role once a clinic buys a license.', 'Users and developers are the same role under I.B.'],
    0, 'BOK I.B.5 asks organizations to identify differences among developers, providers, deployers and users.', bok),

  item(6, 'I.A', 'A model is accurate on last year’s files, then fails after a product change because the old input-outcome link no longer holds. Which I.A idea is most on point?',
    ['Concept drift: the relationship between inputs and outcomes changed.', 'A privacy notice update, because accuracy is only a privacy issue.', 'ISO 22989 certification, because terminology failed.', 'A rule that accuracy never needs later review.'],
    0, 'BOK I.A names unique AI characteristics that need governance. Concept drift is a change in the input-outcome relationship, not merely a new privacy notice.', bok),
  item(7, 'II.B', 'A lender’s model offers worse terms to one protected group, with no documented business need. Which II.B family is most directly implicated?',
    ['Nondiscrimination law in credit or lending.', 'Only ISO terminology in 22989.', 'Only GPAI systemic-risk duties.', 'Only the OECD research-investment recommendation.'],
    0, 'BOK II.B.2 applies nondiscrimination laws in employment, credit, lending, housing and insurance.', bok),
  item(8, 'III.B', 'Training rows and test rows come from the same patient visits, so the test score looks excellent. What III.B problem is this?',
    ['Leakage: the test set is not independent of training.', 'A successful privacy-by-design control.', 'Proof that lineage is unnecessary.', 'A GPAI systemic-risk evaluation.'],
    0, 'BOK III.B requires fit-for-purpose data and documented training and testing. A leaked test set cannot show real performance.', bok),
  item(9, 'IV.B', 'Before go-live, nobody reviewed the vendor license for training rights, audit rights, or who is liable if the model is wrong. Which IV.B activity is missing?',
    ['Identifying and evaluating key vendor or licensing terms and risks.', 'A ban on reading contracts.', 'A rule that proprietary models have no extra duties.', 'A requirement to skip impact assessment.'],
    0, 'BOK IV.B.2 requires identifying and evaluating key vendor or licensing terms and risks. IV.B.3 adds extra obligations when deploying a proprietary model.', bok),
  item(10, 'II.C', 'A public body ranks residents for benefits using unrelated social behavior, then cuts services for people with a low score. Under the EU AI Act, this is closest to:',
    ['A limited-risk chatbot that needs only a notice.', 'A prohibited social-scoring practice.', 'A high-risk system that is always allowed after a DPIA.', 'Out of scope because it is not generative.'],
    1, 'The AI Act prohibits specified social scoring that leads to unjustified detrimental treatment. A DPIA does not legalize a prohibited practice.', aiAct),

  item(11, 'I.B', 'A 12-person nonprofit copies a global bank’s AI board charter and calls the program done. What should I.B check?',
    ['Whether the nonprofit can keep the bank’s logo.', 'Whether the approach fits this organization’s size, maturity, products and risk tolerance.', 'Whether the nonprofit has already sat the AIGP exam.', 'Whether NIST has certified the nonprofit.'],
    1, 'BOK I.B.4 requires differentiating governance by size, maturity, industry, products, objectives and risk tolerance.', bok),
  item(12, 'II.B', 'A team scrapes a publisher’s articles to train a model and says copyright does not apply because the model is internal. What is the accurate II.B point?',
    ['Internal use automatically makes the training lawful.', 'Copyright can still limit training-data use; internal use does not settle the question.', 'Copyright never applies to AI.', 'Only patents matter for training data.'],
    1, 'BOK II.B.1 applies intellectual-property laws, including limits on training data. Facts, licenses and jurisdiction still matter.', wipo),
  item(13, 'III.C', 'Before release, the team has a model card draft but no check that residual risk, instructions for use, or required conformity work is done. Which III.C step is incomplete?',
    ['Release readiness, including model card and conformity requirements.', 'A requirement to hide the model card.', 'A ban on instructions for use.', 'A rule that monitoring starts only after an incident.'],
    0, 'BOK III.C.1 requires assessing readiness, including model card and conformity requirements.', bok),
  item(14, 'IV.C', 'Staff start using the live model for a second purpose the original deployment never assessed. Which IV.C duty is most on point?',
    ['Forecasting and reducing secondary or unintended uses and downstream harms.', 'A requirement to encourage unassessed reuse.', 'A ban on user training.', 'A rule that monitoring never covers new uses.'],
    0, 'BOK IV.C.5 requires forecasting and reducing secondary or unintended uses and downstream harms.', bok),
  item(15, 'II.D', 'A team needs an AI management system it can operate and later certify, not only a one-time impact memo. Which standard is the requirements source named in the BOK?',
    ['ISO/IEC 42001.', 'ISO/IEC 22989, because terminology is a certificate.', 'The IAPP store page.', 'The OECD labour recommendation.'],
    0, 'BOK II.D.3 names ISO/IEC 42001 among the core ISO AI standards. 42001 specifies AI management system requirements.', iso42001),

  item(16, 'I.C', 'The company AI policy covers launch, but vendor contracts never mention training rights, deletion or subprocessors. Which I.C control is still open?',
    ['Third-party risk policies, assessments and contracts.', 'A ban on written contracts.', 'A rule that only ISO 22989 can review vendors.', 'A requirement to skip procurement.'],
    0, 'BOK I.C.3 requires third-party risk policies, assessments and contracts, not only an internal launch policy.', bok),
  item(17, 'II.C', 'Korea’s public MSIT page is used in the BOK mainly to show that:',
    ['Korea replaced the EU AI Act worldwide.', 'An AI-specific statute can exist outside the EU, with its own high-impact uses and dates.', 'Only US federal law governs AI.', 'ISO 42001 is a Korean statute.'],
    1, 'BOK II.C.7 names the Korean AI Basic Law and notes that US AI law is not one statute. MSIT’s page is the public source for Korea’s dates and high-impact areas.', korea),
  item(18, 'III.A', 'Design review lists accuracy only. Nobody mapped who can be harmed, how severe the harm is, or which mitigation comes first. Which III.A practice is missing?',
    ['A harms matrix and a mitigation hierarchy.', 'A larger marketing budget.', 'A ban on documentation.', 'A rule that pilots are never allowed.'],
    0, 'BOK III.A.4 includes identifying and managing design risks with a harms matrix, mitigation hierarchy, mapping, benchmarks and pilots.', bok),
  item(19, 'IV.A', 'The intended users have never been trained, the local data differ from the vendor’s test set, and the workflow cannot absorb a wrong score. Which IV.A context is missing?',
    ['Use-case context, including objectives, performance, data, ethics and workforce readiness.', 'Only a larger screen.', 'Only a public accuracy slogan.', 'Only an internal hackathon.'],
    0, 'BOK IV.A.1 requires understanding use-case context, including objectives, performance, data, ethics and workforce readiness.', bok),
  item(20, 'II.D', 'NIST’s AI RMF is being used as if it were a binding statute. What is the II.D correction?',
    ['The AI RMF is a voluntary framework with Govern, Map, Measure and Manage, not a law.', 'The AI RMF is the EU AI Act under another name.', 'The AI RMF issues the AIGP credential.', 'The AI RMF is ISO/IEC 42005.'],
    0, 'BOK II.D.2 covers the NIST AI RMF. It is a voluntary framework, not a statute and not the AIGP credential.', nist),
];

export const aigpShortSets: AigpShortSet[] = [
  { id: '1', title: 'short set 1', items: shortItems.slice(0, 5) },
  { id: '2', title: 'short set 2', items: shortItems.slice(5, 10) },
  { id: '3', title: 'short set 3', items: shortItems.slice(10, 15) },
  { id: '4', title: 'short set 4', items: shortItems.slice(15, 20) },
];

export const aigpShortExam = shortItems;

export const aigpShortExamFacts = {
  questionsPerSet: 5,
  sets: aigpShortSets.length,
  questions: shortItems.length,
  minutes: 8,
  label: 'practice, not an official IAPP exam',
  source: bok,
};

export function shortSetById(id: string | null) {
  return aigpShortSets.find(set => set.id === id) ?? null;
}

export function scoreAigpShortSet(items: AigpTimedItem[], answers: Record<string, number>) {
  const rows = items.map(row => ({
    id: row.id,
    competency: row.competency,
    domain: row.domain,
    correct: answers[row.id] === row.answer,
    answered: answers[row.id] !== undefined,
  }));
  const correct = rows.filter(row => row.correct).length;
  const answered = rows.filter(row => row.answered).length;
  const domains = (['I', 'II', 'III', 'IV'] as const).map(domain => {
    const group = rows.filter(row => row.domain === domain);
    return { domain, correct: group.filter(row => row.correct).length, total: group.length };
  });
  return { correct, answered, total: items.length, items: rows, domains };
}

export function shortExamDomains() {
  return [...new Set(shortItems.map(row => row.domain))];
}
