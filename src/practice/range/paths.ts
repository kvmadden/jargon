import type { PathId } from '../../lib/database.types';

// Cases for practicing a skill in context, not an assertion that every term
// in a path has its own authored case. Each term also has its own word practice.
const tracks = {
  'git-cli': ['code-branch','code-review'],
  'dev-concepts': ['code-api','code-data','code-async','code-cache'],
  enterprise: ['systems-sign-in','systems-access','systems-cutover','code-review'],
  'claude-code': ['tech-review-scope','applied-instruction-scope','tech-tool-loop'],
  'ai-engineering': ['tech-tool-loop','applied-parallel-results','applied-holdout'],
  agile: ['code-sprint','systems-delivery','delivery'],
  systems: ['code-reliability','code-async','code-cache','exam-health-it'],
  programming: ['code-async','code-data','code-api'],
  'dev-tooling': ['code-branch','tech-review-scope','code-review'],
  'dev-workflow': ['code-review','code-branch','code-sprint'],
  'web-api': ['code-api','code-cache','applied-mcp-transport'],
  databases: ['code-data','bi-prepare','bi-model'],
  computing: ['code-cache','code-async','code-data'],
  networking: ['code-api','code-cache','applied-mcp-transport'],
  security: ['systems-sign-in','systems-access','interop-access-review','bi-share'],
  architecture: ['code-async','tech-mcp-connections','code-cache','code-api'],
  'systems-engineering': ['code-reliability','systems-delivery','systems-cutover'],
  'cloud-devops': ['code-reliability','code-review','exam-health-it'],
  'qa-reliability': ['code-reliability','code-review','applied-holdout','ai-review'],
  'math-logic': ['methods-ratios','methods-capability','exam-biostats','ops-capacity'],
  'tech-stack': ['code-data','code-api','code-cache','tech-mcp-connections'],
  'enterprise-platforms': ['systems-sign-in','systems-cutover','exam-copilot','bi-share'],
  'data-analytics': ['bi-prepare','bi-model','bi-read','bi-share','code-data','depth-anova'],
  'ai-foundations': ['applied-holdout','ai-review','applied-policy-sources'],
  'ai-tools': ['exam-mcp','tech-mcp-connections','tech-tool-loop'],
  'ai-prompting': ['applied-instruction-scope','tech-session-scope','applied-policy-sources'],
  'ai-products': ['exam-copilot','tech-release','applied-policy-sources'],
  'ai-evaluation': ['applied-holdout','ai-review','applied-policy-sources'],
  'ai-policy': ['applied-policy-sources','tech-review-scope','tech-release'],
  'ai-agentic-era': ['exam-mcp','tech-tool-loop','applied-parallel-results'],
  'cert-copilot-studio': ['exam-copilot','tech-session-scope','tech-release','applied-policy-sources'],
  'cert-pl300': ['bi-prepare','bi-model','bi-read','bi-share'],
  'ai-agent-evals': ['applied-holdout','ai-review','applied-policy-sources'],
  'payer-pbm': ['stars','coverage','mc-pdc','depth-d08','depth-supd'],
  'pharma-channel': ['industry-launch-gates','industry-buy-and-bill','launch','support'],
  'pmp-exam': ['systems-delivery','delivery','code-sprint','decision'],
} satisfies Record<PathId, readonly string[]>;

export const pathIds = Object.keys(tracks) as PathId[];
export const trackFor = (name?: string | null) => pathIds.find(id => id === name);
export function pathCases(path: PathId): readonly string[] {
  return tracks[path];
}
