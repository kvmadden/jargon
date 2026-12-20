import { routeForName } from '../range/links';
import type { Command } from '../../lib/command-palette';

// One existing case owns each example. Keep this small lookup separate from
// the charts so word search never imports the exercise catalog or answer keys.
export const examples = [
  {
    id: 'methods-dpmo', kind: 'orders', title: 'p, np, c and u charts',
    action: 'add errors to a single order',
    bridge: 'one order can fail several checks, just like a benefit letter. here the denominator is orders. DPMO uses individual opportunities instead.',
    terms: ['p chart', 'np chart', 'p charts', 'np charts', 'c charts', 'u charts', 'c chart', 'u chart', 'attribute charts', 'defects per unit', 'defective units', 'DPMO'],
  },
  {
    id: 'exam-six-sigma', kind: 'limits', title: 'upper and lower control limits',
    action: 'change the audit size and watch the limits move',
    bridge: 'hold the failure rate at 17%. would you react the same way after checking 100 shipments as after checking 500?',
    terms: ['UCL', 'LCL', 'upper control limit', 'lower control limit', 'control charts', 'p chart limits', 'SPC', 'statistical process control'],
  },
  {
    id: 'improvement', kind: 'signals', title: 'common and special causes',
    action: 'drag the last wait past a control limit',
    bridge: 'after a handoff change, a wait can be unusual and still miss the goal. see which line moves when leadership changes the target.',
    terms: ['common cause', 'special cause', 'common cause variation', 'special cause variation', 'service goal', 'process variation', 'control limits vs targets'],
  },
  {
    id: 'mc-variation', kind: 'runs', title: 'run charts',
    action: 'turn a trend into a shift',
    bridge: 'use the same fixed-median rule with wait times. does a team need six straight decreases to show a shift?',
    terms: ['run chart', 'shift', 'trend', 'run chart rules', 'median line'],
  },
  {
    id: 'depth-anova', kind: 'waits', title: 'mean, median and standard deviation',
    action: 'stretch one patient’s wait',
    bridge: 'before comparing three workflows, look inside one group. what happens to its mean and spread when a single person waits longer?',
    terms: ['mean', 'median', 'standard deviation', 'sample SD', 'SD', 'outlier', 'spread'],
  },
  {
    id: 'variant-null', kind: '95% CI', title: 'confidence intervals',
    action: 'change the sample size and test break-even',
    bridge: 'minutes saved are a difference, so zero means no change. compare that line with the minimum saving that would justify a new queue.',
    terms: ['CI', '95% CI', 'confidence interval', 'standard error', 'practical significance', 'statistical significance'],
  },
  {
    id: 'methods-testing', kind: 'tests', title: 'choosing a statistical test',
    action: 'switch from different patients to matched pairs',
    bridge: 'before interpreting the pilot’s p-value, choose a test. would you still use the same one if every patient answered twice?',
    terms: ['paired t test', 't test', 'Welch', 'McNemar', 'McNemar’s test', 'McNemar test', 'chi square', 'chi square test', 'Welch’s t test', 'paired data', 'statistical tests', 'independent samples'],
  },
  {
    id: 'variant-case-control', kind: 'studies', title: 'study designs',
    action: 'build four studies from one archive',
    bridge: 'duplicate claims and readmissions are both outcomes. what can you estimate if you start with everyone at risk instead of selecting cases first?',
    terms: ['study design', 'cohort', 'retrospective cohort', 'case control', 'case control study', 'cross sectional', 'cross sectional study', 'interrupted time series'],
  },
  {
    id: 'exam-biostats', kind: 'alerts', title: 'sensitivity and predictive value',
    action: 'change prevalence and see which alerts hold up',
    bridge: 'hold detection accuracy steady and move the underlying error rate. what fraction of flagged orders still deserve attention?',
    terms: ['sensitivity', 'specificity', 'PPV', 'positive predictive value', 'prevalence', 'false positives'],
  },
  {
    id: 'methods-nnt', kind: 'risk', title: 'absolute and relative risk',
    action: 'halve the risk in two different ways',
    bridge: 'keep the same 30-day window. can two programs both halve the risk yet prevent different numbers of returns?',
    terms: ['NNT', 'NNH', 'number needed to treat', 'number needed to harm', 'ARR', 'RRR', 'absolute risk reduction', 'relative risk reduction'],
  },
  {
    id: 'mc-measures', kind: 'speed', title: 'process, outcome and balancing measures',
    action: 'test the trade-offs of a faster pickup',
    bridge: 'a faster pickup can look like a win until you ask what happened to patients’ questions. track speed and the possible trade-off together.',
    terms: ['balancing measure', 'outcome measure', 'process measure', 'balancing measures'],
  },
  {
    id: 'mc-equity', kind: 'mix', title: 'weighted averages and Simpson’s paradox',
    action: 'change the patient mix across two sites',
    bridge: 'hold each site’s new rate fixed and shift its share of the work. can a better district average hide a decline at both sites?',
    terms: ['weighted average', 'Simpson’s paradox', 'case mix', 'stratification', 'standardization'],
  },
  {
    id: 'methods-dmaic', kind: 'voice', title: 'voice of the customer',
    action: 'follow the message through the queue',
    bridge: 'a patient wants to know when the team received a message. which part of the wait should count?',
    terms: ['voice of the customer', 'VOC', 'patient experience', 'critical to quality', 'CTQ', 'DMAIC', 'patient satisfaction'],
  },
  {
    id: 'governance', kind: 'timeliness', title: 'timeliness and audit evidence',
    action: 'look for records missing from the dashboard',
    bridge: 'a dashboard cleared the target. before closing the finding, check which records made it into the calculation.',
    terms: ['timeliness', 'audit evidence', 'audit cutoff', 'quality governance', 'corrective action'],
  },
  {
    id: 'methods-fmea', kind: 'mailing', title: 'failure modes and effects analysis',
    action: 'test what happens after a printer jam',
    bridge: 'a team is about to launch a new mailing line. try the failure before a real letter goes out.',
    terms: ['FMEA', 'failure mode and effects analysis', 'mistake proofing', 'root cause analysis', 'RCA', 'prospective risk'],
  },
  {
    id: 'mc-safety', kind: 'tracer', title: 'survey readiness and record tracing',
    action: 'trace a visit across two shifts',
    bridge: 'the survey file looks perfect. could a missing entry ever show up in the list you sampled?',
    terms: ['tracer', 'tracer methodology', 'survey readiness', 'accreditation', 'mock survey', 'regulatory compliance'],
  },
  {
    id: 'mc-value', kind: 'charter', title: 'project charters and resource allocation',
    action: 'divide ten coaching hours between two clinics',
    bridge: 'how much reach can a team buy without losing a population it promised to include?',
    terms: ['project charter', 'project sponsor', 'sponsor', 'resource allocation', 'quality leadership', 'pilot selection'],
  },
  {
    id: 'mc-access', kind: 'reach', title: 'reach after discharge',
    action: 'follow twenty people from discharge to a visit',
    bridge: 'the appointment book can look full while an entire group goes unseen. track where the patients drop out.',
    terms: ['care transitions', 'population health', 'population reach', 'discharge planning', 'follow up', 'referrals'],
  },
  {
    id: 'depth-culture', kind: 'fairness', title: 'just culture and outcome bias',
    action: 'change the outcome, then change the evidence',
    bridge: 'two people make the same mistake. what should the review team learn before deciding how to respond?',
    terms: ['just culture', 'outcome bias', 'human error', 'at risk behavior', 'reckless behavior', 'safety culture'],
  },
  {
    id: 'depth-forest', kind: 'forest', title: 'reading a forest plot',
    action: 'switch three trials from ratios to differences',
    bridge: 'three teams claim the same relative improvement. compare how much delay each one could actually prevent.',
    terms: ['forest plot', 'risk ratio', 'relative risk', 'risk difference', 'line of no effect', 'null value'],
  },
  {
    id: 'methods-measurement', kind: 'agreement', title: 'agreement beyond chance',
    action: 'hold agreement at 90% and watch kappa change',
    bridge: 'auditors can agree almost every time even if they never flag the same record. see how common flags affect the result.',
    terms: ['Cohen’s kappa', 'kappa', 'interrater agreement', 'interrater reliability', 'expected agreement', 'percent agreement', 'κ'],
  },
] as const;
export type Example = typeof examples[number];

