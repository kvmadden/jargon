import { workCases } from './range/newCases';
import { careerCases } from './career-cases';
import { interviewTracks } from './study-path';
import { appliedEvidenceCases } from './applied-evidence';
import { qualityVariants } from './quality-variants';
import { variantCases } from './variants';
import { customerCases } from './customer';
import { managedCareCases } from './managed-care';
import { qualityCases } from './quality';
import { launchCases } from './launch';
import { examCases } from './exams';
import { technologyCases } from './technology';
import { systemsCases } from './systems';
import { methodsCases } from './methods';
import { qualityDepthCases } from './quality-depth';
import { transferCases } from './transfer';
import type { PracticeCase } from './types';

export const weeks = [...qualityCases, ...launchCases];
export const groups = [
  { id: 'weeks', title: 'seven weeks in pharmacy', items: weeks },
  { id: 'managed-care', title: 'managed care & healthcare quality', items: managedCareCases },
  { id: 'field-decisions', title: 'field leadership decisions', items: careerCases },
  { id: 'quality', title: 'quality and biostatistics', items: [
    ...examCases.filter(c => ['exam-biostats', 'exam-six-sigma'].includes(c.id)), ...methodsCases,
    ...qualityDepthCases, ...qualityVariants,
  ] },
  { id: 'systems', title: 'health IT, FHIR and project work', items: [
    ...examCases.filter(c => ['exam-health-it', 'exam-fhir'].includes(c.id)), ...systemsCases,
    ...[...transferCases, ...variantCases].filter(c => c.id.startsWith('interop-')),
  ] },
  { id: 'agents', title: 'AI and Copilot Studio', items: [
    ...examCases.filter(c => ['exam-copilot', 'exam-mcp'].includes(c.id)),
    ...technologyCases.filter(c => !c.programIds.includes('pharma-channel')),
    ...[...transferCases, ...variantCases].filter(c => c.id.startsWith('applied-')),
  ] },
  { id: 'evidence', title: 'biopharma and evidence', items: [
    ...customerCases, ...appliedEvidenceCases,
    ...examCases.filter(c => c.id === 'exam-real-world-evidence'),
    ...technologyCases.filter(c => c.programIds.includes('pharma-channel')),
    ...[...transferCases, ...variantCases].filter(c => c.id.startsWith('industry-')),
  ] },
  { id: 'coding', title: 'software development', items: workCases.filter(c => c.id.startsWith('code-')) },
  { id: 'bi', title: 'Power BI', items: workCases.filter(c => c.id.startsWith('bi-')) },
];
export const cases: PracticeCase[] = groups.flatMap(group => group.items);

// Project the catalog into interview topics without creating duplicate cases or progress.
export const interviewGroups = interviewTracks.map(({ id, title, keys }) => ({
  id, title, items: keys.map(key => cases.find(item => item.id === key)!),
}));
export const interviewCases = interviewGroups.flatMap(group => group.items);

// Optional branches from the seven-week path. Reuse the same case record
// whether it was opened from a course, the catalog or an earlier case.
export const extensions: Record<string, string> = {
  'ai-review': 'applied-holdout', 'ops-capacity': 'delivery',
  'mc-measures': 'customer-time-to-fill', 'mc-access': 'systems-authorization', 'mc-pdc': 'coverage',
  'mc-equity': 'improvement', 'mc-variation': 'variant-individuals', 'mc-safety': 'methods-fmea',
  'mc-value': 'economics',
  coverage: 'depth-d08', stars: 'depth-supd', improvement: 'depth-screening',
  governance: 'depth-culture', launch: 'customer-pbr', support: 'customer-time-to-fill',
  economics: 'customer-outreach', delivery: 'customer-review', decision: 'depth-forest',
  'exam-biostats': 'depth-benefit-harm', 'methods-testing': 'depth-anova',
  'methods-fmea': 'depth-risk', 'systems-bundles': 'interop-envelope',
  'systems-profiles': 'interop-preserve-meaning', 'systems-provenance': 'interop-source-and-access',
  'exam-fhir': 'interop-find-and-fetch', 'exam-mcp': 'applied-mcp-transport',
  'tech-review-scope': 'applied-instruction-scope', 'tech-release': 'applied-holdout',
  'exam-real-world-evidence': 'industry-claims-history', 'tech-trial-delivery': 'industry-safety-handoff',
  'tech-trial-evidence': 'industry-digital-validation', 'industry-safety-handoff': 'industry-signed-record',
  'customer-pbr': 'industry-buy-and-bill', 'depth-culture': 'depth-risk', 'methods-capability': 'variant-individuals',
};

export function matches(item: PracticeCase, program?: string, terms?: string[]) {
  if (terms) return item.termIds.some(id => terms.includes(id));
  return !program || item.programIds.includes(program);
}
