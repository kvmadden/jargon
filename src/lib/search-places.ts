// The places search can open. One list, in the words a learner uses. A place
// marked dev is listed only in a development build.

import type { Command } from './command-palette';

interface SearchPlace extends Command {
  /** Only listed in a development build. */
  dev?: boolean;
}

const PLACES: SearchPlace[] = [
  { id: '/home', kind: 'route', name: 'today', subtitle: 'what is due and how long it takes', keywords: ['home', 'continue', 'due'], target: '/home' },
  { id: '/plan', kind: 'route', name: 'plan', subtitle: 'your goals, their dates and the daily pace', keywords: ['goal', 'date', 'pace', 'exam', 'cert'], target: '/plan' },
  { id: '/words', kind: 'route', name: 'words', subtitle: 'courses, every path and more to explore', keywords: ['paths', 'courses', 'browse', 'library'], target: '/words' },
  { id: '/profile', kind: 'route', name: 'you', subtitle: 'streak, mastery and your profile', keywords: ['profile'], target: '/profile' },
  { id: '/settings', kind: 'route', name: 'settings', subtitle: 'reminders, your profile and your account', keywords: ['preferences', 'reminder', 'account', 'sign out', 'translator settings', 'personalization', 'edit profile'], target: '/settings' },
  { id: '/questions', kind: 'route', name: 'lesson questions', subtitle: 'saved lesson questions and answers', keywords: ['questions', 'ask', 'inbox'], target: '/questions' },
  { id: '/feedback', kind: 'route', name: 'feedback loop', subtitle: 'your notes, replies, check-ins, and shipped changes', keywords: ['feedback', 'reply', 'check-in', 'inbox'], target: '/feedback' },
  { id: '/spotted', kind: 'route', name: 'spotted in the wild', subtitle: 'translate a phrase and practice the terms you find', keywords: ['paste', 'transcript', 'scan', 'translate', 'translation', 'translator', 'plain english', 'explain', 'abbreviation', 'acronym'], target: '/spotted' },
  { id: '/mastered', kind: 'route', name: 'mastered terms', subtitle: 'every term you know cold, ready to print', keywords: ['gallery', 'print', 'pdf'], target: '/mastered' },
  { id: '/whats-new', kind: 'route', name: "what's new", subtitle: 'terms added lately', keywords: ['new'], target: '/whats-new' },
  { id: '/gift/send', kind: 'route', name: 'gift Jargon', subtitle: 'set up a profile for someone you love', keywords: ['share', 'invite'], target: '/gift/send' },
  { id: '/program/agentic-era-operator', kind: 'route', name: 'agentic era course', subtitle: 'eight guided modules on working with AI agents', keywords: ['second sword', 'agents'], target: '/program/agentic-era-operator' },
  { id: '/atlas', kind: 'route', name: 'concept atlas', subtitle: 'how the big ideas connect', keywords: ['atlas', 'concepts', 'map'], target: '/atlas' },
];

export function searchPlaces(opts: { dev?: boolean } = {}): Command[] {
  return PLACES.filter((place) => opts.dev || !place.dev).map(({ dev: _dev, ...command }) => command);
}
