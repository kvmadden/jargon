import type { CareId } from './study-path';

export type FieldTerm = { term: string; meaning: string; example: string };

// Use the case facts as cues without giving away the scored calculations.
export const fieldTerms: Record<CareId, [FieldTerm, FieldTerm, FieldTerm, FieldTerm]> = {
  'mc-measures': [
    {
      term: 'Denominator',
      meaning: 'The total number of people eligible for this measure.',
      example: 'Store A keeps all 100 flagged members in its pickup rate, including those who never answered.',
    },
    {
      term: 'Numerator',
      meaning: 'The count of eligible people who meet the stated condition.',
      example: 'The five members who picked up without a conversation still count toward Store A’s seven-day total.',
    },
    {
      term: 'Reach',
      meaning: 'The share of people on the outreach list who had a conversation with the team.',
      example: 'The manager asks what share of the 100 flagged members spoke to someone on the team.',
    },
    {
      term: 'Balancing measure',
      meaning: 'A measure that checks for unintended effects of a change elsewhere.',
      example: 'If calls take more staff time, check how quickly the team answers questions at the counter.',
    },
  ],
  'mc-access': [
    {
      term: 'Formulary',
      meaning: 'A plan’s list of covered drugs and the conditions that apply to them.',
      example: 'The team checks the plan’s published drug list to find the inhaler and its tier.',
    },
    {
      term: 'PBM',
      meaning: 'A pharmacy benefit manager administers prescription benefits for a health plan.',
      example: 'This organization processes the rebilled claim on the plan’s behalf and returns a $96 copay.',
    },
    {
      term: 'Prior authorization',
      meaning: 'A requirement to obtain approval before the plan will cover a drug.',
      example: 'The plan approves the inhaler at hour 28, but the patient still faces the copay.',
    },
    {
      term: 'Step therapy',
      meaning: 'A coverage rule that can require trying a preferred drug first unless an exception applies.',
      example: 'The plan asks whether the patient has already tried its preferred inhaler.',
    },
  ],
  'mc-pdc': [
    {
      term: 'PDC',
      meaning: 'Proportion of days covered is the share of days in a period when fill records suggest medication was available.',
      example: 'The analyst counts each day with medication available once, then divides by the 100 days studied.',
    },
    {
      term: 'Overlap',
      meaning: 'A refill arrives while the previous supply is still expected to last.',
      example: 'The patient refills on day 26 with five days still in hand, so the new supply counts from day 31.',
    },
    {
      term: 'Coverage gap',
      meaning: 'Here, a stretch of days when the fill history shows no remaining medication supply.',
      example: 'The field leader asks what happened between the end of the second fill and the day 81 refill.',
    },
    {
      term: 'Adherence threshold',
      meaning: 'The minimum coverage level a member needs to meet a measure’s criterion.',
      example: 'In this Part D statin example, a member at 80% qualifies and a member at 79% falls short.',
    },
  ],
  'mc-equity': [
    {
      term: 'Care transition',
      meaning: 'A change in the setting or team responsible for someone’s care.',
      example: 'After hospital discharge, the pharmacy team checks for pickup within 48 hours.',
    },
    {
      term: 'Stratification',
      meaning: 'Breaking a measure into groups to see differences that an overall result can hide.',
      example: 'The district separates patients with reliable rides from those who report a transportation barrier.',
    },
    {
      term: 'Percentage points',
      meaning: 'The units for the difference you get when you subtract one percentage from another.',
      example: 'Pickup rises from 40% to 50%. Which units describe the change of 10?',
    },
    {
      term: 'PDSA',
      meaning: 'Plan–Do–Study–Act means predicting a result, testing a change, checking the result and deciding what to adjust.',
      example: 'One site predicts six pickups, tests earlier calls for ten patients, checks the result and adapts.',
    },
  ],
  'mc-variation': [
    {
      term: 'Run chart',
      meaning: 'A plot of results in time order, often with a median as a reference line.',
      example: 'The district plots weekly pickup in order against the first 12 weeks’ median of 50%.',
    },
    {
      term: 'Shift',
      meaning: 'Under this rule, six or more consecutive points on one side of the median signal a possible change.',
      example: 'Six weekly results above the median form a signal even with a tie in the middle.',
    },
    {
      term: 'Common-cause variation',
      meaning: 'The routine ups and downs a stable process produces.',
      example: 'Pickup can fluctuate from week to week even when every store follows the same procedure.',
    },
    {
      term: 'Special-cause variation',
      meaning: 'Variation linked to a circumstance outside the usual pattern of the process.',
      example: 'A store’s pickup rate falls after a one-time phone outage disrupts its usual outreach.',
    },
  ],
  'mc-safety': [
    {
      term: 'Near miss',
      meaning: 'An event that could have caused harm but did not, thanks to timely action or chance.',
      example: 'A pharmacist discovers the missing referral during a callback and arranges access before harm occurs.',
    },
    {
      term: 'Just culture',
      meaning: 'A way to assess accountability that considers working conditions, choices and awareness of risk.',
      example: 'Before deciding on accountability, ask what the coordinator saw and what choices were available.',
    },
    {
      term: 'RCA²',
      meaning: 'Root cause analyses and actions pair a review of what happened with changes to prevent a repeat.',
      example: 'Trace why the task vanished after sending and assign someone to test a safer closure rule.',
    },
    {
      term: 'FMEA',
      meaning: 'Failure modes and effects analysis anticipates how a process could fail and what harm could follow.',
      example: 'Before rollout, walk through what would happen if a receipt alert failed over the weekend.',
    },
  ],
  'mc-value': [
    {
      term: 'PMPM',
      meaning: 'Per member per month expresses cost as total spending divided by enrolled member-months.',
      example: 'The budget lead spreads one month’s program cost across all 20,000 enrolled members.',
    },
    {
      term: 'Comparison group',
      meaning: 'A group outside the pilot that helps estimate what might have happened without the change.',
      example: 'Pickup rose from 62% to 68% at pharmacies outside the pilot.',
    },
    {
      term: 'Difference in differences',
      meaning: 'An estimate that subtracts the comparison group’s change from the pilot group’s change.',
      example: 'The analyst subtracts the six-point gain at other stores from the twelve-point gain at pilot sites.',
    },
    {
      term: 'Decision rule',
      meaning: 'A condition set in advance for expanding, adapting or stopping a pilot.',
      example: 'The committee could require zero overdue referrals and a transport gap of 12 percentage points or less.',
    },
  ],
};
