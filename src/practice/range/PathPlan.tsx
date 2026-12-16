import { useState } from 'react';
import type { PathId } from '../../lib/database.types';
import { GUIDED_PROGRAMS } from '../../lib/guided-programs';
import { readWordProgress, type Word } from './WordPractice';

// Each goal gives the learner a job to do with the words. Keep the actual
// terms out of the plan so a glance at the preview can't solve a blank.
export const pathGoals: Record<PathId, string> = {
  'git-cli': 'A teammate can’t see a fix. Explain where the change lives and how it gets to them.',
  'dev-concepts': 'Trace a new feature from the screen a user sees to the code and data behind it.',
  enterprise: 'A customer issue lands in three apps. Decide where the team should look for the official record.',
  'claude-code': 'Explain what a coding assistant can do on its own and what you need to check before it acts.',
  'ai-engineering': 'An AI answer changes overnight. Identify which part of the system you would investigate first.',
  agile: 'A priority changes halfway through the week. Explain what the team should revisit and who needs to know.',
  systems: 'A busy app starts to slow down. Trace a single request and name where the work might pile up.',
  programming: 'Walk through a small piece of code. Explain what goes in, what changes and what comes out.',
  'dev-tooling': 'A build works on one laptop and fails on another. Explain which tool or file could account for the difference.',
  'dev-workflow': 'Walk a new teammate through getting a change from their laptop into the shared project.',
  'web-api': 'A form says “saved,” but the change vanishes. Identify what the browser sent and what came back.',
  databases: 'Two teams get different record counts. Explain how storing or retrieving the data could change the result.',
  computing: 'Explain why a laptop can feel slow even when it has plenty of free disk space.',
  networking: 'A site takes a long time to open. Trace the trip from the typed address to the first response.',
  security: 'A colleague signs in but can’t open a report. Explain which access decision needs checking.',
  architecture: 'A checkout screen depends on three services. Explain what each owns and what happens if one changes.',
  'systems-engineering': 'A tool passed every technical check but failed on the floor. Explain what the team should verify next.',
  'cloud-devops': 'A release works in testing but struggles under real traffic. Pick the first signal you would inspect.',
  'qa-reliability': 'An old bug returns on a busy day. Explain how to reproduce it and what would catch it next time.',
  'math-logic': 'Turn a scheduling problem into a model. Explain the choices, limits and outcome you want.',
  'tech-stack': 'A team wants to replace a tool. Explain what job it does and which other pieces depend on it.',
  'enterprise-platforms': 'A rollout stalls for one team. Identify which account, resource or environment could be responsible.',
  'data-analytics': 'A dashboard total differs from the spreadsheet. Trace what happened between the source and the chart.',
  'ai-foundations': 'A prediction works on old cases and fails on new ones. Explain what evidence would help you find out why.',
  'ai-tools': 'A teammate needs help with a document. Choose what the assistant must be able to read, produce or do.',
  'ai-prompting': 'A draft misses the point. Decide which instruction you would change and how you would check the next answer.',
  'ai-products': 'An assistant needs current information and permission to act. Explain how it gets each one.',
  'ai-evaluation': 'Two assistants earn the same score. Explain which mistakes you need to see before choosing one.',
  'ai-policy': 'A team wants to publish an AI draft. Identify a risk, who owns it and what evidence would resolve it.',
  'ai-agentic-era': 'Decide what to delegate to an assistant and where a human should step back in.',
  'cert-copilot-studio': 'Explain how a request moves through a Copilot agent, from the first message to a useful result.',
  'cert-pl300': 'Explain how a Power BI figure gets from the source to the right person’s screen.',
  'ai-agent-evals': 'An agent gives a bad answer. Locate the first wrong step and choose a check that would catch it.',
  'payer-pbm': 'Explain how a prescription decision affects the member, the pharmacy and the plan.',
  'pharma-channel': 'Follow a product from manufacturer to patient. Separate the movement of medicine, money and information.',
  'pmp-exam': 'A project slips behind schedule. Explain what changed, who can act and which evidence supports the next move.',
};

// With a guided course, keep a focused session inside its module when
// possible. These rows also recover the path for the built-in offline set.
const moduleByWord = new Map<string, { path: PathId; module: string }>();
for (const course of Object.values(GUIDED_PROGRAMS)) {
  for (const module of course.modules) {
    for (const id of module.termIds) moduleByWord.set(id, { path: course.pathId, module: module.id });
  }
}

