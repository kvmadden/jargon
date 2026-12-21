import type { Track } from './packs.ts';

export type Reference = readonly [label: string, url: string];
export type Pair = readonly [term: string, meaning: string];
// The label, standards and chart walkthroughs supply their own interactive checks.
export type Fact = readonly [term: string, meaning: string, question?: string];
export type Reading = {
  id: string;
  codes: string[];
  title: string;
  anchor: string;
  facts: Fact[];
  example: string;
  refs: Reference[];
  context?: Pair;
};
export type Chapter = { name: string; scope: string; cards: Reading[] };
export type Course = {
  outline: Reference;
  edition: string;
  focus: string;
  chapters: Chapter[];
};

export function page(
  slug: string,
  title: string,
  anchor: string,
  facts: Fact[],
  example: string,
  refs: Reference[],
  context?: Pair,
): Reading {
  const [id, ...codes] = slug.split(' ');
  return { id: id!, codes, title, anchor, facts, example, refs, context };
}
export const chapter = (name: string, scope: string, ...cards: Reading[]): Chapter => ({
  name,
  scope,
  cards,
});
export const learnPath = (track: Track) => '/practice?cert=' + track + '&mode=learn';
export function pagesFor(course: Course) {
  return course.chapters.flatMap((group, chapterIndex) =>
    group.cards.map((card, step) => ({ card, group, chapterIndex, step })),
  );
}
// A rough reading budget with time to pause on each example. The expandable sources
// and historical notes are optional and are excluded from the estimate.
export function minutes(cards: Reading[]) {
  const words = cards.reduce(
    (count, card) =>
      count +
      [card.title, card.anchor, ...card.facts.flatMap(([name, meaning]) => [name, meaning]), card.example]
        .join(' ')
        .trim()
        .split(/\s+/).length,
    0,
  );
  return Math.ceil(words / 130 + cards.length * 0.25);
}
