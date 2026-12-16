import { studyDestination, studyKey } from '../practice/study-path';

// Only a known case or path travels in the onboarding history entry.
export function onboardingState({ pathname, search }: Pick<Location, 'pathname' | 'search'>) {
  const study = studyKey(pathname, search);
  return study ? { study } : undefined;
}

// Recheck router state on every step. Return to a guarded route so the next
// required step still runs. The final navigation replaces and consumes state.
export function onboardingReturn(state: unknown) {
  const study = state && typeof state === 'object' && 'study' in state ? state.study : undefined;
  const destination = typeof study === 'string'
    ? studyDestination(new URLSearchParams({ study }).toString())
    : '/home';
  const diagnosticOptions = destination === '/home'
    ? { replace: true }
    : { replace: true, state: { study } };
  return { destination, diagnosticOptions };
}