const moduleGoals: Record<string, string> = {
  'power-on': 'Explain to a colleague how a system can learn from examples or follow rules written in advance.',
  grayskull: 'An assistant sounds sure of itself. Decide what it actually had access to when it answered.',
  'the-sword': 'Turn a vague request into a clear assignment with a way to check the result.',
  'battle-cat': 'Explain what changes when an assistant can act on a record as well as read it.',
  'the-veil': 'Choose one task to redesign and say how you would know the new workflow helped.',
  'agents-of-eternia': 'An assistant repeats a failed action. Explain what information should reach its next decision.',
  'build-your-minion': 'Before a run begins, decide what the assistant can do alone and when it must pause.',
  'the-iron-throne': 'Explain how two assistants and one reviewer can share work without losing accountability.',
  'build-the-agent': 'Describe which setup choices a maker should settle before saving a new agent.',
  'knowledge-and-skills': 'A reply uses the wrong source. Decide which part of the agent’s setup needs a closer look.',
  'agent-workflows': 'Map the steps from a user request to a handoff when automation can’t finish the task.',
  'tools-and-publish': 'The agent works for its maker. Explain what else must happen for a teammate to use it.',
  'prepare-the-data': 'Two sites send differently shaped files. Explain how to prepare them for one report.',
  'model-the-data': 'Explain why selecting a month changes one dashboard number but leaves another untouched.',
  'visualize-and-analyze': 'A manager wants to investigate a surprising total. Choose what the report should let them do.',
  'manage-and-secure': 'A report opens but looks wrong for one district. Separate access issues from data freshness.',
  'why-agents-need-evals': 'Choose the parts of an agent that need separate checks before release.',
  tracing: 'An agent took too long. Explain which records would show where it spent the time.',
  'evaluating-each-piece': 'Choose which parts of a reply a program can check and which need judgment.',
  'improve-and-monitor': 'An update looks better in a demo. Decide what evidence would justify rolling it out.',
  'stars-and-quality': 'A plan’s quality score moved. Identify the records and comparisons you would verify first.',
  'money-flows': 'A plan’s invoice differs from a pharmacy payment. Explain which amounts could account for the gap.',
  'benefit-design': 'A member’s drug is difficult to fill. Explain what to look for in their benefit rules.',
  'policy-and-plumbing': 'At the counter, distinguish a coverage rule from the information sent with a claim.',
  'price-and-gross-to-net': 'Explain why a medicine’s published price and the manufacturer’s receipts can differ.',
  'the-channel-and-its-data': 'A shipment was recorded twice. Identify which records could distinguish stock from a later sale.',
  'access-support-and-the-rules': 'A new patient support offer is proposed. Identify what needs review before anyone uses it.',
  'launch-accounts-and-vaccines': 'A product is available but uptake is low. Decide what the pharmacy and manufacturer should investigate.',
  'leading-people': 'The team disagrees over a decision. Explain who should decide and who needs a voice.',
  'scope-schedule-and-reserves': 'One task is late. Explain how to tell whether the whole project will finish late.',
  'earned-value': 'A project has spent half its budget. Identify the other numbers needed to judge its performance.',
  'agile-and-hybrid-delivery': 'The sponsor wants a change midway through delivery. Explain how the team should revisit priorities.',
  'change-risk-and-issues': 'A possible delay becomes real. Explain how the team’s response should change.',
};

type Candidate = { word: Word; count: number; retry: boolean };

function goalFor(rows: Candidate[]) {
  const first = rows[0].word;
  const module = moduleByWord.get(first.id)?.module;
  if (module && moduleGoals[module] && rows.every(r => moduleByWord.get(r.word.id)?.module === module)) {
    return moduleGoals[module];
  }
  const pathOf = (w: Word) => w.path ?? moduleByWord.get(w.id)?.path;
  const path = pathOf(first);
  if (path && pathGoals[path] && rows.every(r => pathOf(r.word) === path)) return pathGoals[path];
  return 'Explain a work decision to a new teammate. Name the clue that would change your mind.';
}

