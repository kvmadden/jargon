import { studyDestination, studyKey } from '../practice/study-path';
import { TERM } from './showcase-content';

export const samples = {
  systems: {
    title: TERM.term,
    topic: 'systems',
    question: 'The elevator button is lit. Does pressing it again call another car?',
    invitation: 'Try a second press, a payment retry or a duplicate work order. Then change one detail.',
  },
  CPHQ: {
    title: 'control limits',
    topic: 'CPHQ · data analysis',
    question: 'The failure rate is 17% this week. Is that a warning sign?',
    invitation: 'Change how many orders you check. Watch what happens to the same 17%.',
  },
  AIGP: {
    title: 'precision & recall',
    topic: 'AIGP · AI evaluation',
    question: 'AI flagged 25 claims. Reviewers found 20 errors in all. What share of the flags were right?',
    invitation: 'Switch between the flags and the real errors. See how the same 15 hits tell two different stories.',
  },
  CSPO: {
    title: 'choosing what to build',
    topic: 'CSPO · product ownership',
    question: 'Why did a member send the same form three times even after the fax went through?',
    invitation: 'Compare two fixes and decide what would tell you whether either one helped.',
  },
  PMP: {
    title: 'earned value',
    topic: 'PMP · project performance',
    question: 'The team spent less than planned. Could the work still be over budget?',
    invitation: 'Move the cost and schedule separately. See what each dollar actually bought.',
  },
} as const;
export type Sample = keyof typeof samples;

// Sign-in always returns to the original destination, even after a different
// sample. Only known study keys can cross that boundary.
export function demoLinks(search: string) {
  const [path, query] = studyDestination(search).split('?');
  const key = studyKey(path, query ?? '');
  const start = key?.replace(/^(cert|learn)-/, '').split('-')[0].toUpperCase();
  const sample: Sample = start === 'CPHQ' || start === 'AIGP' || start === 'CSPO' || start === 'PMP'
    ? start : key === 'cert-all' ? 'AIGP' : 'systems';
  const home = key ? '/?study=' + key : '/';
  return {
    sample,
    quality: sample === 'CPHQ',
    diagnostic: key === 'cphq-test',
    home,
    href: key ? '/demo?study=' + key : '/demo',
    signIn: home + (key ? '&' : '?') + 'signin=1',
    label: sample === 'systems' ? 'try a lesson' : 'try ' + (sample === 'AIGP' ? 'an ' : 'a ') + sample + ' lesson',
  };
}
