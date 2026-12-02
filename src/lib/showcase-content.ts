// /showcase: the public replay of one personalized explanation.
//
// Everything here is made up for the demo: the person, both drafts and the
// checker's notes. Nothing calls the writer or the checker, and no account or
// database row is read. What IS real: the canonical one-line definition (copied
// from the curated `sys-idempotent` row in supabase/seed.sql) and the eight
// criteria, which are the exact keys personalize-term's verifier returns. The
// test file holds both of those lines.
//
// Kevin's rulings (11/3, restated 12/1): the wordmark, small labels and the term
// itself stay lowercase. Every sentence a learner reads uses normal sentence
// case and punctuation, comes as bullets rather than paragraphs, and never uses
// a semicolon or an em dash. showcase.test.tsx checks every string below.

export type CriterionId =
  | 'technical_accuracy_preserved'
  | 'analogy_is_grounded'
  | 'analogy_fits_the_term'
  | 'example_reads_natural'
  | 'analogy_target_accurate'
  | 'analogy_is_warranted'
  | 'analogy_target_accurate_specific'
  | 'vocabulary_within_reach';

export interface CriterionMeta {
  id: CriterionId;
  /** Plain-English name shown in the checker panel. */
  label: string;
}

export const CRITERIA: CriterionMeta[] = [
  { id: 'technical_accuracy_preserved', label: 'The tech facts survive.' },
  { id: 'analogy_is_grounded', label: 'The comparison comes from their life.' },
  { id: 'analogy_fits_the_term', label: 'It works the same way as the term.' },
  { id: 'example_reads_natural', label: 'The example sounds like them.' },
  { id: 'analogy_target_accurate', label: 'Every claim about their world is true.' },
  { id: 'analogy_is_warranted', label: 'The comparison earns its place.' },
  { id: 'analogy_target_accurate_specific', label: 'It uses the words they use.' },
  { id: 'vocabulary_within_reach', label: 'No other jargon sneaks in.' },
];

export interface Check {
  result: 'pass' | 'fail';
  /** One short sentence. Shown for fails, kept for passes. */
  reasoning: string;
}

export type Verdict = Record<CriterionId, Check> & { uses_analogy: boolean; overall: 'pass' | 'fail' };

export interface Draft {
  /** The writer's explanation, one idea per bullet. */
  means: string[];
  example: string;
  why: string;
}

export const PERSON = {
  name: 'Teo Marsh',
  initials: 'TM',
  fields: [
    { key: 'job', value: 'Building super for 14 years. A 1920s walk-up with one elevator and a cranky boiler.' },
    { key: 'interests', value: 'Rebuilds old tube radios. Plays pickup basketball on Sundays.' },
    { key: 'where they hear it', value: 'The Slack for the new work-order app the owners bought.' },
  ],
  /** The field the writer uses. Indexes into `fields`. */
  usedField: 0,
  learned: ['webhook', 'deploy', 'retry'],
};

export const TERM = {
  term: 'idempotent',
  pronunciation: 'eye-dem-POH-tent',
  path: 'systems',
  difficulty: 'med',
  // Canonical, verbatim from the curated sys-idempotent row.
  oneLine: 'Safe to run more than once because the repeated run leaves the system in the same final state.',
};

export const DRAFT_ONE: Draft = {
  means: [
    'Idempotent is like doing your boiler rounds twice.',
    'The second walk-through confirms what the first one found, so nothing gets missed.',
  ],
  example: 'The vendor said the overnight sync is idempotent, so it double-checks itself.',
  why: 'It means the app is checking its own work.',
};

export const VERDICT_ONE: Verdict = {
  uses_analogy: true,
  overall: 'fail',
  technical_accuracy_preserved: {
    result: 'fail',
    reasoning: 'A repeat that changes nothing is not the same as a repeat that confirms.',
  },
  analogy_is_grounded: { result: 'pass', reasoning: 'Boiler rounds come straight from the job field.' },
  analogy_fits_the_term: {
    result: 'fail',
    reasoning: 'A second walk-through is a new inspection, not a repeat that lands on a state already set.',
  },
  example_reads_natural: { result: 'pass', reasoning: 'It sounds like something a super would say.' },
  analogy_target_accurate: {
    result: 'fail',
    reasoning: 'Supers do repeat rounds, but that models checking, not idempotence.',
  },
  analogy_is_warranted: { result: 'pass', reasoning: 'Retry safety is abstract enough to need a comparison.' },
  analogy_target_accurate_specific: { result: 'pass', reasoning: '“Rounds” is the word a super uses.' },
  vocabulary_within_reach: { result: 'pass', reasoning: 'No other technical terms.' },
};

export const DRAFT_TWO: Draft = {
  means: [
    'Think of the hall call button in your lobby.',
    'Press it once and a car is on its way. Press it six more times and you still get one car, because the controller already has the call.',
    'An idempotent operation works the same way. Running it again lands on a request that’s already in, so nothing doubles.',
  ],
  example: 'The vendor says the work-order sync is idempotent, so if it retries overnight we won’t wake up to three tickets for the same leak.',
  why: 'Apps retry whenever a connection drops. If the retry is idempotent, the leak shows up once instead of three times.',
};

export const VERDICT_TWO: Verdict = {
  uses_analogy: true,
  overall: 'pass',
  technical_accuracy_preserved: { result: 'pass', reasoning: 'Repeat runs leave the same final state.' },
  analogy_is_grounded: { result: 'pass', reasoning: 'The lobby elevator is in the job field.' },
  analogy_fits_the_term: { result: 'pass', reasoning: 'A registered call ignores repeats, just like a retry-safe operation.' },
  example_reads_natural: { result: 'pass', reasoning: 'A real worry about the real app.' },
  analogy_target_accurate: { result: 'pass', reasoning: 'Extra presses on a registered hall call don’t add cars.' },
  analogy_is_warranted: { result: 'pass', reasoning: 'Plain English leaves fog here, and the button clears it.' },
  analogy_target_accurate_specific: { result: 'pass', reasoning: '“Hall call” is what elevator techs and supers say.' },
  vocabulary_within_reach: { result: 'pass', reasoning: '“Retry” is already in their learned words.' },
};

/** The one swap the rewrite makes, for the rewrite step. */
export const SWAP = {
  out: 'Doing your boiler rounds twice',
  in: 'Pressing the hall call button again',
  why: 'A second inspection can find something new. A second press changes nothing, and that is what idempotent means.',
};

/** Every sentence a learner reads, for the casing and punctuation test. */
export function learnerSentences(): string[] {
  return [
    ...PERSON.fields.map((f) => f.value),
    TERM.oneLine,
    ...[DRAFT_ONE, DRAFT_TWO].flatMap((d) => [...d.means, d.example, d.why]),
    ...CRITERIA.map((c) => c.label),
    ...[VERDICT_ONE, VERDICT_TWO].flatMap((v) => CRITERIA.map((c) => v[c.id].reasoning)),
    SWAP.why,
  ];
}

export const STEPS = [
  { id: 'meet', label: 'meet teo' },
  { id: 'draft', label: 'first draft' },
  { id: 'check', label: 'the checker' },
  { id: 'rewrite', label: 'rewrite' },
  { id: 'ship', label: 'ships' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];

export function failures(verdict: Verdict): CriterionMeta[] {
  return CRITERIA.filter((criterion) => verdict[criterion.id].result === 'fail');
}
