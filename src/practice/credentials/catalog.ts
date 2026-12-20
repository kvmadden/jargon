import { decodeIdentifier } from '../decoder';
import { aiCourse } from './course-aigp';
import { cspoCourse } from './course-cspo';
import { qualityCourse } from './course-cphq';
import { pmpCourse } from './course-pmp';
import { pagesFor, type Course } from './reader';
import type { Track } from './packs';

export const courses: Record<Track, Course> = {
  AIGP: aiCourse,
  CSPO: cspoCourse,
  CPHQ: qualityCourse,
  PMP: pmpCourse,
};
export const studyTracks = Object.keys(courses) as Track[];
export const sections = Object.fromEntries(studyTracks.map((k) => [k, pagesFor(courses[k])])) as Record<
  Track,
  ReturnType<typeof pagesFor>
>;
export const home = '/practice?cert=all';
export const exam = '/practice?q=AIGP&set=diagnostic';
export const mini = '/practice?q=AIGP&set=check';
export const storyPath = (track: Track) => '/practice?cert=' + track;
export const courseName = Object.fromEntries(
  studyTracks.map((t) => [t, decodeIdentifier(t)!.literalExpansion]),
) as Record<Track, string>;
export const nudge: Record<Track, string> = {
  AIGP: 'Two publishers. One document. Learn how to read the number on the cover, then choose the right standard for a health plan.',
  CSPO: 'A member has faxed the same form three times. Who decides what to build?',
  CPHQ: 'The pharmacy reports a 10-minute wait. The patient waited 30. Both clocks work.',
  PMP: 'Build a project plan around a rollout. Find out who can approve a change and what a delay really costs.',
};
