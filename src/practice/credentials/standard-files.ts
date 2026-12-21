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
  scene: string;
  challenge: string;
  reason: string;
  near: string;
  prompt: string;
  rationale: string;
  distinction: string;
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
    scene: 'The newsroom',
    challenge:
      'A publisher has already ranked errors in its news feed. An auditor now needs criteria to check how every newsroom authorizes AI use and reviews its controls.',
    reason: 'The auditor needs a common test for how the newsrooms govern AI.',
    near: 'The publisher has evaluated errors in its news feed.',
    prompt: 'Look at the scope of the audit. What does the auditor have to check across every newsroom?',
    rationale:
      '42001 gives the auditor management system requirements. A risk ranking covers just one part of that system.',
    distinction:
      'Ranking errors fits risk management. The ranking is finished, and the audit asks a broader question.',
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
    scene: 'A late delivery',
    challenge:
      'A freight team knows which customers suffer when AI picks a bad route. Now it must estimate how often each failure could occur, set priorities and select safeguards.',
    reason: 'The team needs a way to prioritize failures and decide how to treat them.',
    near: 'The team has identified which customers suffer when routes go wrong.',
    prompt: 'Separate the people already identified from the decisions the team still needs to make.',
    rationale:
      '23894 guides risk management. Here the team must weigh likelihood and consequences, then decide how to respond.',
    distinction:
      'A list of affected customers helps with an impact assessment. The next job is to choose safeguards.',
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
    scene: 'The new bus map',
    challenge:
      'A city uses AI to plan bus routes. It already logs routing errors. Would a new map make it harder for night workers or wheelchair users to reach their jobs?',
    reason: 'The city is assessing how the new map could affect access for specific riders.',
    near: 'The city has an ongoing process for tracking errors in its routing software.',
    prompt:
      'Separate what the agency monitors today from what the council wants to learn about the proposed map.',
    rationale:
      '42005 guides an assessment of one AI system’s effects on people. A route may be technically correct and still leave riders stranded.',
    distinction:
      'Monitoring failures helps manage risk. It won’t show who loses access even when the route works as designed.',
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
    scene: 'Two research labs',
    challenge:
      'Two labs want to compare the risks of two AI products. One calls just the predictor a “model.” The other includes the whole workflow. They need to settle that disagreement first.',
    reason: 'The labs disagree on the boundary between a model and a system.',
    near: 'The labs plan to compare the risks of two different products.',
    prompt: 'Which question is blocking the comparison before anyone can start rating risks?',
    rationale:
      '22989 supplies common concepts and terms. Agree on what each lab means by a model before comparing results.',
    distinction:
      'The later comparison may call for risk guidance. The immediate problem is that the labs use a word differently.',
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
export const reasonOrder = [1, 0, 0, 1];
// Before the scenarios changed, a saved clue used the alternating button order.
// Preserve those results without attributing a rewritten reason to the learner.
export function reasonWasRight(p: FileProgress) {
  return p.clue === (p.revision === 2 ? reasonOrder[p.trial] : 1 - (p.trial % 2));
}
export type FileStage = 'learn' | 'choose' | 'explain' | 'feedback';
export type FileProgress = {
  revision?: 2;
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
    revision: 2,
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
  return {
    ...p,
    revision: 2,
    stage: 'choose',
    current: practiceOrder[trial]!,
    trial,
    pick: null,
    clue: null,
    help: false,
  };
}
export function openFile(p: FileProgress, index: number): FileProgress {
  return { ...p, stage: 'learn', current: index, read: [...new Set([...p.read, index])] };
}
export function resolveFile(p: FileProgress, pick: number, clue: number): FileProgress {
  const held = pick === p.current && clue === reasonOrder[p.trial] && !p.help;
  return {
    ...p,
    revision: 2,
    stage: 'feedback',
    clue,
    pick,
    first: p.first + (held ? 1 : 0),
    later: held ? p.later : [...new Set([...p.later, p.current])],
  };
}
