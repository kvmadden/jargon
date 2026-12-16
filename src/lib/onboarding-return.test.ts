import { describe, expect, it } from 'vitest';
import { careIds, carePath, interviewIds, interviewPath } from '../practice/study-path';
import { onboardingReturn, onboardingState } from './onboarding-return';

describe('study links during onboarding', () => {
  const targets = [
    carePath, interviewPath,
    ...careIds.map(id => '/practice/' + id),
    ...interviewIds.map(id => '/practice/' + id + '?path=interview'),
  ];

  it.each(targets)('carries %s through the diagnostic and any remaining profile step', path => {
    const url = new URL(path, 'https://example.test');
    url.searchParams.set('ignored', 'discard');
    const state = onboardingState(url);
    const goals = onboardingReturn({ ...state, unrelated: 'discard' });
    expect(goals.diagnosticOptions).toEqual({ replace: true, state });
    const diagnostic = onboardingReturn(goals.diagnosticOptions.state);
    expect(diagnostic.destination).toBe(path);
    const profile = onboardingState(new URL(diagnostic.destination, url));
    expect(onboardingReturn(profile).destination).toBe(path);
    expect(onboardingReturn(null).destination).toBe('/home');
  });

  it('drops unknown links and unrelated history state', () => {
    expect(onboardingState({ pathname: '/plan', search: '?study=mc-pdc' })).toBeUndefined();
    expect(onboardingState({ pathname: '/practice/unknown', search: '' })).toBeUndefined();
    for (const state of [null, undefined, {}, { study: 42 }, { study: '//example.test' }, { study: 'mc-pdc&other=1' }]) {
      expect(onboardingReturn(state)).toEqual({ destination: '/home', diagnosticOptions: { replace: true } });
    }
  });
});
