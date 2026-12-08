import type { Domain, PathId } from './database.types';
import { pathsForDomain } from './domains';

export const GUIDED_PROGRAM_IDS = [
  'agentic-era-operator',
  'copilot-studio-lab',
  'pl300-power-bi',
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
