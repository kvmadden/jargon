import { studyDestination, studyKey } from '../practice/study-path';

// Keep only a recognized study destination, including the original test
// choice. Neither a pasted search nor a return URL belongs in a public link.
export function demoLinks(search: string) {
  const [path, query] = studyDestination(search).split('?');
  const key = studyKey(path, query ?? '');
  const quality = key === 'cphq' || key === 'cphq-test';
  const home = key ? '/?study=' + key : '/';
  return {
    quality,
    diagnostic: key === 'cphq-test',
    home,
    href: key ? '/demo?study=' + key : '/demo',
    signIn: home + (key ? '&' : '?') + 'signin=1',
    label: quality ? 'try a CPHQ lesson' : 'try a lesson',
  };
}
