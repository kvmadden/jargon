export type PrintSubject = 'management' | 'risk' | 'impact' | 'terms';
import { iso, ref } from './course-sources.ts';
import type { Reference } from './reader.ts';

export type Guide = {
  id: PrintSubject;
  number: string;
  year: number;
  label: string;
  title: string;
  kind: string;
  question: string;
  request: [string, string, string];
  rule: string;
  contrast: string;
  cue: string;
  action: string;
  shape: string;
  example: string;
  challenge: string;
  reason: string;
  near: string;
};
export const manuals: readonly Guide[] = [
  {
    id: 'management',
    number: '42001',
    year: 2023,
    label: 'Management system',
    title: 'who’s in charge?',
    kind: 'Requirements',
    question: 'How does the plan govern AI?',
    request: ['', 'Who approves AI use', ' here? How often do you check the controls?'],
    rule: 'sets the requirements for how an organization manages AI.',
    contrast:
      'A certificate covers the management system. It cannot tell you whether one appeals model is accurate.',
    cue: 'Pair 42 001 with 27 001. Both set management system requirements. Think AI for 42 001 and information security for 27 001.',
    action: 'Review controls',
    shape: 'The checklist shows an audit. Who approves AI use and checks the controls?',
    example: 'Think of the policies and review schedule for an entire pharmacy network.',
    challenge:
      'A publisher wants independent certification of how it governs AI across all its newsrooms. Which standard sets the requirements?',
    reason: 'The publisher wants an audit of its whole management system.',
    near: 'A risk assessment alone would satisfy the request.',
  },
  {
    id: 'risk',
    number: '23894',
    year: 2023,
    label: 'Risk management',
    title: 'what could go wrong?',
    kind: 'Guidance',
    question: 'How should the plan manage risk?',
    request: ['AI can misroute appeals. How do we ', 'weigh that risk', '?'],
    rule: 'helps teams identify, assess and manage AI risks.',
    contrast: 'Use 23894 to work through a risk. Use 42001 for the management system an auditor can certify.',
    cue: 'Link 23 894 to its 2023 edition. First define the words in 22 989 (2022). Then work through the risk in 23 894 (2023).',
    action: 'Spot a risk',
    shape: 'The warning sign marks a risk. What could go wrong and how should we handle it?',
    example: 'Think of tracing how a refill could go to the wrong store, then choosing a check to catch it.',
    challenge:
      'A freight company wants a process to estimate the likelihood of routing failures and choose controls for them. Which AI guide fits?',
    reason: 'The team needs a method for analyzing and treating risk.',
    near: 'The company has asked for a management system certificate.',
  },
  {
    id: 'impact',
    number: '42005',
    year: 2025,
    label: 'Impact assessment',
    title: 'who feels the effects?',
    kind: 'Guidance',
    question: 'Who is affected by this system?',
    request: ['If AI routes appeals, ', 'who might wait longer', '?'],
    rule: 'helps assess an AI system’s effects on people, groups and society.',
    contrast:
      'A risk register can inform the assessment. The question here is how this particular system changes outcomes for people.',
    cue: '4200 is shared with 42001. The final 5 can remind you of the 2025 edition. Ask who waits longer because of one system.',
    action: 'Who’s affected?',
    shape: 'The people represent groups this system could affect. Would some members have to wait longer?',
    example: 'Think of checking which patients have a longer journey after pickup locations change.',
    challenge:
      'A city is studying how a particular transit algorithm changes access for shift workers and wheelchair users. Which guide fits that assessment most directly?',
    reason: 'The city is assessing the consequences for affected groups.',
    near: 'The city is defining the term “algorithm” for all departments.',
  },
  {
    id: 'terms',
    number: '22989',
    year: 2022,
    label: 'Concepts and terms',
    title: 'model or system?',
    kind: 'Definitions',
    question: 'What does “system” mean?',
    request: ['What do we mean by ', 'model and system', '?'],
    rule: 'defines AI terms. A model predicts a delay. The system routes the appeal.',
    contrast:
      'Definitions can settle what the teams mean. They cannot establish that the system is safe or well managed.',
    cue: 'Read 22 989 next to its 2022 edition. Put the dictionary first, a year before the 2023 risk guide, 23 894.',
    action: 'Define terms',
    shape: 'The book gives everyone the same vocabulary. What does each word mean?',
    example: 'Think of agreeing on what counts as a refill before comparing refill rates.',
    challenge:
      'Two developers use “training data” and “test data” differently. Which AI standard would give them common vocabulary?',
    reason: 'They need agreed definitions before they can compare work.',
    near: 'They need to estimate harms to affected people.',
  },
];
export const manualRefs: Reference[] = [
  ref('AIGP · core standards, section II.D', 'bka'),
  ...manuals.map((g) => iso(g.number)),
  iso('27001'),
];
// The practice sequence and answer order are independent of the book positions.
export const practiceOrder = [2, 0, 3, 1];
export const fileOrder = [
  [1, 3, 0, 2],
  [3, 2, 0, 1],
  [3, 0, 1, 2],
  [1, 2, 3, 0],
];
export const reasonOrder = [1, 0, 1, 0];
export type FileStage = 'learn' | 'choose' | 'explain' | 'feedback';
export type FileProgress = {
  stage: FileStage;
  current: number;
  read: number[];
  trial: number;
  pick: number | null;
  clue: number | null;
  help: boolean;
  first: number;
  later: number[];
};
export function firstFile(index = 0): FileProgress {
  const current = Number.isInteger(index) && !!manuals[index] ? index : 0;
  return {
    stage: 'learn',
    current,
    read: [current],
    trial: 0,
    pick: null,
    clue: null,
    help: false,
    first: 0,
    later: [],
  };
}
export function pristineFile(p: FileProgress, trial: number): FileProgress {
  return { ...p, stage: 'choose', current: practiceOrder[trial]!, trial, pick: null, clue: null, help: false };
}
export function openFile(p: FileProgress, index: number): FileProgress {
  return { ...p, stage: 'learn', current: index, read: [...new Set([...p.read, index])] };
}
export function resolveFile(p: FileProgress, pick: number, clue: number): FileProgress {
  const held = pick === p.current && clue === reasonOrder[p.trial] && !p.help;
  return {
    ...p,
    stage: 'feedback',
    clue,
    pick,
    first: p.first + (held ? 1 : 0),
    later: held ? p.later : [...new Set([...p.later, p.current])],
  };
}
