import { studyKey } from '../practice/study-path';

// The app bar (Kevin, 2026-11-03): search and feedback live in a bar at the
// top of the page at every size, never in buttons floating over the content.
//
// The splash, welcome and public atlas screens show no bar. Onboarding and the
// gift screens keep their own centered wordmark, so the bar there shows only
// the two buttons.
const NO_BAR = [/^\/$/, /^\/welcome\/?$/, /^\/atlas\/?$/, /^\/demo\/?$/, /^\/showcase\/?$/];
const OWN_WORDMARK = [/^\/onboarding(\/|$)/, /^\/gift(\/|$)/];

export function showsAppBar(pathname: string): boolean {
  return !NO_BAR.some((pattern) => pattern.test(pathname));
}

export function appBarShowsWordmark(pathname: string): boolean {
  return !OWN_WORDMARK.some((pattern) => pattern.test(pathname));
}

// Navigation (2026-12-08): four places and one action. On a phone they sit in
// a bottom bar, two places, the study button, two places. On a wide screen the
// same four places sit in the app bar. This list is the only one: the bar,
// the tab bar and the search palette read it.
export type PlaceId = 'today' | 'plan' | 'words' | 'you';

export interface Place {
  id: PlaceId;
  label: string;
  to: string;
  /** Every screen that lives under this place, so it lights up there too. */
  owns: RegExp[];
}

export const PLACES: readonly Place[] = [
  { id: 'today', label: 'today', to: '/home', owns: [/^\/home\/?$/, /^\/review\/?$/] },
  { id: 'plan', label: 'plan', to: '/plan', owns: [/^\/plan\/?$/, /^\/program\//, /^\/practice(\/|$)/] },
  {
    id: 'words',
    label: 'words',
    to: '/words',
    owns: [/^\/words\/?$/, /^\/path\//, /^\/term\//, /^\/mastered\/?$/, /^\/spotted\/?$/, /^\/whats-new\/?$/],
  },
  {
    id: 'you',
    label: 'you',
    to: '/profile',
    owns: [/^\/profile\/?$/, /^\/settings\/?$/, /^\/questions\/?$/, /^\/feedback\/?$/, /^\/delete-account\/?$/],
  },
];

export const STUDY_PATH = '/study';

export function activePlace(pathname: string): PlaceId | null {
  return PLACES.find((place) => place.owns.some((pattern) => pattern.test(pathname)))?.id ?? null;
}

// A lesson or a crossword is a focused run with its own way out and its own
// controls pinned to the bottom, so it shows no navigation.
// Neither do the screens before an account is set up.
const NO_NAV = [/^\/lesson(\/|$)/, /^\/crossword\//, /^\/study\/?$/, /^\/onboarding(\/|$)/, /^\/gift(\/|$)/, /^\/substrate\/?$/];

export function showsNavigation(pathname: string, search = ''): boolean {
  // Focused lessons and timed checks have an exit to Study paths and their
  // own next action. Keep the Study button off the answer choices.
  if (pathname === '/practice') {
    const key = studyKey(pathname, search);
    if (key?.startsWith('learn-') || key === 'aigp-check' || key === 'aigp-diagnostic') return false;
  }
  return showsAppBar(pathname) && !NO_NAV.some((pattern) => pattern.test(pathname));
}
