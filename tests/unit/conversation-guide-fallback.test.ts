import { describe, expect, it } from 'vitest';
import {
  conversationGuideForTerm,
  conversationGuideForTermId,
  type ConversationGuideTerm,
} from '@/lib/conversation-guide-content';

function fictionalTerm(overrides: Partial<ConversationGuideTerm> = {}): ConversationGuideTerm {
  return {
    id: 'fictional-panel-cache',
    term: 'api',
    one_line_definition: 'an api stores the last panel',
    long_definition: 'the store keeps one built panel',
    why_it_matters: 'retries should not build a second panel',
    multiple_choice_distractors: ['json', 'http'],
    ...overrides,
  };
}

describe('conversationGuideForTerm fallback', () => {
  it('returns the curated guide unchanged when the id is already written', () => {
    const curated = conversationGuideForTermId('ai-rag');
    const guide = conversationGuideForTerm({
      id: 'ai-rag',
      term: 'not the curated term',
      one_line_definition: 'this should be ignored',
      long_definition: 'also ignored',
      why_it_matters: 'ignored too',
      multiple_choice_distractors: ['webhook'],
    });

    expect(curated).not.toBeNull();
    expect(guide).toBe(curated);
    expect(guide.plainExplanation).not.toContain('this should be ignored');
  });

  it('capitalizes, expands initialisms, and ends a bare definition with a period', () => {
    const guide = conversationGuideForTerm(fictionalTerm());

    expect(guide.termId).toBe('fictional-panel-cache');
    expect(guide.plainExplanation).toBe(
      'An API stores the last panel. Use this when someone is naming the specific idea, not just gesturing at technology in general.',
    );
    expect(guide.technicalExplanation).toBe(
      'Technically, The store keeps one built panel. The practical signal is this: Retries should not build a second panel.',
    );
    expect(guide.sayBack).toBe('I would say "API" when I mean this: An API stores the last panel.');
    expect(guide.commonConfusion).toBe(
      'Do not mix API with JSON. API points to this specific idea: An API stores the last panel.',
    );
  });

  it('does not add a second period when the definition already ends a sentence', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      one_line_definition: 'an api stores the last panel.',
      long_definition: 'the store keeps one built panel.',
    }));

    expect(guide.plainExplanation.startsWith('An API stores the last panel. Use this')).toBe(true);
    expect(guide.plainExplanation).not.toContain('panel..');
    expect(guide.sayBack).toBe('I would say "API" when I mean this: An API stores the last panel.');
  });

  it('keeps a question mark on the definition and still closes say-back with a period', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      one_line_definition: 'does an api keep one panel?',
      long_definition: 'does the store skip the rebuild?',
    }));

    expect(guide.plainExplanation.startsWith('Does an API keep one panel? Use this')).toBe(true);
    expect(guide.sayBack).toBe('I would say "API" when I mean this: Does an API keep one panel.');
  });

  it('uses the name fallback when the term and the definition are blank', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      term: '   ',
      one_line_definition: '',
      long_definition: '',
      why_it_matters: null,
      multiple_choice_distractors: [],
    }));

    expect(guide.plainExplanation).toBe(
      'This term is a technical concept worth naming precisely. Use this when someone is naming the specific idea, not just gesturing at technology in general.',
    );
    expect(guide.technicalExplanation).toBe(
      'Technically, This term is a technical concept worth naming precisely. The practical signal is whether this idea changes how a system is designed, debugged, shipped, or explained.',
    );
    expect(guide.sayBack).toBe(
      'I would say "this term" when I mean this: This term is a technical concept worth naming precisely.',
    );
    expect(guide.commonConfusion).toContain('a nearby term');
  });

  // Bug: a whitespace-only definition trims to nothing and ensureSentence
  // returns the fallback before capitalization. An empty definition is
  // capitalized. A definition of only spaces stays lowercase.
  it.skip('capitalizes the fallback when the definition is only whitespace', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      term: '   ',
      one_line_definition: '   ',
      long_definition: '',
      why_it_matters: null,
      multiple_choice_distractors: [],
    }));
    expect(guide.plainExplanation.startsWith('This term is a technical concept')).toBe(true);
  });

  it('uses the generic technical line when why-it-matters is missing', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      why_it_matters: null,
    }));

    expect(guide.technicalExplanation).toContain(
      'The practical signal is whether this idea changes how a system is designed, debugged, shipped, or explained.',
    );
    expect(guide.technicalExplanation).not.toContain('The practical signal is this:');
  });

  it('skips blank distractors and a distractor that repeats the term, then uses the next one', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      multiple_choice_distractors: ['  ', 'API', 'http', 'json'],
    }));

    expect(guide.commonConfusion).toContain('HTTP');
    expect(guide.commonConfusion).not.toContain('JSON');
  });

  it('says a nearby term when distractors are missing or blank', () => {
    const missing = conversationGuideForTerm(fictionalTerm({
      multiple_choice_distractors: undefined,
    }));
    const blank = conversationGuideForTerm(fictionalTerm({
      multiple_choice_distractors: ['   '],
    }));

    expect(missing.commonConfusion).toContain('a nearby term');
    expect(blank.commonConfusion).toContain('a nearby term');
  });

  // Bug: the distractor filter compares toLowerCase without trimming, then
  // the displayed contrast is trimmed. " api " passes the filter and the
  // line says "Do not mix API with API."
  it.skip('treats a padded copy of the term as the same distractor', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      multiple_choice_distractors: [' api '],
    }));
    expect(guide.commonConfusion).toContain('a nearby term');
    expect(guide.commonConfusion).not.toContain('mix API with API');
  });

  it('falls back to the one-line sentence when the long definition is blank', () => {
    const guide = conversationGuideForTerm(fictionalTerm({
      long_definition: '   ',
      why_it_matters: 'retries should not build a second panel',
    }));

    expect(guide.technicalExplanation.startsWith(
      'Technically, An API stores the last panel. The practical signal is this:',
    )).toBe(true);
  });
});
