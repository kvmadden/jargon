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
    cue: 'Start with all the flags, including false alarms.',
  },
  {
    term: 'recall',
    plain: 'of all errors',
    base: errors,
    count: hit,
    short: 'real errors',
    why: 'Of all the claims with errors, what share did the AI catch?',
    cue: 'Start with all the errors, including the ones the AI missed.',
  },
] as const;
export const percent = (n: number, d: number) => +((n / d) * 100).toFixed(1) + '%';
export const filterExample = { blocked: 40, spam: 30, missed: 6 };
const { blocked, spam, missed: inbox } = filterExample;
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
    sub: 'How often was the filter right when it blocked an email?',
    caption: 'Name the rate and calculate it.',
    body: 'First decide which emails count.',
    go: 'Show answer',
  },
  {
    name: 'explanation',
    title: 'Precision',
    sub: spam + ' of the ' + blocked + ' blocked emails were spam.',
    caption: spam + ' ÷ ' + blocked + ' =',
    body: 'The ' + inbox + ' missed emails only count for recall.',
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