export function planSession(words: readonly Word[], user: string, size = 5) {
  if (!user) return null;
  const target = Number.isInteger(size) && size >= 3 && size <= 10 ? size : 5;
  const ids = new Set<string>();
  const available: Candidate[] = [];
  for (const word of words) {
    if (!word.id || ids.has(word.id) || !word.term?.trim() ||
      !(word.one_line_definition?.trim() || word.long_definition?.trim())) continue;
    ids.add(word.id);
    available.push({ word, ...readWordProgress(user, word.id) });
  }
  if (!available.length) return null;
  const selected: Candidate[] = [];
  const labels = new Set<string>();
  const label = (row: Candidate) => row.word.term.trim().toLowerCase().replace(/\s+/g, ' ');
  const related = (row: Candidate) => {
    const anchor = selected[0]?.word;
    if (!anchor) return 0;
    const module = moduleByWord.get(anchor.id)?.module;
    if (module && moduleByWord.get(row.word.id)?.module === module) return 2;
    return anchor.related_terms?.includes(row.word.id) || row.word.related_terms?.includes(anchor.id) ? 1 : 0;
  };
  function take(group: Candidate[], limit = target) {
    while (selected.length < limit) {
      const next = group.filter(r => !labels.has(label(r)))
        .sort((a,b) => a.count - b.count || related(b) - related(a))[0];
      if (!next) break;
      selected.push(next);
      labels.add(label(next));
    }
  }
  // A large retry list still leaves room to discover new material. Once
  // everything has been tried, balance repetitions by exposure, not age.
  const flagged = available.filter(r => r.retry);
  take(flagged, Math.ceil(target * .6));
  take(available.filter(r => !r.count));
  take(flagged);
  take(available.filter(r => !r.retry && r.count > 0));
  const retry = selected.filter(r => r.retry).length;
  const fresh = selected.filter(r => !r.count).length;
  return {
    ids: selected.map(r => r.word.id),
    goal: goalFor(selected),
    retry, fresh, review: selected.length - retry - fresh,
  };
}

export function PathPlan({ words, user, onStart, initialSize = 5 }: {
  words: readonly Word[]; user: string; initialSize?: number; onStart: (ids: string[]) => void;
}) {
  const [size, setSize] = useState(initialSize === 3 || initialSize === 10 ? initialSize : 5);
  const plan = planSession(words, user, size);
  if (!plan) return null;
  const { ids, retry, fresh, review } = plan;
  const sizes = [...new Set([3, 5, 10].map(n => Math.min(n, words.length)))];
  const counts = [retry && retry + ' to revisit', fresh && fresh + ' new', review && review + ' for review']
    .filter(Boolean).join(' · ');
  return <section aria-label="suggested practice" className="space-y-2 py-2">
    {sizes.length > 1 && <div role="group" aria-label="concepts per set" className="flex flex-wrap items-center gap-2">
      <span className="mr-auto text-sm text-text-secondary">concepts per set</span>
      {sizes.map(n => <button type="button" key={n} aria-pressed={n === Math.min(size, words.length)}
        onClick={() => setSize(n)}
        className="min-h-[44px] min-w-[44px] rounded-lg border border-border-default text-sm font-semibold aria-pressed:border-accent-jargon-hi aria-pressed:bg-accent-jargon/[0.14] aria-pressed:text-accent-jargon-hi">{n}</button>)}
    </div>}
    <p className="font-medium leading-snug">{plan.goal}</p>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm text-text-secondary">{counts}</p>
      <button type="button" onClick={() => onStart(ids.slice())}
        className="min-h-[46px] rounded-lg border border-accent-jargon-hi bg-accent-jargon/[0.14] px-3 py-2 text-sm font-semibold text-accent-jargon-hi">
        try {ids.length} {ids.length === 1 ? 'concept' : 'concepts'} →
      </button>
    </div>
    <details key={ids.join('/')} className="text-sm text-text-secondary">
      <summary className="min-h-[44px] cursor-pointer py-3">how to check your understanding</summary>
      <p className="pb-2 leading-relaxed">{retry
        ? 'Pick a miss or a guess. Explain why the other answer seemed reasonable, then change one detail that would make it fit.'
        : fresh ? 'After each choice, say what it means in everyday language. Give a second example from a different workplace.'
          : 'Try the decision again from another role. What extra information would that person need before acting?'}</p>
    </details>
  </section>;
}
