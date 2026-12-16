import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  LessonQuestionAnswer,
  LessonQuestionAnswerer,
  LessonQuestionInput,
} from './lesson-question-service';

/**
 * How long the client waits for the answer-lesson-question function. The
 * function gives the model up to 30 seconds (ANSWER_TIMEOUT_MS there), so the
 * client allows that plus 5 seconds for transport and parsing. It was 300 ms,
 * which no model answer could meet, so learners almost always got the
 * dictionary fallback instead of an answer.
 */
export const LESSON_QUESTION_CLIENT_TIMEOUT_MS = 35_000;

export function createLessonQuestionAnswerer(
  supabaseClient?: SupabaseClient | null,
  options?: {
    fallbackDefinition?: (termId: string) => { term: string; definition: string } | null;
  },
): LessonQuestionAnswerer {
  return async (input: LessonQuestionInput): Promise<LessonQuestionAnswer | null> => {
    if (supabaseClient) {
      try {
        // A case has its own server-side source. Older servers decline a
        // missing term_id instead of reasoning from an unrecognized label.
        const caseId = /^case:([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(input.context.termId)?.[1];
        if (input.context.termId.startsWith('case:') && !caseId) return null;
        // Example lessons use the same restricted case endpoint. Keep the
        // prefix so "example-methods-dpmo" never resolves to the DPMO case.
        if (caseId?.startsWith('example-')) {
          const { EXAMPLE_LESSONS } = await import('../practice/analytics/example-lessons');
          if (!EXAMPLE_LESSONS.some(lesson => lesson.id === caseId)) return null;
        }
        const result = await supabaseClient.functions.invoke('answer-lesson-question', {
          body: caseId ? { case_id: caseId, question: input.question, cardMode: 'learn' } : {
            question: input.question,
            term_id: input.context.termId,
            cardMode: input.context.cardMode,
          },
          timeout: LESSON_QUESTION_CLIENT_TIMEOUT_MS,
        });

        const data = result?.data;
        const error = result?.error;

        if (
          !error &&
          data &&
          data.ok === true &&
          typeof data.answer === 'string' &&
          data.answer.trim()
        ) {
          return {
            answer: data.answer.trim(),
            provenance: 'generated',
            lessonUpdateNotice:
              typeof data.lessonUpdateNotice === 'string' && data.lessonUpdateNotice.trim()
                ? data.lessonUpdateNotice.trim()
                : undefined,
          };
        }
      } catch {
        // Fall through to fallback definition
      }
    }

    if (options?.fallbackDefinition) {
      const def = options.fallbackDefinition(input.context.termId);
      if (def) {
        return {
          answer: `For ${def.term}: ${def.definition}`,
          provenance: 'dictionary',
          lessonUpdateNotice: `An explanation for ${def.term} is ready based on your dictionary.`,
        };
      }
    }

    return null;
  };
}


