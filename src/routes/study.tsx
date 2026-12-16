import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { lessonCheckpoint, useLessonStore } from '../stores/lesson-store';
import { useUserStore } from '../stores/user-store';
import { ErrorCard } from '../components/error-card';
import { useStudyData } from '../lib/use-study-data';

// The study action. It never shows a choice: it opens the lesson already in
// progress, or the reviews that are due, or today's new terms, in that order.
// `?more=1` asks for one more lesson after today's count is met.

export function lessonInProgress() {
  return lessonCheckpoint(useLessonStore.getState(), useUserStore.getState().user?.id);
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
    const checkpoint = lessonInProgress();
    if (checkpoint) {
      started.current = true;
      navigate(checkpoint.to, { replace: true });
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
    return <ErrorCard title="couldn't load your next session" onRetry={data.reload} />;
  }
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6" role="status" aria-live="polite">
      <p className="text-sm text-text-secondary">picking your next session</p>
    </div>
  );
}
