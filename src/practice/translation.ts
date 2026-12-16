import {
  answerQueuedLessonQuestion, lessonQuestionInbox, submitLessonQuestion, LESSON_QUESTIONS_STORAGE_KEY,
  type LessonQuestionAnswerer, type LessonQuestionRecord,
} from '../lib/lesson-question-service';

export const lenses = [
  ['plain english', 'Explain the central idea in plain English. Keep the meaning, units and limits of the original.'],
  ['walk me through it', 'Walk through the lesson example in two steps. Point out the detail that changes the decision.'],
  ['where people slip', 'What is an easy mistake here? Use the lesson to show how to catch it. Avoid adding unsupported facts.'],
] as const;

export type Subject = { id: string; label: string; path?: string; meaning: string; example?: string; why?: string };
export type Result = { status: 'ready' | 'queued' | 'unavailable'; saved: boolean; text?: string };
const marker = 'explain-v1';
const inflight = new Map<string, Promise<Result>>();
const unavailable: Result = { status: 'unavailable', saved: false };
const inboxChange = 'jargon:translation-updated';

// Native storage events only reach *other* tabs. A learner may already
// have opened Questions or a second lesson while the answer was in flight.
export function watchExplanations(refresh: () => void) {
  const fromStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LESSON_QUESTIONS_STORAGE_KEY) refresh();
  };
  window.addEventListener('storage', fromStorage);
  window.addEventListener(inboxChange, refresh);
  return () => {
    window.removeEventListener('storage', fromStorage);
    window.removeEventListener(inboxChange, refresh);
  };
}

function notify() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(inboxChange));
}

export function pendingExplanation(record: LessonQuestionRecord) {
  if (record.context.lessonId !== marker) return undefined;
  const lens = lenses.findIndex(([, prompt]) => prompt === record.question);
  return inflight.get(JSON.stringify([record.userId, record.context.termId, lens]));
}

export function translated(user: string, id: string) {
  if (!user || user === 'offline') return [];
  return lessonQuestionInbox(user).filter(q => q.context.lessonId === marker && q.context.termId === id
    && lenses.some(([,prompt]) => prompt === q.question));
}

function answer(q: LessonQuestionRecord) {
  if (q.status !== 'answered' || q.answerMode !== 'api' || typeof q.answer !== 'string') return undefined;
  const s = q.answer.trim();
  return s && s.length <= 3200 ? s : undefined;
}

export function pastExplanations(user: string, id: string) {
  return translated(user,id).flatMap(q => {
    const text = answer(q);
    return text ? [{ text, lens: lenses.findIndex(([,prompt]) => prompt === q.question) }] : [];
  });
}

export async function onlineAnswerer(user: string): Promise<LessonQuestionAnswerer | null> {
  if (!user || user === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return null;
  const [{ supabase }, { createLessonQuestionAnswerer }] = await Promise.all([
    import('../lib/supabase'), import('../lib/lesson-question-answerer'),
  ]);
  const active = async () => (await supabase.auth.getSession()).data.session?.user.id === user;
  if (!await active()) return null;
  const ask = createLessonQuestionAnswerer(supabase);
  return async input => {
    if (input.userId !== user || !await active()) return null;
    const result = await ask(input);
    return await active() ? result : null;
  };
}

// One explicit request per learner, sense and lesson. The answerer receives
// a preset question and an ID. The learner's draft, choices, pasted text,
// profile and progress are never part of the prompt.
export function explain(user: string, subject: Subject, lens: number,
  connect: (user: string) => Promise<LessonQuestionAnswerer | null> = onlineAnswerer): Promise<Result> {
  if (!user || user === 'offline' || !lenses[lens] || !/^(case:)?[a-z0-9][a-z0-9_-]*$/i.test(subject.id)) {
    return Promise.resolve(unavailable);
  }
  const key = JSON.stringify([user,subject.id,lens]);
  const running = inflight.get(key);
  if (running) return running;
  const question = lenses[lens][1];
  const run = async (): Promise<Result> => {
    const prior = translated(user,subject.id).filter(x => x.question === question);
    const cached = prior.find(q => answer(q));
    if (cached) return { status: 'ready', saved: true, text: answer(cached) };
    const ask = await connect(user);
    if (!ask) return unavailable;
    const input = {
      userId: user, question,
      context: { lessonId: marker, termId: subject.id, term: subject.label,
        sessionMode: 'lesson' as const, pathId: subject.path ?? null, cardMode: 'learn' as const },
    };
    const record = prior.find(q => q.status === 'queued') ?? (await submitLessonQuestion(input)).record;
    if (!translated(user,subject.id).some(q => q.id === record.id)) {
      // Storage unavailable. Do not claim the explanation was saved.
      const reply = await ask(input);
      if (reply?.provenance === 'generated' && reply.answer?.trim() && reply.answer.length <= 3200) {
        return { status: 'ready', saved: false, text: reply.answer.trim() };
      }
      return unavailable;
    }
    notify();
    const updated = await answerQueuedLessonQuestion(record.id,user,{answerer: () => ask(input)});
    if (!updated) return unavailable;
    const saved = translated(user,subject.id).some(q => q.id === updated.id && q.status === updated.status);
    const text = answer(updated);
    if (text) return { status: 'ready', text, saved };
    return saved && updated.status === 'queued' ? { status: 'queued', saved: true } : unavailable;
  };
  const task = run().catch(() => unavailable).finally(() => { inflight.delete(key); notify(); });
  inflight.set(key,task);
  return task;
}
