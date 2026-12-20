export type SourceRecord = {
  id: string;
  title: string;
  url: string;
  role: string;
  verified: string;
};

// Dated inventory for teaching. BOK competency coverage is mapped in coverage.ts.
export const aigpSources: SourceRecord[] = [
  {
    id: 'bok-2.1',
    title: 'IAPP AIGP Body of Knowledge and Exam Blueprint v2.1.0',
    url: 'https://prod.iapp.org/media/pdf/certification/AIGP_Cert_BOK_2025_FINAL_v2.1.0.pdf',
    role: 'Defines examinable scope. Effective 2 February 2026. Domains I–IV. Core ISO AI standards named in II.D: 22989, 42001, 42005.',
    verified: '2026-12-19',
  },
  {
    id: 'study-guide',
    title: 'IAPP AIGP study guide, effective February 2026',
    url: 'https://pages.iapp.org/rs/138-EZM-042/images/AIGP%20FSG.pdf',
    role: 'Public outline and three sample questions. Samples are definition, purpose and monitoring items, not a full practice exam.',
    verified: '2026-12-19',
  },
  {
    id: 'aigp-exam-store',
    title: 'IAPP store: AIGP exam',
    url: 'https://store.iapp.org/aigp-exam/',
    role: 'Nonmember $799, member $649. 100 questions, 2.75 hours plus a 15-minute break, complete within one year. Pearson VUE center or OnVUE.',
    verified: '2026-12-19',
  },
  {
    id: 'aigp-textbook-digital',
    title: 'IAPP store: AI Governance digital textbook',
    url: 'https://store.iapp.org/ai-governance-from-strategy-to-execution-digital/',
    role: 'Official textbook. Nonmember $75, member $65. Store format is Digital. EPUB, PDF and DRM are not named.',
    verified: '2026-12-19',
  },
  {
    id: 'aigp-practice-exam',
    title: 'IAPP store: AIGP practice exam digital',
    url: 'https://store.iapp.org/aigp-practice-exam-digital/',
    role: 'Nonmember $60, member $50. 100 questions presented in a PDF, with answers and explanations, via MyIAPP.',
    verified: '2026-12-19',
  },
  {
    id: 'iapp-schedule',
    title: 'IAPP: schedule an exam',
    url: 'https://iapp.org/certify/schedule-an-exam',
    role: 'Schedule at least 24 hours ahead. Purchased exams valid one year. In-person reschedule 48 hours before start. Pearson VUE / OnVUE.',
    verified: '2026-12-19',
  },
  {
    id: 'iapp-handbook',
    title: 'IAPP certification handbook v5.3.2',
    url: 'https://assets.contentstack.io/v3/assets/bltd4dd5b2d705252bc/blteb8b5d531fd78971/IAPP-Certification_Handbook.pdf',
    role: 'Same 24-hour schedule rule. In-person reschedule or cancel up to 48 hours prior. OnVUE reschedule or cancel up to 15 minutes past start. Scaled 100–500, pass 300.',
    verified: '2026-12-19',
  },
  {
    id: 'pearson-iapp',
    title: 'Pearson VUE: IAPP certification examinations',
    url: 'https://www.pearsonvue.com/us/en/iapp.html',
    role: 'Pearson page last updated 2026-09-03. Links the handbook, sample questions and OnVUE. Does not itself restate the 24-hour rule.',
    verified: '2026-12-19',
  },
  {
    id: 'nahq-apply',
    title: 'NAHQ: apply to take the CPHQ',
    url: 'https://www.nahq.org/credentials/cphq-certified-professional-in-healthcare-quality/apply/',
    role: 'US nonmember $714, standard/CPHQ/student $500, premium $357. PSI scheduling. US 90 days from application. Reschedule at least 48 hours ahead.',
    verified: '2026-12-19',
  },
  {
    id: 'nahq-handbook',
    title: 'NAHQ 2026 US CPHQ candidate handbook V.2026.7',
    url: 'https://cdn.nahq.org/wp-content/uploads/2022/01/2026-US-handbook_V.2026.7.pdf',
    role: '140 questions: 125 scored plus 15 pretest. 3 hours. PSI. Standard and CPHQ members $500 online. Nonmembers $714 online. 90-day US window. Reschedule at least 48 hours ahead.',
    verified: '2026-12-19',
  },
  {
    id: 'nahq-overview',
    title: 'NAHQ: CPHQ overview',
    url: 'https://www.nahq.org/credentials/cphq-certified-professional-in-healthcare-quality/',
    role: 'Disagrees with the apply page and 2026 handbook on the US standard-member fee: overview lists $549. Nonmember remains $714. 125 scored plus 15 pretest. 3 hours. PSI.',
    verified: '2026-12-19',
  },
  {
    id: 'eu-ai-act',
    title: 'Regulation (EU) 2024/1689, EU AI Act',
    url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    role: 'Primary legislation for AI-specific EU duties and roles.',
    verified: '2026-12-19',
  },
  {
    id: 'gdpr',
    title: 'Regulation (EU) 2016/679, GDPR',
    url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
    role: 'Primary privacy law applied to AI, including Articles 22 and 35.',
    verified: '2026-12-19',
  },
  {
    id: 'nist-rmf',
    title: 'NIST AI Risk Management Framework',
    url: 'https://www.nist.gov/itl/ai-risk-management-framework',
    role: 'Voluntary AI risk framework named in the BOK. Teach published 1.0 functions unless an official exam notice changes that.',
    verified: '2026-12-19',
  },
  {
    id: 'oecd',
    title: 'OECD AI Principles',
    url: 'https://www.oecd.org/en/topics/ai-principles.html',
    role: 'Five values-based principles, adopted 2019 and updated May 2024.',
    verified: '2026-12-19',
  },
  {
    id: 'iso-42001',
    title: 'ISO/IEC 42001:2023',
    url: 'https://www.iso.org/standard/81230.html',
    role: 'AI management system requirements. SC 42.',
    verified: '2026-12-19',
  },
  {
    id: 'iso-42005',
    title: 'ISO/IEC 42005:2025',
    url: 'https://www.iso.org/standard/42005',
    role: 'AI system impact assessment guidance. SC 42.',
    verified: '2026-12-19',
  },
  {
    id: 'iso-22989',
    title: 'ISO/IEC 22989:2022',
    url: 'https://www.iso.org/standard/74296.html',
    role: 'AI concepts and terminology. SC 42.',
    verified: '2026-12-19',
  },
  {
    id: 'iso-23894',
    title: 'ISO/IEC 23894:2023',
    url: 'https://www.iso.org/standard/77304.html',
    role: 'AI risk management guidance. Supporting knowledge; catalog number has no natural decode.',
    verified: '2026-12-19',
  },
  {
    id: 'nist-playbook',
    title: 'NIST AI RMF Playbook',
    url: 'https://airc.nist.gov/airmf-resources/playbook/',
    role: 'Voluntary suggested actions for AI RMF categories and subcategories.',
    verified: '2026-12-19',
  },
  {
    id: 'korea-ai-basic-act',
    title: 'MSIT: Korea AI Basic Act',
    url: 'https://www.msit.go.kr/eng/bbs/view.do?bbsSeqNo=42&mId=4&nttSeqNo=1214&sCode=eng',
    role: 'In force 22 January 2026, with a grace period of at least one year. High-impact areas include healthcare, recruitment, credit, transport, public services and education.',
    verified: '2026-12-19',
  },
];
