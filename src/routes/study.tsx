import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLessonStore } from '../stores/lesson-store';
import { useStudyData } from '../lib/use-study-data';

// The study action. It never shows a choice: it opens the lesson already in
// progress, or the reviews that are due, or today's new terms, in that order.
// `?more=1` asks for one more lesson after today's count is met.

export function lessonInProgress(): { card: number; total: number } | null {
  const s = useLessonStore.getState();
  if (!s.active || !Array.isArray(s.terms) || s.terms.length === 0) return null;
  if (s.currentIndex >= s.terms.length) return null;
  return { card: s.currentIndex + 1, total: s.terms.length };
}

export default function Study() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const more = params.get('more') === '1';
  const data = useStudyData();
  const startLesson = useLessonStore((s) => s.start);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    if (lessonInProgress()) {
      started.current = true;
      navigate('/lesson', { replace: true });
      return;
    }
    if (data.status !== 'ready' || !data.picture) return;
    started.current = true;
    const step = more && data.picture.next.kind === 'none' ? data.picture.more : data.picture.next;
    if (step.kind === 'review') {
      startLesson(null, step.terms, 'review');
      navigate('/lesson', { replace: true });
    } else if (step.kind === 'lesson') {
      startLesson(step.pathId, step.terms);
      navigate('/lesson', { replace: true });
    } else {
      navigate('/home', { replace: true });
    }
  }, [data.status, data.picture, more, navigate, startLesson]);

  if (data.status === 'error') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-base font-semibold text-text-primary">couldn't load your next session</h1>
        <p className="text-sm text-text-secondary">check your connection and try again.</p>
        <button
          type="button"
          onClick={data.reload}
          className="min-h-[44px] rounded-lg border border-accent-jargon/60 px-6 text-sm font-semibold text-accent-jargon-hi"
        >
          try again
        </button>
      </div>
    );
  }
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6" role="status" aria-live="polite">
      <p className="text-sm text-text-secondary">picking your next session</p>
    </div>
  );
}