const normalize = (s: string) => s.trim().toLowerCase().replace(/[’']/g, '').replace(/[-‐‑–\s]+/g, ' ');
const byTerm = new Map<string, Example>();
for (const item of examples) {
  for (const term of [item.title, ...item.terms]) byTerm.set(normalize(term), item);
}
export const exampleForTerm = (term: string) => byTerm.get(normalize(term));
export const exampleForCase = (id: string) => examples.find(item => item.id === id);
export const exampleUrl = (item: Example) => '/practice/' + item.id + '?example=1';

export function matchesExample(item: Example, query: string) {
  const q = normalize(query);
  const exact = byTerm.get(q);
  if (exact) return item === exact;
  return q.length >= 3 && [item.title, ...item.terms].some(term => normalize(term).includes(q));
}

// Called only for nonempty searches. Do not fill the default menu with cases.
export function exampleCommands(query: string): Command[] {
  const q = normalize(query);
  if (['cphq', 'cphq practice', 'sample questions', 'past questions', 'cphq sample questions', 'retired questions', 'cphq past questions'].includes(q)) return [{
    id: '/practice?q=CPHQ', kind: 'route', name: 'CPHQ practice',
    subtitle: 'mixed questions, visual examples and NAHQ links', keywords: [q], target: '/practice?q=CPHQ',
  }];
  if (['aigp', 'aigp practice', 'aigp study'].includes(q)) return [{
    id: '/practice?q=AIGP', kind: 'route', name: 'AIGP practice',
    subtitle: 'teach first, then recall, with identifier decoding', keywords: [q], target: '/practice?q=AIGP',
  }];
  const more = routeForName(q);
  if (more && !exampleForTerm(q)) {
    const url = '/practice/' + more.id + '?example=1';
    return [{ id: url, kind: 'route', name: more.title, subtitle: 'interactive example and eight practice questions',
      keywords: [query.trim()], target: url }];
  }
  return examples.filter(item => matchesExample(item, q)).map(item => ({
    id: exampleUrl(item), kind: 'route', name: item.title, subtitle: 'try it · ' + item.action,
    keywords: [query.trim()], target: exampleUrl(item),
  }));
}
