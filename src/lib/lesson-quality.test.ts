import { describe, expect, it } from 'vitest';
import { GUIDED_PROGRAMS } from './guided-programs';
import { SCENARIOS, scenarioForTermId } from './scenario-content';
import { ALL_TRANSCRIPTS, getTranscript } from './transcript-content';
import { VISUALS, visualForTermId } from './visual-content';
import { lessonPeers } from './lesson-peers';
import { plainLessonFields } from './lesson-text';

const normalize = (s: string) => s.trim().replace(/\s+/g,' ').toLowerCase();
const courses = Object.values(GUIDED_PROGRAMS);
const guided = courses.flatMap(p => p.modules.flatMap(m => [...m.termIds]));
const ids = new Set([...guided, ...SCENARIOS.map(s => s.termId), ...ALL_TRANSCRIPTS.map(s => s.termId),
  ...VISUALS.flatMap(v => v.termIds)]);

describe('authored lesson coverage', () => {
  it('includes every guided term and every term with an authored activity in all three formats', () => {
    expect(new Set(guided).size).toBeGreaterThanOrEqual(164);
    expect(ids.size).toBeGreaterThanOrEqual(229);
    expect(new Set(SCENARIOS.map(s => normalize(s.prompt))).size).toBe(ids.size);
    expect(new Set(ALL_TRANSCRIPTS.map(t => normalize(t.snippet))).size).toBe(ids.size);
    expect(SCENARIOS).toHaveLength(ids.size);
    expect(ALL_TRANSCRIPTS).toHaveLength(ids.size);
    for (const id of ids) {
      const s = scenarioForTermId(id)!;
      const t = getTranscript(id)!;
      const v = visualForTermId(id)!;
      expect(s?.why?.trim().length, id).toBeGreaterThan(20);
      expect(t?.snippet.split('___'), id).toHaveLength(2);
      expect(v?.termIds, id).toContain(id);
      const term = t.options[t.correctIndex].replace(/[.*+?^$}{()|[\]\\]/g, '\\$&');
      expect(t.contextLabel + ' ' + t.snippet, id).not.toMatch(new RegExp('(?<![\\p{L}\\p{N}_])'+term+'(?![\\p{L}\\p{N}_])','iu'));
      for (const card of [s,t]) {
        expect(new Set(card.options.map(normalize)).size, id).toBe(4);
        expect(card.options.every(o => o.trim().length > 0), id).toBe(true);
        expect(card.options[card.correctIndex], id).toBeTruthy();
      }
    }
  });

  it('limits character and word count giveaways in both directions, splitting ties', () => {
    for (const rows of [SCENARIOS,ALL_TRANSCRIPTS]) {
      for (const metric of [(s: string) => s.length, (s: string) => normalize(s).split(' ').length]) {
        for (const extreme of [Math.max,Math.min]) {
          let hits = 0;
          for (const r of rows) {
            const sizes = r.options.map(metric);
            const pick = extreme(...sizes);
            if (sizes[r.correctIndex] === pick) hits += 1 / sizes.filter(n => n === pick).length;
          }
          expect(hits / rows.length).toBeLessThan(.34);
        }
      }
    }
  });

  it('keeps peer definitions distinct and in scope during mixed review', () => {
    const make = (id: string, meaning: string, domain: 'ai' | 'pharmacy-business' = 'ai') => ({
      id, term: id, one_line_definition: meaning, domain, path: 'ai-agentic-era',
    } as const);
    const target = make('test-concept', 'Match the claim to its source.');
    const peers = lessonPeers(target, [target, make('shadow','match the claim to its source'),
      make('outside','A different definition','pharmacy-business'),make('two','Some other meaning.'),
      make('three','SOME OTHER MEANING'),make('four','One more.'), { ...make('five','Unique.'), term: 'FOUR' }]);
    expect(peers).toHaveLength(2);
    expect(new Set(peers.map(p => p.id)).size).toBe(2);
    expect(peers.every(p => !['shadow','outside',target.id].includes(p.id))).toBe(true);
  });

  it('restores the actual blank in legacy Copilot exercises and preserves revised prompts', () => {
    const sample = { id: 'copilot-topic', fill_in_blank_sentence: 'The refund topic asks for the order number first.' };
    expect(plainLessonFields(sample).fill_in_blank_sentence.split('___')).toHaveLength(2);
    const edited = { ...sample, fill_in_blank_sentence: 'One ___.' };
    expect(plainLessonFields(edited)).toEqual(edited);
  });

  it('distinguishes proposing a change from merging it without replacing later edits', () => {
    const legacy = {
      id: 'git-merge',
      long_definition: 'A merge takes the work from one branch and folds it into another, creating a merge commit that ties the two histories together. If both branches changed the same lines in different ways, you get a merge conflict you have to resolve by hand before the merge completes.',
      why_it_matters: 'Every PR ends in a merge. Knowing what merge means closes the loop on the whole branch → commit → push → PR → merge cycle that Claude Code runs through every working session.',
    };
    const corrected = plainLessonFields(legacy);
    expect(corrected.long_definition).toContain('fast-forward');
    expect(corrected.why_it_matters).toContain('without merging');
    const edited = { ...legacy, long_definition: 'Custom definition.', why_it_matters: 'Check your release.' };
    expect(plainLessonFields(edited)).toEqual(edited);
    expect(plainLessonFields(corrected)).toEqual(corrected);
  });

  it('preserves updated lesson text while correcting the old CMR weight', () => {
    const term = { id: 'pbm-mtm-cmr', long_definition: 'It is a process measure with a weight of 1.' };
    expect(plainLessonFields(term).long_definition).toContain('2029');
    const current = { ...term, long_definition: 'New guidance.' };
    expect(plainLessonFields(current)).toEqual(current);
  });
});
