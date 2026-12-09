import type { Domain, PathId } from './database.types';
import { pathsForDomain } from './domains';

export const GUIDED_PROGRAM_IDS = [
  'agentic-era-operator',
  'copilot-studio-lab',
  'pl300-power-bi',
  'ai-agent-evals',
  'payer-pbm',
  'pharma-channel',
  'pmp-exam',
] as const;

export type GuidedProgramId = (typeof GUIDED_PROGRAM_IDS)[number];

export interface GuidedProgramModule {
  id: string;
  number: number;
  title: string;
  theme: string;
  summary: string;
  termIds: readonly string[];
}

export interface GuidedProgram {
  id: GuidedProgramId;
  title: string;
  eyebrow: string;
  subtitle: string;
  domain: Domain;
  pathId: PathId;
  duration: string;
  modules: readonly GuidedProgramModule[];
}

const AGENTIC_ERA_MODULES = [
  {
    id: 'power-on',
    number: 1,
    title: 'power on',
    theme: 'past',
    summary: 'From explicit rules to the transformer breakthrough behind modern generative AI.',
    termIds: [
      'era-rules-based-system',
      'era-expert-system',
      'era-machine-learning',
      'era-deep-learning',
      'era-transformer',
      'era-generative-ai',
      'era-large-language-model',
    ],
  },
  {
    id: 'grayskull',
    number: 2,
    title: 'grayskull',
    theme: 'present',
    summary: 'The model, product, context, evidence, permissions, and guardrails around an assistant.',
    termIds: [
      'era-ai-assistant',
      'era-enterprise-ai',
      'era-context-window',
      'era-grounding',
      'era-hallucination',
      'era-guardrail',
    ],
  },
  {
    id: 'the-sword',
    number: 3,
    title: 'the sword',
    theme: 'delegation',
    summary: 'Turn a vague prompt into an outcome, context, boundaries, and proof.',
    termIds: [
      'era-delegation-brief',
      'era-iteration',
      'era-verification-workflow',
    ],
  },
  {
    id: 'battle-cat',
    number: 4,
    title: 'battle cat',
    theme: 'tools',
    summary: 'Understand what changes when an assistant can read or act through approved tools.',
    termIds: [
      'era-tool-use',
      'era-human-in-the-loop',
    ],
  },
  {
    id: 'the-veil',
    number: 5,
    title: 'the veil',
    theme: 'redesign',
    summary: 'Redesign a workflow around a measurable outcome instead of wrapping it in chat.',
    termIds: [
      'era-workflow-redesign',
      'era-measurable-delta',
    ],
  },
  {
    id: 'agents-of-eternia',
    number: 6,
    title: 'agents of eternia',
    theme: 'agents',
    summary: 'Move from one response to a tool-using loop with observations and governed memory.',
    termIds: [
      'era-agentic-workflow',
      'era-agent',
      'era-agent-loop',
      'era-persistent-memory',
    ],
  },
  {
    id: 'build-your-minion',
    number: 7,
    title: 'build your minion',
    theme: 'control',
    summary: 'Define the approvals, stop conditions, and autonomy boundary before a run begins.',
    termIds: [
      'era-approval-gate',
      'era-stopping-condition',
      'era-autonomy-boundary',
    ],
  },
  {
    id: 'the-iron-throne',
    number: 8,
    title: 'the iron throne',
    theme: 'future',
    summary: 'Reason about orchestration, mixed teams, and the agentic operating-system direction.',
    termIds: [
      'era-orchestration',
      'era-mixed-human-agent-team',
      'era-agentic-operating-system',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

const COPILOT_STUDIO_MODULES = [
  {
    id: 'build-the-agent',
    number: 1,
    title: 'build the agent',
    theme: 'setup',
    summary: 'Create the agent in the new harness and set what locks after the first save.',
    termIds: [
      'cps-copilot-harness',
      'cps-agent-instructions',
      'cps-suggested-prompts',
      'cps-primary-language-solution',
      'cps-moderation-level',
    ],
  },
  {
    id: 'knowledge-and-skills',
    number: 2,
    title: 'knowledge and skills',
    theme: 'grounding',
    summary: 'Pick a model, add knowledge, turn off web search and manage skills.',
    termIds: [
      'cps-model-selection',
      'cps-knowledge-source',
      'cps-public-website-search',
      'cps-skill',
      'cps-skill-description',
    ],
  },
  {
    id: 'agent-workflows',
    number: 3,
    title: 'agent workflows',
    theme: 'workflows',
    summary: 'Build a workflow with its required cards, inputs and a human handoff.',
    termIds: [
      'cps-agent-workflow',
      'cps-workflow-trigger-response',
      'cps-workflow-input',
      'cps-human-handoff',
    ],
  },
  {
    id: 'tools-and-publish',
    number: 4,
    title: 'tools and publish',
    theme: 'release',
    summary: 'Add tools, fill their inputs, then publish and share the agent.',
    termIds: [
      'cps-tool',
      'cps-tool-input-fill',
      'cps-publish',
      'cps-share',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

const PL300_MODULES = [
  {
    id: 'prepare-the-data',
    number: 1,
    title: 'prepare the data',
    theme: 'power query',
    summary: 'Connect, profile, clean, shape and load data in Power Query.',
    termIds: [
      'pl300-storage-mode',
      'pl300-column-profiling',
      'pl300-merge-append',
      'pl300-reference-duplicate',
      'pl300-unpivot',
    ],
  },
  {
    id: 'model-the-data',
    number: 2,
    title: 'model the data',
    theme: 'dax',
    summary: 'Star schema, relationships, the date table and DAX measures.',
    termIds: [
      'pl300-star-schema',
      'pl300-role-playing-dimension',
      'pl300-measure-vs-column',
      'pl300-calculate',
      'pl300-marked-date-table',
      'pl300-semi-additive',
    ],
  },
  {
    id: 'visualize-and-analyze',
    number: 3,
    title: 'visualize and analyze',
    theme: 'reports',
    summary: 'Interactions, drillthrough, AI visuals, paginated reports and forecasts.',
    termIds: [
      'pl300-edit-interactions',
      'pl300-drillthrough',
      'pl300-key-influencers',
      'pl300-paginated-report',
      'pl300-forecast',
    ],
  },
  {
    id: 'manage-and-secure',
    number: 4,
    title: 'manage and secure',
    theme: 'service',
    summary: 'Workspace roles, row-level security, gateways and endorsement.',
    termIds: [
      'pl300-workspace-roles',
      'pl300-row-level-security',
      'pl300-gateway',
      'pl300-endorsement',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

const AGENT_EVALS_MODULES = [
  {
    id: 'why-agents-need-evals',
    number: 1,
    title: 'why agents need evals',
    theme: 'foundations',
    summary: 'Why agents need scored examples, and the router, skills and memory you will evaluate.',
    termIds: [
      'eva-eval-vs-testing',
      'eva-router',
      'eva-skill',
      'eva-agent-memory',
      'eva-eval-set',
    ],
  },
  {
    id: 'tracing',
    number: 2,
    title: 'tracing',
    theme: 'observability',
    summary: 'See every step with instrumentation, traces and spans.',
    termIds: [
      'eva-observability',
      'eva-instrumentation',
      'eva-trace',
      'eva-span',
      'eva-opentelemetry',
    ],
  },
  {
    id: 'evaluating-each-piece',
    number: 3,
    title: 'evaluating each piece',
    theme: 'evaluators',
    summary: 'Pick code, judge or human checks, then score the router, skills and path.',
    termIds: [
      'eva-code-based-eval',
      'eva-llm-as-judge',
      'eva-human-annotation',
      'eva-router-eval',
      'eva-skill-eval',
      'eva-trajectory-eval',
      'eva-convergence-score',
    ],
  },
  {
    id: 'improve-and-monitor',
    number: 4,
    title: 'improve and monitor',
    theme: 'experiments',
    summary: 'Compare versions with experiments, trust your judge and watch production.',
    termIds: [
      'eva-experiment',
      'eva-regression',
      'eva-judge-validation',
      'eva-label-design',
      'eva-production-monitoring',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

const PAYER_PBM_MODULES = [
  {
    id: 'stars-and-quality',
    number: 1,
    title: 'stars and quality',
    theme: 'medicare stars',
    summary: 'How Star Ratings, cut points and the pharmacy measures decide plan revenue.',
    termIds: [
      'pbm-star-ratings',
      'pbm-cutpoints',
      'pbm-pdc',
      'pbm-adherence-measures',
      'pbm-supd',
      'pbm-mtm-cmr',
    ],
  },
  {
    id: 'money-flows',
    number: 2,
    title: 'money flows',
    theme: 'economics',
    summary: 'MLR, rebates, spread and pass-through pricing, MAC lists and DIR.',
    termIds: [
      'pbm-mlr',
      'pbm-rebate',
      'pbm-spread-pricing',
      'pbm-pass-through',
      'pbm-mac-list',
      'pbm-dir-fees',
    ],
  },
  {
    id: 'benefit-design',
    number: 3,
    title: 'benefit design',
    theme: 'formulary',
    summary: 'Tiers, exclusions, protected classes, utilization management and specialty.',
    termIds: [
      'pbm-formulary-tier',
      'pbm-formulary-exclusion',
      'pbm-protected-classes',
      'pbm-prior-authorization',
      'pbm-step-therapy',
      'pbm-specialty-pharmacy',
    ],
  },
  {
    id: 'policy-and-plumbing',
    number: 4,
    title: 'policy and plumbing',
    theme: 'policy',
    summary: 'The IRA changes, the claim standard and the 340B program.',
    termIds: [
      'pbm-ira-part-d-redesign',
      'pbm-prescription-payment-plan',
      'pbm-drug-price-negotiation',
      'pbm-ncpdp-telecom',
      'pbm-bin-pcn',
      'pbm-340b',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

const PHARMA_CHANNEL_MODULES = [
  {
    id: 'price-and-gross-to-net',
    number: 1,
    title: 'price and gross-to-net',
    theme: 'pricing',
    summary: 'WAC, AMP, best price, gross-to-net and chargebacks.',
    termIds: [
      'phc-wac',
      'phc-amp',
      'phc-best-price',
      'phc-gross-to-net',
      'phc-chargeback',
    ],
  },
  {
    id: 'the-channel-and-its-data',
    number: 2,
    title: 'the channel and its data',
    theme: 'distribution',
    summary: 'Wholesalers, 852 and 867 feeds, data agreements and specialty channels.',
    termIds: [
      'phc-wholesalers',
      'phc-edi-852',
      'phc-edi-867',
      'phc-bona-fide-service-fee',
      'phc-specialty-distribution',
      'phc-limited-distribution',
    ],
  },
  {
    id: 'access-support-and-the-rules',
    number: 3,
    title: 'access, support and the rules',
    theme: 'legal and regulatory',
    summary: 'Copay cards, hubs, the Anti-Kickback Statute, safe harbors and the PhRMA Code.',
    termIds: [
      'phc-copay-card',
      'phc-federal-program-exclusion',
      'phc-hub-services',
      'phc-anti-kickback-statute',
      'phc-safe-harbor',
      'phc-phrma-code',
    ],
  },
  {
    id: 'launch-accounts-and-vaccines',
    number: 4,
    title: 'launch, accounts and vaccines',
    theme: 'execution',
    summary: 'Launch, lifecycle, plans, account work and the adult vaccine channel.',
    termIds: [
      'phc-launch-readiness',
      'phc-lifecycle-management',
      'phc-brand-plan',
      'phc-market-access-vs-account-management',
      'phc-pharmacy-kpi-review',
      'phc-acip',
      'phc-pharmacist-immunization-authority',
      'phc-vaccines-part-b-vs-part-d',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

// PMP exam drill. Five modules weighted to the PMI PMP Examination Content
// Outline (July 2026): People 33 percent, Process 41 percent, Business
// Environment 26 percent, with about 40 percent of items predictive and 60
// percent adaptive or hybrid.
// Source: https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf
const PMP_EXAM_MODULES = [
  {
    id: 'leading-people',
    number: 1,
    title: 'leading people',
    theme: 'people',
    summary: 'Servant leadership, ground rules, stakeholders and who owns what.',
    termIds: [
      'pmp-servant-leadership',
      'pmp-team-charter',
      'pmp-stakeholder-register',
      'pmp-power-interest-grid',
      'pmp-raci-chart',
    ],
  },
  {
    id: 'scope-schedule-and-reserves',
    number: 2,
    title: 'scope, schedule and reserves',
    theme: 'process, predictive',
    summary: 'Breaking down scope, finding the critical path and float, compressing the schedule and holding reserves.',
    termIds: [
      'pmp-wbs',
      'pmp-critical-path',
      'pmp-total-float',
      'pmp-schedule-compression',
      'pmp-management-reserve',
    ],
  },
  {
    id: 'earned-value',
    number: 3,
    title: 'earned value',
    theme: 'process, finance',
    summary: 'Planned value, earned value, CPI, SPI and the forecast at completion.',
    termIds: [
      'pmp-planned-value',
      'pmp-earned-value',
      'pmp-cpi',
      'pmp-spi',
      'pmp-eac',
    ],
  },
  {
    id: 'agile-and-hybrid-delivery',
    number: 4,
    title: 'agile and hybrid delivery',
    theme: 'adaptive and hybrid',
    summary: 'The product owner, the backlog, sprints, velocity and mixing approaches.',
    termIds: [
      'pmp-product-owner',
      'pmp-product-backlog',
      'pmp-sprint',
      'pmp-velocity',
      'pmp-hybrid-approach',
    ],
  },
  {
    id: 'change-risk-and-issues',
    number: 5,
    title: 'change, risk and issues',
    theme: 'business environment',
    summary: 'The change control board, the risk register, risk responses and the issue log.',
    termIds: [
      'pmp-change-control-board',
      'pmp-risk-register',
      'pmp-threat-responses',
      'pmp-opportunity-responses',
      'pmp-issue-log',
    ],
  },
] as const satisfies readonly GuidedProgramModule[];

export const GUIDED_PROGRAMS: Record<GuidedProgramId, GuidedProgram> = {
  'agentic-era-operator': {
    id: 'agentic-era-operator',
    title: 'the second sword',
    eyebrow: 'agentic era operator course',
    subtitle: 'Eight guided modules on working with AI agents.',
    domain: 'ai',
    pathId: 'ai-agentic-era',
    duration: '8 modules · 30 terms',
    modules: AGENTIC_ERA_MODULES,
  },
  'copilot-studio-lab': {
    id: 'copilot-studio-lab',
    title: 'Copilot Studio lab',
    eyebrow: 'certification prep',
    subtitle: 'Four guided modules that follow the Copilot Studio lab tasks.',
    domain: 'ai',
    pathId: 'cert-copilot-studio',
    duration: '4 modules · 18 terms',
    modules: COPILOT_STUDIO_MODULES,
  },
  'pl300-power-bi': {
    id: 'pl300-power-bi',
    title: 'PL-300 Power BI',
    eyebrow: 'certification prep',
    subtitle: 'Four guided modules that follow the four PL-300 exam areas.',
    domain: 'ai',
    pathId: 'cert-pl300',
    duration: '4 modules · 20 terms',
    modules: PL300_MODULES,
  },
  'ai-agent-evals': {
    id: 'ai-agent-evals',
    title: 'Evaluating AI Agents',
    eyebrow: 'course companion',
    subtitle: 'Four guided modules that pair with the free DeepLearning.AI course Evaluating AI Agents.',
    domain: 'ai',
    pathId: 'ai-agent-evals',
    duration: '4 modules · 22 terms',
    modules: AGENT_EVALS_MODULES,
  },
  'payer-pbm': {
    id: 'payer-pbm',
    title: 'Payer and PBM',
    eyebrow: 'interview prep',
    subtitle: 'Four guided modules on Stars, money flows, benefit design and Part D policy.',
    domain: 'pharmacy-business',
    pathId: 'payer-pbm',
    duration: '4 modules · 24 terms',
    modules: PAYER_PBM_MODULES,
  },
  'pharma-channel': {
    id: 'pharma-channel',
    title: 'Pharma trade and channel',
    eyebrow: 'interview prep',
    subtitle: 'Four guided modules on pricing, the channel, the rules and launch execution.',
    domain: 'pharmacy-business',
    pathId: 'pharma-channel',
    duration: '4 modules · 25 terms',
    modules: PHARMA_CHANNEL_MODULES,
  },
  'pmp-exam': {
    id: 'pmp-exam',
    title: 'PMP exam',
    eyebrow: 'certification prep',
    subtitle: 'Five guided modules weighted to the 2026 PMP exam outline, from predictive plans to agile teams.',
    domain: 'project-management',
    pathId: 'pmp-exam',
    duration: '5 modules · 25 terms',
    modules: PMP_EXAM_MODULES,
  },
};

export function asGuidedProgramId(raw: string | null | undefined): GuidedProgramId | null {
  if (!raw) return null;
  return (GUIDED_PROGRAM_IDS as readonly string[]).includes(raw)
    ? (raw as GuidedProgramId)
    : null;
}

export function guidedProgram(raw: string | null | undefined): GuidedProgram | null {
  const id = asGuidedProgramId(raw);
  return id ? GUIDED_PROGRAMS[id] : null;
}

export function pathsForLearningContext(
  domain: Domain,
  programId: string | null | undefined,
): PathId[] {
  const program = guidedProgram(programId);
  return program && program.domain === domain
    ? [program.pathId]
    : pathsForDomain(domain);
}
