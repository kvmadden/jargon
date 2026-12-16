import type { Word } from './range/WordPractice';
import { lazy, Suspense } from 'react';

const Suggestion = lazy(() => import('./suggestion'));

export type PracticeEntryProps = {
  program?: string; terms?: string[]; termName?: string; plan?: boolean;
  words?: readonly Word[]; peers?: readonly Word[];
};

export function PracticeEntry(props: PracticeEntryProps) {
  return <Suspense fallback={null}><Suggestion {...props} /></Suspense>;
}
