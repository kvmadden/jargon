import { EXAMPLE_LESSONS } from './analytics/example-lessons';

// Today and Questions must open the same lesson for each saved explanation.
export function lessonTarget(termId: string) {
  const id = /^case:([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(termId)?.[1];
  if (!id) return { kind: 'term', href: '/term/' + encodeURIComponent(termId) };
  if (id.startsWith('example-')) {
    const found = EXAMPLE_LESSONS.some(item => item.id === id);
    return { kind: 'example', href: found ? '/practice/' + id.slice('example-'.length) + '?example=1' : '/practice' };
  }
  return { kind: 'case', href: '/practice/' + id };
}
