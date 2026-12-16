import { describe, it, expect } from 'vitest';
import { pickLessonFormat, type QuizType } from '../../lib/lesson-engine';

describe('second encounters across any path', () => {
  const first = { termIndex: 4, hasFillBlank: false, history: ['mc','mc','visual'] as QuizType[],
    termHistory: ['mc'] as QuizType[] };
  it('can give a different task before server progress arrives', () => {
    expect(pickLessonFormat(first)).toBe('match');
    expect(pickLessonFormat({ ...first, canMatch: false })).toBe('mc');
    expect(pickLessonFormat({ ...first, hasFillBlank: true })).toBe('fill');
  });
  it('respects the visual budget while avoiding the previous task for this term', () => {
    expect(pickLessonFormat({ ...first, canMatch: false, eligible: { visual: true, scenario: true } })).toBe('scenario');
    expect(pickLessonFormat({ ...first, termHistory: ['match','mc'] })).toBe('match');
  });
});
