// Fictional audits. The denominator moves. Every claim stays in its original position.
export const claims = { rows: 5, falseAlarms: 2, caught: 3, missed: 1, clear: 70 };
const { rows, falseAlarms, caught, missed, clear } = claims;
const hit = rows * caught;
const flagged = hit + rows * falseAlarms;
const errors = hit + rows * missed;
const total = flagged + missed * rows + clear;
export const groups = [
  { label: 'false alarms', title: 'False alarms', key: 'alarm', count: falseAlarms * rows },
  { label: 'caught', title: 'Errors caught', key: 'hit', count: hit },
  { label: 'missed', title: 'Errors missed', key: 'miss', count: missed * rows },
] as const;
export const views = [
  {
    term: 'precision',
    plain: 'of all flags',
    base: flagged,
    count: hit,
    short: 'flagged claims',
    why: 'Of the claims the AI flagged, what share really had errors?',
    cue: 'Count hits plus false alarms.',
  },
  {
    term: 'recall',
    plain: 'of all errors',
    base: errors,
    count: hit,
    short: 'real errors',
    why: 'Of all the claims with errors, what share did the AI catch?',
    cue: 'Count hits plus missed errors.',
  },
] as const;
export const percent = (n: number, d: number) => +((n / d) * 100).toFixed(1) + '%';
export const filterExample = { blocked: 40, spam: 30, missed: 6 };
const { blocked, spam, missed: inbox } = filterExample;
export const filterGroups = [
  ['Spam blocked', spam],
  ['Valid emails blocked', blocked - spam],
  ['Spam missed', inbox],
] as const;

// The learner sees three non-overlapping groups. Each proposed total
// represents a different way of grouping those same messages.
export const filterTotals = [
  { total: spam + inbox, feedback: `${spam + inbox} counts all spam. That measures recall.` },
  {
    total: blocked,
    feedback: `Right. Count all ${blocked} blocked emails, including the ${blocked - spam} false alarms.`,
  },
  {
    total: blocked + inbox,
    feedback: `${blocked + inbox} includes the ${inbox} missed emails. They weren’t blocked.`,
  },
];

export const claimWalk = [
  {
    name: 'the audit',
    title: 'can we trust the flags?',
    sub: 'AI flagged ' + flagged + ' of ' + total + ' claims.',
    caption: 'A reviewer confirmed ' + hit + ' flags.',
    body: clear + ' claims had no flag or error.',
    go: 'Next · Precision',
  },
  {
    name: 'precision',
    title: 'Precision',
    sub: 'What share of flags were right?',
    caption: hit + ' ÷ ' + flagged + ' =',
    body: 'Include the ' + (flagged - hit) + ' false alarms.',
    go: 'Next · Recall',
  },
  {
    name: 'recall',
    title: 'Recall',
    sub: 'What share of errors did it find?',
    caption: hit + ' ÷ ' + errors + ' =',
    body: 'Include the ' + (errors - hit) + ' missed errors.',
    go: 'Try it',
  },
  {
    name: 'new situation',
    title: 'A spam filter',
    sub: 'How often was a blocked email spam?',
    caption: 'Divide ' + spam + ' by which total?',
    body: '',
    go: 'Show answer',
  },
  {
    name: 'explanation',
    title: 'Precision',
    sub: 'Of the ' + blocked + ' blocked emails, ' + spam + ' were spam.',
    caption: spam + ' ÷ ' + blocked + ' =',
    body: 'The ' + inbox + ' missed spam emails count toward recall. They were never blocked.',
    go: 'Replay',
  },
] as const;

export function claimReading(isRecall: boolean, tally = false) {
  const current = views[+isRecall]!;
  return [
    {
      title: 'False alarms',
      body: 'Each ring is a flag the reviewer cleared.',
    },
    {
      title: 'Errors caught',
      body: 'Dots show real hits. Both rates start with these ' + hit + '.',
    },
    {
      title: 'Errors missed',
      body: 'A square marks an error only the reviewer found.',
    },
    {
      title: 'Denominator',
      body:
        (tally ? 'Add the highlighted rows. ' : 'Count inside the box. ') +
        'Divide by ' +
        current.base +
        (isRecall ? ' errors.' : ' flags.'),
    },
    {
      title: 'The other ' + clear,
      body: 'No error, no flag. Both rates leave these out.',
    },
  ];
}
