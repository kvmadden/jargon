import { describe, expect, it } from 'vitest';
import {
  GUIDED_PROGRAMS,
  GUIDED_PROGRAM_IDS,
  asGuidedProgramId,
  guidedProgram,
  pathsForLearningContext,
} from './guided-programs';

describe('guided programs', () => {
  it('maps the Agentic Era course to all 30 unique terms in eight modules', () => {
    const program = GUIDED_PROGRAMS['agentic-era-operator'];
    const termIds = program.modules.flatMap((module) => [...module.termIds]);

    expect(program.modules).toHaveLength(8);
    expect(termIds).toHaveLength(30);
    expect(new Set(termIds).size).toBe(30);
    expect(termIds.every((id) => id.startsWith('era-'))).toBe(true);
  });

  it.each([
    ['copilot-studio-lab', 'cps-', 'cert-copilot-studio', 18, 4],
    ['pl300-power-bi', 'pl300-', 'cert-pl300', 20, 4],
  ] as const)(
    'maps %s to %i unique prefixed terms in %i modules on the ai domain',
    (id, prefix, pathId, termCount, moduleCount) => {
      const program = GUIDED_PROGRAMS[id];
      const termIds = program.modules.flatMap((module) => [...module.termIds]);

      expect(program.domain).toBe('ai');
      expect(program.pathId).toBe(pathId);
      expect(program.modules).toHaveLength(moduleCount);
      expect(program.modules.every((module) => module.termIds.length > 0)).toBe(true);
      expect(termIds).toHaveLength(termCount);
      expect(new Set(termIds).size).toBe(termCount);
      expect(termIds.every((termId) => termId.startsWith(prefix))).toBe(true);
      expect(pathsForLearningContext('ai', id)).toEqual([pathId]);
      expect(pathsForLearningContext('coding', id)).toContain('dev-concepts');
    },
  );

  it('registers every program in the id list with matching ids', () => {
    expect([...GUIDED_PROGRAM_IDS].sort()).toEqual([
      'agentic-era-operator',
      'ai-agent-evals',
      'copilot-studio-lab',
      'payer-pbm',
      'pharma-channel',
      'pl300-power-bi',
      'pmp-exam',
    ]);
    for (const id of GUIDED_PROGRAM_IDS) {
      expect(GUIDED_PROGRAMS[id].id).toBe(id);
      expect(asGuidedProgramId(id)).toBe(id);
    }
  });

  it('accepts only registered program ids', () => {
    expect(asGuidedProgramId('agentic-era-operator')).toBe('agentic-era-operator');
    expect(asGuidedProgramId('unknown-program')).toBeNull();
    expect(asGuidedProgramId(null)).toBeNull();
    expect(guidedProgram('unknown-program')).toBeNull();
  });

  it('limits an active guided learner to the program path', () => {
    expect(pathsForLearningContext('ai', 'agentic-era-operator')).toEqual([
      'ai-agentic-era',
    ]);
  });

  it('falls back to the domain registry for legacy and unknown programs', () => {
    expect(pathsForLearningContext('ai', null)).toContain('ai-foundations');
    expect(pathsForLearningContext('coding', 'unknown-program')).toContain('dev-concepts');
    expect(
      pathsForLearningContext('coding', 'agentic-era-operator'),
    ).toContain('dev-concepts');
  });
});
