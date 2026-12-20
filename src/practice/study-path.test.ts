import { describe, expect, it } from 'vitest';
import { studyAfterSignIn, studySignInReturn, studySignIn } from './study-path';

const origin = 'https://example.test';

describe('study return after sign-in', () => {
  it('prefers a recognized web destination over a stale native destination', () => {
    const location = { origin, search: '?study=mc-pdc', hash: '#/?study=ai-review' };
    expect(studyAfterSignIn(location)).toBe('/practice/mc-pdc');
    expect(studySignInReturn(location)).toBe(origin + '/?study=mc-pdc');
  });

  it('recovers a recognized native destination when the web destination is unknown', () => {
    const location = { origin, search: '?study=unknown', hash: '#/?study=ai-review&note=discard' };
    expect(studyAfterSignIn(location)).toBe('/practice/ai-review?path=interview');
    expect(studySignInReturn(location)).toBe(origin + '/?study=ai-review');
  });

  it.each([
    '#/?study=https%3A%2F%2Fexample.test',
    '#/?study=mc-pdc%3Frole%3Dother',
    '#/?study=__proto__',
    '#/other?study=mc-pdc',
  ])('ignores an unsupported native destination %s', hash => {
    const location = { origin, search: '', hash };
    expect(studyAfterSignIn(location)).toBe('/home');
    expect(studySignInReturn(location)).toBe(origin + '/');
  });
});

it.each([
  ['/practice?q=CPHQ', 'cphq'],
  ['/practice?q=CPHQ&challenge=1', 'cphq-test'],
  ['/practice?q=AIGP', 'aigp'],
  ['/practice?q=AIGP&set=diagnostic', 'aigp-diagnostic'],
  ['/practice?q=AIGP&set=check', 'aigp-check'],
  ['/practice?cert=all', 'cert-all'],
  ['/practice?cert=AIGP', 'cert-aigp'],
  ['/practice?cert=CPHQ', 'cert-cphq'],
  ['/practice?cert=CSPO', 'cert-cspo'],
  ['/practice?cert=PMP', 'cert-pmp'],
  ['/practice?concepts=1', 'concepts'],
  ['/practice?challenge=1&resume=1', 'resume-test'],
  ['/practice?mix=resume', 'resume-mix'],
  ['/practice?mix=1', 'mix'],
])('keeps %s through sign-in without forwarding extra text', (target, key) => {
  const url = new URL(target, origin);
  url.searchParams.set('note', 'private');
  const path = studySignIn(url.pathname, url.search);
  expect(path).toBe('/?study=' + key);
  const signIn = new URL(path, origin);
  expect(studySignInReturn(signIn)).toBe(origin + path);
  expect(studyAfterSignIn(signIn)).toBe(target);
});

it('discards unknown credentials and private query fragments', () => {
  expect(studySignIn('/practice', '?cert=__proto__&note=personal')).toBe('/');
  expect(studySignIn('/practice', '?cert=https%3A%2F%2Fexample.test')).toBe('/');
  expect(studySignIn('/practice', '?q=AIGP&set=check%26note%3Dprivate')).toBe('/?study=aigp');
});
