import type { PracticeId } from './study-path';

// Prompts to recall field work. A related pharmacy example can illustrate a decision without implying experience in another role.
export const fieldConnections: Record<PracticeId, { memory: string; evidence: string }> = {
  'mc-measures': {
    memory: 'Have you ever seen a store lead the district on a percentage while reaching surprisingly few people?',
    evidence: 'Which counts did you put side by side, and what did the next refill list show?',
  },
  'mc-access': {
    memory: 'When have you found expensive prescriptions sitting in the pickup bins after the insurance issue cleared?',
    evidence: 'What follow-up did you arrange, and how did you confirm which prescriptions actually left the pharmacy?',
  },
  'mc-pdc': {
    memory: 'Has a switch from 30-day to 90-day fills ever changed how you read an overdue list?',
    evidence: 'Which fill dates and days of supply did you recheck, and what did you learn on the next call?',
  },
  'mc-equity': {
    memory: 'Did a store ever tell you that daytime calls kept missing people who worked through the afternoon?',
    evidence: 'What did you change about outreach, and whose pickup rates did you check afterward?',
  },
  'mc-variation': {
    memory: 'Remember a Monday when one rough weekend made a usually reliable store look like it was slipping?',
    evidence: 'How far back did you look before calling the manager, and did the pattern repeat?',
  },
  'mc-safety': {
    memory: 'Has an incoming pharmacist ever spotted an urgent callback missing from the shift notes?',
    evidence: 'Which step did you change, and how did you check it with a relief pharmacist on duty?',
  },
  'mc-value': {
    memory: 'Have you been asked to take a successful idea from one pharmacy to the whole district?',
    evidence: 'Which other stores did you compare it with, and what convinced you to expand or hold off?',
  },
  launch: {
    memory: 'Remember a new product that appeared in the dispensing system before stores could order it?',
    evidence: 'Who did you bring in to fix the ordering problem, and when did you verify the first delivery?',
  },
  'customer-pbr': {
    memory: 'When did a regional scorecard tell a different story from what you saw at the pickup counter?',
    evidence: 'What did you ask each team to check, and which finding changed the next meeting?',
  },
  'customer-time-to-fill': {
    memory: 'Have you seen wait times improve while the queue of prescriptions awaiting stock kept growing?',
    evidence: 'How did you bring those open orders into the review, and what happened to the oldest ones?',
  },
  'industry-buy-and-bill': {
    memory: 'Recall a time a clinic and a pharmacy each expected the other to supply a medication.',
    evidence: 'How did you settle who would order it, and how far could you trace it afterward?',
  },
  'exam-real-world-evidence': {
    memory: 'Were the first stores to volunteer for a pilot already ahead on the measure you wanted to improve?',
    evidence: 'What starting numbers did you compare, and how did that shape the result you reported?',
  },
  'industry-claims-history': {
    memory: 'Did a batch of returns to stock ever make you question a fill report?',
    evidence: 'How did you trace reversals and rebills, and which total held up after you reconciled them?',
  },
  'exam-fhir': {
    memory: 'When has a prescriber’s office said “we sent it” while the pharmacy queue was empty?',
    evidence: 'Which two records did you compare, and how did you confirm the next order landed in the right queue?',
  },
  'systems-authorization': {
    memory: 'Have you seen an authorization stall because the office and the plan each thought they were waiting on the other?',
    evidence: 'Where did you find the last confirmed step, and how did you keep the request moving across shifts?',
  },
  'systems-cutover': {
    memory: 'Think of a system change when a store passed training but still struggled with a routine task.',
    evidence: 'What did you ask the team to demonstrate before opening, and what did you check after the first shift?',
  },
  'ai-review': {
    memory: 'Has a technician ever spotted a problem in a queue the system marked clear?',
    evidence: 'Where else did you look for the same miss, and how did you check whether the safeguard worked?',
  },
  'applied-holdout': {
    memory: 'Have you tested a new checklist with a pharmacy that had no hand in writing it?',
    evidence: 'Which unfamiliar situation did you give the team, and how did they handle it without your help?',
  },
  'applied-policy-sources': {
    memory: 'When did you find two stores following different versions of the same procedure?',
    evidence: 'How did you establish which version applied and check what weekend staff were using afterward?',
  },
  economics: {
    memory: 'Has a change that saved pharmacist time quietly added work for technicians?',
    evidence: 'How did you count the minutes on both sides, and did the savings last through a busy week?',
  },
  delivery: {
    memory: 'Think of an immunization clinic where one team thought another had already arranged the supplies.',
    evidence: 'What did you personally untangle, and how did the next clinic team confirm everything was ready?',
  },
  decision: {
    memory: 'When did you have to make the case for extra payroll hours to a skeptical leader?',
    evidence: 'What did you promise to measure, and what did you report back when the trial ended?',
  },
  'ops-capacity': {
    memory: 'When two stores wanted the same relief pharmacist, how did you decide where the shift mattered most?',
    evidence: 'How did you explain your call to the other manager, and what did you check at both stores before closing?',
  },
};
