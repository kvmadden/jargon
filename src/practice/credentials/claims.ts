// Fictional audits. The denominator moves. Every claim stays in its original position.
export const claims = { rows: 5, falseAlarms: 2, caught: 3, missed: 1, clear: 70 };
const { rows, falseAlarms, caught, missed, clear } = claims;
const hit = rows * caught;
const flagged = hit + rows * falseAlarms;
const errors = hit + rows * missed;
const total = flagged + missed * rows + clear;
export const groups = [
  { label: 'false alarms', key: 'alarm', count: falseAlarms * rows },
  { label: 'caught', key: 'hit', count: hit },
  { label: 'missed', key: 'miss', count: missed * rows },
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
    sub: 'An AI flags ' + flagged + ' possible billing errors. A reviewer checks all ' + total + ' claims.',
    caption: hit + ' of the ' + flagged + ' flags were right.',
    body: 'The ' + clear + ' clean claims the AI left alone stay off the chart.',
    go: 'See how often a flag was right',
  },
  {
    name: 'precision',
    title: 'Precision',
    sub: views[0].why,
    caption: hit + ' ÷ ' + flagged + ' =',
    body:
      'The ' +
      (flagged - hit) +
      ' false alarms count because the AI flagged them. So ' +
      percent(hit, flagged) +
      ' of its flags were right.',
    go: 'Count all the errors',
  },
  {
    name: 'recall',
    title: 'Recall',
    sub: views[1].why,
    caption: hit + ' ÷ ' + errors + ' =',
    body:
      'Same ' +
      hit +
      ' caught. Add the ' +
      (errors - hit) +
      ' missed and you get ' +
      errors +
      ' real errors. The AI caught ' +
      percent(hit, errors) +
      ' of them.',
    go: 'Try a new example',
  },
  {
    name: 'new situation',
    title: 'A spam filter',
    sub: 'You want to know how often the filter was right when it blocked an email.',
    caption: 'What’s the rate? What’s it called?',
    body: 'Work it out in your head if you like. This example is unscored.',
    go: 'Show the explanation',
  },
  {
    name: 'explanation',
    title: 'Precision',
    sub: 'Start with the ' + blocked + ' emails the filter blocked. Of those, ' + spam + ' were actually spam.',
    caption: spam + ' ÷ ' + blocked + ' =',
    body:
      'The ' +
      inbox +
      ' it missed belong in a different question. Recall asks what share of all ' +
      (spam + inbox) +
      ' spam emails it caught.',
    go: 'Replay the lesson',
  },
] as const;

export function claimReading(isRecall: boolean) {
  const current = views[+isRecall]!;
  return [
    {
      title: 'A flag can be wrong',
      body:
        'Each ring is a claim the AI flagged. A person checked it and found no error. Two columns of ' +
        rows +
        ' make ' +
        (flagged - hit) +
        ' false alarms.',
    },
    {
      title: 'Both agree',
      body:
        'Each solid dot is an error the AI flagged and a person confirmed. Three columns of ' +
        rows +
        ' make ' +
        hit +
        ' catches. Both percentages start with ' +
        hit +
        '.',
    },
    {
      title: 'An error can slip by',
      body:
        'Each square is a real error the reviewer found but the AI missed. These ' +
        (errors - hit) +
        ' belong with real errors, even though no flag went up.',
    },
    {
      title: isRecall ? 'Count all real errors' : 'Count everything flagged',
      body:
        (isRecall
          ? hit + ' caught + ' + (errors - hit) + ' missed = ' + errors + ' real errors. '
          : flagged - hit + ' false alarms + ' + hit + ' caught = ' + flagged + ' flags. ') +
        'Divide ' +
        hit +
        ' by ' +
        current.base +
        '. ' +
        percent(hit, current.base) +
        (isRecall ? ' of the real errors were caught.' : ' of the flags were right.'),
    },
    {
      title: 'Where are the other ' + clear + '?',
      body:
        'The AI left ' +
        clear +
        ' error-free claims alone. They had neither a flag nor an error, so both calculations leave them out. All ' +
        total +
        ' claims are accounted for.',
    },
  ];
}
