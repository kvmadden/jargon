export type CphqTask = {
  id: string;
  text: string;
  existing: string[];
  added: string[];
};

export type CphqDomainCoverage = {
  name: string;
  items: number;
  tasks: CphqTask[];
};

// Audit of existing Jargon CPHQ prep against the NAHQ 2026 detailed content outline.
// Existing diagnostics and seven-week cases are kept. Added lessons fill outline tasks
// those materials did not teach as a complete objective.
export const cphqCoverageClaim = 'outline-tasks-taught' as const;

export const cphqCoverage: CphqDomainCoverage[] = [
  {
    name: 'Quality Leadership and Integration',
    items: 19,
    tasks: [
      { id: '1.A', text: 'Strategic planning: advise leadership, action plans, priorities, governance infrastructure, align with strategy', existing: ['governance case', 'week 7 value'], added: ['cphq-leadership'] },
      { id: '1.B', text: 'Stakeholder engagement: resources, culture, engagement, governing-body consult, teamwork', existing: ['governance case'], added: ['cphq-leadership'] },
    ],
  },
  {
    name: 'Performance and Process Improvement',
    items: 27,
    tasks: [
      { id: '2.A-F', text: 'QI training, communication, opportunities, teams, evidence-based practice, lead change', existing: ['methods cases', 'week 4-6'], added: ['cphq-methods', 'cphq-change'] },
      { id: '2.G-H', text: 'Lean, PDSA, Six Sigma; fishbone, FMEA, process map', existing: ['PDSA and FMEA cases', 'exam-six-sigma', 'depth-risk'], added: ['cphq-methods', 'cphq-five-min'] },
      { id: '2.I-K', text: 'Timelines, team effectiveness, evaluate project success', existing: ['week 5-6'], added: ['cphq-methods'] },
    ],
  },
  {
    name: 'Population Health and Care Transitions',
    items: 11,
    tasks: [
      { id: '3.A-B', text: 'Population health data and management strategies', existing: ['week 4 equity'], added: ['cphq-population'] },
      { id: '3.C', text: 'Prevention, wellness and disease management', existing: [], added: ['cphq-population'] },
      { id: '3.D-H', text: 'Disparities, equity, SDOH, care transitions, collaboration', existing: ['week 4 equity', 'week 2 access'], added: ['cphq-population', 'cphq-transitions'] },
    ],
  },
  {
    name: 'Health Data Analytics',
    items: 26,
    tasks: [
      { id: '4.A', text: 'Data systems, measure development, sampling, validation, benchmarks, dashboards', existing: ['week 1 measures', 'exam-biostats'], added: ['cphq-analytics'] },
      { id: '4.B', text: 'Visualization, SPC, descriptive and inferential statistics, interpretation', existing: ['week 5 variation', 'exam-biostats', 'statistics bank'], added: ['cphq-analytics', 'cphq-spc'] },
    ],
  },
  {
    name: 'Patient Safety',
    items: 18,
    tasks: [
      { id: '5.A-D', text: 'Safety technology, evaluation, culture, integrate safety concepts', existing: ['week 6 safety', 'just culture examples'], added: ['cphq-safety'] },
      { id: '5.E', text: 'Human factors, high reliability, high-performance teams, systems thinking', existing: [], added: ['cphq-safety'] },
      { id: '5.F', text: 'Incident reporting, sentinel review, RCA, proactive risk assessment', existing: ['week 6 RCA² and FMEA'], added: ['cphq-safety'] },
    ],
  },
  {
    name: 'Quality Review and Accountability',
    items: 16,
    tasks: [
      { id: '6.A-B', text: 'Standards; compliance with guidelines, payment, documentation, practitioner evaluation, experience, reportable events', existing: ['week 2-3 access and PDC'], added: ['cphq-review', 'cphq-payment'] },
      { id: '6.C-D', text: 'QI confidentiality; quality initiatives that affect reimbursement', existing: ['week 7 value'], added: ['cphq-review', 'cphq-payment'] },
    ],
  },
  {
    name: 'Regulatory and Accreditation',
    items: 8,
    tasks: [
      { id: '7.A-D', text: 'Accreditation options, regulatory awareness, compliance monitoring, survey readiness', existing: ['domain6 diagnostic items', 'survey decision on outline'], added: ['cphq-regulatory', 'cphq-survey'] },
    ],
  },
];

export function cphqTaskCount() {
  return cphqCoverage.reduce((sum, domain) => sum + domain.tasks.length, 0);
}

export function cphqAddedLessonIds() {
  return [...new Set(cphqCoverage.flatMap(domain => domain.tasks.flatMap(task => task.added)))];
}
