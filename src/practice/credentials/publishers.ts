import { published, iso, ref } from './course-sources.ts';
import type { Reference } from './reader.ts';

export const publisherNames = {
  ISO: 'International Organization for Standardization',
  IEC: 'International Electrotechnical Commission',
};
export const shortName = 'ISO comes from isos, Greek for “equal.” It works across languages.';
export const iecRole = 'IEC uses its initials. It develops standards for electrical and electronic technologies.';
export const jointRole = 'ISO and IEC publish it together.';
export const labelReferences: Reference[] = [
  ref('ISO · why this name?', 'isoName'),
  ref('IEC · what it does', 'iecName'),
  iso('42001'),
];
export const prefixExplanation =
  'ISO is the short name for the ' + publisherNames.ISO + '. IEC stands for the ' + publisherNames.IEC + '.';
export const pubSources = { ISO: published.isoName, IEC: published.iecName };
