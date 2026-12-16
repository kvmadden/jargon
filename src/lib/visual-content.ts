import { lessonDiagrams } from './lesson-diagrams';

// Visual cards: small diagrams that show how terms connect.
//
// A diagram is DATA, not a picture. Each spec lists nodes, how they connect and
// which layout to use, and the app draws it as SVG (src/lib/visual-layout.ts
// does the geometry, src/components/visual-diagram.tsx draws it).
//
// ADDING ONE: append a spec to VISUALS. That is the whole job.
//   - `kind` picks the layout: 'flow' (steps top to bottom), 'cycle' (steps
//     around a circle, the last leads back to the first) or 'hierarchy' (a tree,
//     parents above children).
//   - `termIds` lists every term the diagram teaches. A lesson on any of them
//     can show the card, and the term page shows the diagram too.
//   - For 'flow' and 'cycle', list `nodes` in order and leave `edges` out.
//     For 'hierarchy', give `edges` as parent to child.
//   - `interaction` is 'order' (put the steps in order, flow and cycle only) or
//     'tap-node' (tap the node that matches a definition). For 'tap-node',
//     every id in `termIds` must be the `termId` of a node that has a `clue`.
//   - Keep labels short (24 characters or fewer) so they fit a phone.
// `validateVisualSpec` checks all of this and the test suite runs it on every
// spec, so a mistake fails the gate instead of drawing a broken diagram.
//
// Authoring rule, same as scenarios: the diagram must be right in real
// practice. If a domain expert would redraw it, do not ship it.

export type VisualKind = 'flow' | 'cycle' | 'hierarchy';
export type VisualInteraction = 'order' | 'tap-node';

export interface VisualNode {
  id: string;
  /** Short label drawn in the node. */
  label: string;
  /** The term this node stands for, when it is one. */
  termId?: string;
  /** One plain sentence saying what this node is. Used by 'tap-node'. */
  clue?: string;
}

export interface VisualEdge {
  from: string;
  to: string;
}

export interface VisualSpec {
  id: string;
  kind: VisualKind;
  title: string;
  /** One or two plain sentences shown under the diagram. */
  caption: string;
  termIds: readonly string[];
  nodes: readonly VisualNode[];
  edges?: readonly VisualEdge[];
  interaction: VisualInteraction;
}

export const VISUAL_LABEL_MAX = 24;
export const VISUAL_CYCLE_MAX_NODES = 6;
export const VISUAL_FLOW_MAX_NODES = 7;

export const VISUALS: readonly VisualSpec[] = [
  // The everyday path of one change in a shared repository. The order is the
  // standard pull-request workflow: work on a branch, save commits, push the
  // branch, open a pull request for review, merge it.
  {
    id: 'git-change-to-main',
    kind: 'flow',
    title: 'how a change reaches main',
    caption:
      'one change, start to finish. a branch to work on, a commit to save it, a push to share it, a pull request to review it, a merge to land it.',
    termIds: [
      'git-branch',
      'git-commit',
      'git-push',
      'git-pr',
      'git-merge',
      'flow-branch',
      'flow-commit',
      'flow-pull-request',
      'flow-merge',
    ],
    nodes: [
      { id: 'branch', label: 'branch', termId: 'git-branch' },
      { id: 'commit', label: 'commit', termId: 'git-commit' },
      { id: 'push', label: 'push', termId: 'git-push' },
      { id: 'pr', label: 'pull request', termId: 'git-pr' },
      { id: 'merge', label: 'merge', termId: 'git-merge' },
    ],
    interaction: 'order',
  },

  // The agent loop as the term's own definition gives it: plan, act, observe,
  // decide, and around again until something ends the loop.
  {
    id: 'agent-loop',
    kind: 'cycle',
    title: 'the agent loop',
    caption:
      'the loop keeps turning until the goal is met, a stopping condition fires, or the agent asks a person for help.',
    termIds: ['era-agent-loop', 'era-agent'],
    nodes: [
      { id: 'plan', label: 'plan' },
      { id: 'act', label: 'act' },
      { id: 'observe', label: 'observe' },
      { id: 'decide', label: 'decide' },
    ],
    interaction: 'order',
  },

  // How the ideas behind today's language models nest. Expert systems are
  // rules-based systems. Deep learning is a kind of machine learning, the
  // transformer is a deep learning architecture, and large language models
  // are built on transformers.
  {
    id: 'ai-lineage',
    kind: 'hierarchy',
    title: 'where language models come from',
    caption: 'read down. each one narrows or builds on the one above it.',
    termIds: [
      'era-rules-based-system',
      'era-expert-system',
      'era-machine-learning',
      'era-deep-learning',
      'era-transformer',
      'era-large-language-model',
    ],
    nodes: [
      { id: 'ai', label: 'artificial intelligence' },
      {
        id: 'rules',
        label: 'rules-based system',
        termId: 'era-rules-based-system',
        clue: 'Software that follows explicit if-then instructions written in advance.',
      },
      {
        id: 'expert',
        label: 'expert system',
        termId: 'era-expert-system',
        clue: 'An early AI program that encoded specialist knowledge as a large collection of rules.',
      },
      {
        id: 'ml',
        label: 'machine learning',
        termId: 'era-machine-learning',
        clue: 'A way to build software by learning patterns from examples instead of writing every rule.',
      },
      {
        id: 'dl',
        label: 'deep learning',
        termId: 'era-deep-learning',
        clue: 'Machine learning built from many-layered neural networks.',
      },
      {
        id: 'transformer',
        label: 'transformer',
        termId: 'era-transformer',
        clue: 'The attention-based neural-network architecture behind modern language models.',
      },
      {
        id: 'llm',
        label: 'large language model',
        termId: 'era-large-language-model',
        clue: 'A large trained model that reads and generates language one token at a time.',
      },
    ],
    edges: [
      { from: 'ai', to: 'rules' },
      { from: 'ai', to: 'ml' },
      { from: 'rules', to: 'expert' },
      { from: 'ml', to: 'dl' },
      { from: 'dl', to: 'transformer' },
      { from: 'transformer', to: 'llm' },
    ],
    interaction: 'tap-node',
  },

  // ── agent evals ──────────────────────────────────────────────────────────

  // The experiment loop: run the agent over a fixed dataset of examples, let
  // evaluators score each output, compare with earlier runs to see whether a
  // change helped or caused a regression, then change the agent and rerun.
  // The eval set stays fixed, so it is where each run happens, not a step.
  // Source: https://arize.com/docs/phoenix/datasets-and-experiments/overview-datasets
  {
    id: 'eval-experiment-loop',
    kind: 'cycle',
    title: 'the eval loop',
    caption:
      'the eval set stays the same each time around, so any change in the scores comes from the change you made.',
    termIds: ['eva-eval-set', 'eva-experiment', 'eva-regression'],
    nodes: [
      { id: 'run', label: 'run on the eval set' },
      { id: 'score', label: 'score outputs' },
      { id: 'compare', label: 'compare with last run' },
      { id: 'change', label: 'change the agent' },
    ],
    interaction: 'order',
  },

  // Building a judge you can trust: define the labels, have people label a
  // small set, run the judge on that set, then check where it disagrees with
  // the people before relying on it.
  // Source: https://arize.com/llm-as-a-judge/
  {
    id: 'llm-judge-build',
    kind: 'flow',
    title: 'building a judge you can trust',
    caption:
      'people label a small set first. the judge earns trust only once its labels agree with theirs on examples it has not seen.',
    termIds: ['eva-label-design', 'eva-human-annotation', 'eva-llm-as-judge', 'eva-judge-validation'],
    nodes: [
      { id: 'labels', label: 'design the labels' },
      { id: 'annotate', label: 'people label examples' },
      { id: 'judge', label: 'run the LLM judge' },
      { id: 'validate', label: 'compare with people' },
    ],
    interaction: 'order',
  },

  // A trace is built from spans. The root span covers the whole operation and
  // child spans cover the steps inside it.
  // Source: https://opentelemetry.io/docs/concepts/signals/traces/
  {
    id: 'trace-and-spans',
    kind: 'hierarchy',
    title: 'what a trace is made of',
    caption: 'read down. one trace holds a root span for the whole run, and child spans for each step inside it.',
    termIds: ['eva-trace', 'eva-span'],
    nodes: [
      {
        id: 'trace',
        label: 'trace',
        termId: 'eva-trace',
        clue: 'The full record of one request as it moves through the agent.',
      },
      { id: 'root', label: 'root span', clue: 'The span that covers the whole run, start to finish.' },
      {
        id: 'llm',
        label: 'model call span',
        termId: 'eva-span',
        clue: 'One timed step inside a trace, such as a single model call.',
      },
      { id: 'tool', label: 'tool call span', clue: 'A child step where the agent runs a function or calls an outside service.' },
    ],
    edges: [
      { from: 'trace', to: 'root' },
      { from: 'root', to: 'llm' },
      { from: 'root', to: 'tool' },
    ],
    interaction: 'tap-node',
  },

  // Three places to evaluate an agent: did the router pick the right skill,
  // did the skill do its job well, and was the overall path efficient.
  // Convergence is the standard path metric.
  // Source: https://arize.com/docs/ax/concepts/evaluators/evaluating-agents
  {
    id: 'agent-eval-parts',
    kind: 'hierarchy',
    title: 'where to evaluate an agent',
    caption: 'check the choice, the work and the route. convergence scores the route by comparing it with the shortest one.',
    termIds: ['eva-router-eval', 'eva-skill-eval', 'eva-trajectory-eval', 'eva-convergence-score'],
    nodes: [
      { id: 'agent', label: 'agent evaluation' },
      {
        id: 'router',
        label: 'router evaluation',
        termId: 'eva-router-eval',
        clue: 'Checks whether the agent picked the right skill and passed it the right inputs.',
      },
      {
        id: 'skill',
        label: 'skill evaluation',
        termId: 'eva-skill-eval',
        clue: 'Checks whether a skill did good work once it was called.',
      },
      {
        id: 'path',
        label: 'trajectory evaluation',
        termId: 'eva-trajectory-eval',
        clue: 'Checks the whole series of steps the agent took, including loops and detours.',
      },
      {
        id: 'convergence',
        label: 'convergence score',
        termId: 'eva-convergence-score',
        clue: 'The shortest path length divided by the actual path length for similar requests.',
      },
    ],
    edges: [
      { from: 'agent', to: 'router' },
      { from: 'agent', to: 'skill' },
      { from: 'agent', to: 'path' },
      { from: 'path', to: 'convergence' },
    ],
    interaction: 'tap-node',
  },

  // ── payer and PBM ────────────────────────────────────────────────────────

  // A retail pharmacy claim. The card's BIN names the processor and the PCN
  // the benefit, so the claim reaches the right PBM. The PBM adjudicates it
  // against the plan's benefit in real time. This diagram follows a paid
  // response through collection of any member liability. The plan pays the PBM later, on its own billing
  // cycle, so that step is in the caption, not in the graded order.
  // Source: https://www.drugchannels.net/2025/09/cracking-code-of-binpcngroup-data-for.html (BIN, PCN)
  // Source: https://www.law.cornell.edu/cfr/text/45/162.1102 (NCPDP Telecommunication Standard for retail pharmacy claims)
  // Source: https://masshpc.gov/publications/datapoints-series/issue-12-cracking-open-black-box-pharmacy-benefit-managers (the PBM charges the payer and reimburses the pharmacy)
  {
    id: 'pharmacy-claim-flow',
    kind: 'flow',
    title: 'how a paid pharmacy claim moves',
    caption:
      'the round trip to the PBM takes seconds at the counter. the plan pays the PBM for the claim later, on its own billing cycle.',
    termIds: ['pbm-ncpdp-telecom', 'pbm-bin-pcn'],
    nodes: [
      { id: 'send', label: 'pharmacy sends claim' },
      { id: 'route', label: 'routed by BIN and PCN' },
      { id: 'adjudicate', label: 'PBM checks plan rules' },
      { id: 'reply', label: 'paid reply, cost share' },
      { id: 'copay', label: 'collect any amount due' },
    ],
    interaction: 'order',
  },

  // Four things a formulary decides about a drug. A covered drug sits on a
  // tier. Prior authorization and step therapy are rules a plan can attach to
  // a single covered drug. An excluded drug is off the list.
  // Source: https://www.cms.gov/medicare/prescription-drug-coverage/prescriptiondrugcovcontra/downloads/part-d-benefits-manual-chapter-6.pdf
  {
    id: 'formulary-rules',
    kind: 'hierarchy',
    title: 'how a formulary treats a drug',
    caption: 'the plan drug list sets a tier for each covered drug, can add rules to one drug, and can leave a drug off.',
    termIds: ['pbm-formulary-tier', 'pbm-prior-authorization', 'pbm-step-therapy', 'pbm-formulary-exclusion'],
    nodes: [
      { id: 'formulary', label: 'formulary' },
      {
        id: 'tier',
        label: 'formulary tier',
        termId: 'pbm-formulary-tier',
        clue: 'A level on the drug list that sets what the member pays.',
      },
      {
        id: 'pa',
        label: 'prior authorization',
        termId: 'pbm-prior-authorization',
        clue: 'Plan approval needed before one drug is covered.',
      },
      {
        id: 'step',
        label: 'step therapy',
        termId: 'pbm-step-therapy',
        clue: 'The member tries a preferred drug before this one is covered.',
      },
      {
        id: 'exclusion',
        label: 'formulary exclusion',
        termId: 'pbm-formulary-exclusion',
        clue: 'The drug is left off the list and not covered.',
      },
    ],
    edges: [
      { from: 'formulary', to: 'tier' },
      { from: 'formulary', to: 'pa' },
      { from: 'formulary', to: 'step' },
      { from: 'formulary', to: 'exclusion' },
    ],
    interaction: 'tap-node',
  },

  // The Part D standard benefit after the Inflation Reduction Act. For 2026:
  // a $615 deductible, then 25% coinsurance in initial coverage until $2,100
  // out of pocket, then no cost sharing in catastrophic. No coverage gap.
  // The dollar amounts change every year, so the caption leaves them out.
  // Source: https://www.cms.gov/newsroom/fact-sheets/final-cy-2026-part-d-redesign-program-instructions
  {
    id: 'part-d-phases',
    kind: 'flow',
    title: 'the Part D year after the IRA',
    caption:
      'since 2025 the standard Part D benefit has three phases. some drugs bypass the deductible. after the annual limit, cost sharing for covered Part D drugs is zero for the rest of that year.',
    termIds: ['pbm-ira-part-d-redesign'],
    nodes: [
      { id: 'deductible', label: 'deductible' },
      { id: 'initial', label: 'initial coverage' },
      { id: 'catastrophic', label: 'catastrophic coverage' },
    ],
    interaction: 'order',
  },

  // Two ways a PBM gets paid for claims. Spread pricing keeps the difference
  // between what the plan pays and what the pharmacy gets. Pass-through
  // passes the pharmacy price on and charges an admin fee.
  // Source: https://masshpc.gov/publications/datapoints-series/issue-12-cracking-open-black-box-pharmacy-benefit-managers
  {
    id: 'pbm-pricing-models',
    kind: 'hierarchy',
    title: 'two ways a PBM prices claims',
    caption: 'the difference is who keeps the gap between what the plan pays and what the pharmacy gets.',
    termIds: ['pbm-spread-pricing', 'pbm-pass-through'],
    nodes: [
      { id: 'model', label: 'PBM pricing model' },
      {
        id: 'spread',
        label: 'spread pricing',
        termId: 'pbm-spread-pricing',
        clue: 'The PBM charges the plan more than it pays the pharmacy and keeps the difference.',
      },
      {
        id: 'pass',
        label: 'pass-through pricing',
        termId: 'pbm-pass-through',
        clue: 'The plan pays what the pharmacy was paid, and the PBM earns a separate fee.',
      },
    ],
    edges: [
      { from: 'model', to: 'spread' },
      { from: 'model', to: 'pass' },
    ],
    interaction: 'tap-node',
  },

  // ── pharma channel ───────────────────────────────────────────────────────

  // List price to net price, in the order money moves. The maker invoices the
  // wholesaler at WAC. When the wholesaler sells to a customer with a lower
  // contract price, it charges the difference back to the maker. Rebates go to
  // payers after the drug is dispensed. What is left is the net price.
  // Source: https://www.law.cornell.edu/uscode/text/42/1395w-3a (WAC, (c)(6)(B), chargebacks and rebates as concessions, (c)(3))
  // Source: https://www.sec.gov/Archives/edgar/data/0001723128/000119312518153798/d414240ds1.htm (chargeback is the invoice price less the contract price)
  {
    id: 'list-to-net-price',
    kind: 'flow',
    title: 'from list price to net price',
    caption:
      'the maker bills at WAC. a chargeback covers a lower contract price at the wholesaler. a rebate goes to the payer after the drug is dispensed. what is left is net.',
    termIds: ['phc-wac'],
    nodes: [
      { id: 'wac', label: 'WAC list price' },
      { id: 'chargeback', label: 'chargeback' },
      { id: 'rebate', label: 'rebate' },
      { id: 'net', label: 'net price' },
    ],
    interaction: 'order',
  },

  // What sits between gross sales and net revenue. Chargebacks, payer rebates
  // and patient copay assistance are all gross-to-net deductions.
  // Source: https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2024/life-sciences-gross-to-net-getting-it-right.pdf
  // Source: https://www.sec.gov/Archives/edgar/data/0001723128/000119312518153798/d414240ds1.htm
  {
    id: 'gross-to-net-deductions',
    kind: 'hierarchy',
    title: 'what gross-to-net takes out',
    caption: 'each one comes off list-price sales before the maker sees net revenue.',
    termIds: ['phc-gross-to-net', 'phc-chargeback', 'phc-copay-card'],
    nodes: [
      {
        id: 'gtn',
        label: 'gross-to-net',
        termId: 'phc-gross-to-net',
        clue: 'The gap between list-price sales and the revenue the maker keeps.',
      },
      {
        id: 'chargeback',
        label: 'chargeback',
        termId: 'phc-chargeback',
        clue: 'Paid back to a wholesaler that sold below WAC at a contract price.',
      },
      {
        id: 'rebate',
        label: 'manufacturer rebate',
        clue: 'Paid to a PBM or plan after the sale, often for formulary placement.',
      },
      {
        id: 'copay',
        label: 'copay card',
        termId: 'phc-copay-card',
        clue: 'Lowers what a commercially insured patient pays at the counter.',
      },
    ],
    edges: [
      { from: 'gtn', to: 'chargeback' },
      { from: 'gtn', to: 'rebate' },
      { from: 'gtn', to: 'copay' },
    ],
    interaction: 'tap-node',
  },

  // The Medicaid basic rebate for a brand drug is the greater of 23.1% of AMP
  // or AMP minus best price, per unit, before the inflation add-on.
  // Source: https://www.medicaid.gov/medicaid/prescription-drugs/medicaid-drug-rebate-program/unit-rebate-amount-calculation
  {
    id: 'medicaid-basic-rebate',
    kind: 'hierarchy',
    title: 'the two prices behind a Medicaid rebate',
    caption:
      'in this standard innovator example, take the larger of 23.1% of quarterly AMP or quarterly AMP minus best price, per unit. an inflation amount may apply.',
    termIds: ['phc-amp', 'phc-best-price'],
    nodes: [
      { id: 'rebate', label: 'Medicaid basic rebate' },
      {
        id: 'amp',
        label: 'AMP',
        termId: 'phc-amp',
        clue: 'The average price wholesalers and retail pharmacies pay the maker.',
      },
      {
        id: 'best',
        label: 'best price',
        termId: 'phc-best-price',
        clue: 'The lowest price the maker gives any US buyer, with listed exceptions.',
      },
    ],
    edges: [
      { from: 'rebate', to: 'amp' },
      { from: 'rebate', to: 'best' },
    ],
    interaction: 'tap-node',
  },

  // The retail path of a drug, with the wholesaler data that flows back to the
  // maker: the 867 reports each onward sale, the 852 reports stock and sales.
  // Source: https://www.tracelink.com/orchestration-integration-transactions/transform-your-supply-chain-seamless-edi-integration/edi-ansi-x12-867-product-transfer-resale
  // Source: https://www.spscommerce.com/edi-document/edi-852-product-activity/
  {
    id: 'drug-channel-flow',
    kind: 'flow',
    title: 'how a drug reaches the counter',
    caption:
      'the wholesaler reports back to the maker. the 867 lists who it sold to, and the 852 shows stock and sales by site.',
    termIds: ['phc-wholesalers'],
    nodes: [
      { id: 'maker', label: 'manufacturer' },
      { id: 'wholesaler', label: 'big three wholesaler' },
      { id: 'pharmacy', label: 'pharmacy' },
      { id: 'patient', label: 'patient' },
    ],
    interaction: 'order',
  },

  // ── Copilot Studio ───────────────────────────────────────────────────────

  // An agent follows its instructions, draws on the knowledge sources you
  // connect and uses tools to act. An agent flow can be attached as a tool.
  // Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio
  {
    id: 'copilot-agent-parts',
    kind: 'hierarchy',
    title: 'what a Copilot Studio agent is built from',
    caption: 'instructions say what to do, knowledge says what it knows, and tools let it act. a workflow can be one of its tools.',
    termIds: ['cps-agent-instructions', 'cps-knowledge-source', 'cps-tool', 'cps-agent-workflow'],
    nodes: [
      { id: 'agent', label: 'agent' },
      {
        id: 'instructions',
        label: 'instructions',
        termId: 'cps-agent-instructions',
        clue: "Written guidance on the agent's job, its limits and when to use its tools.",
      },
      {
        id: 'knowledge',
        label: 'knowledge source',
        termId: 'cps-knowledge-source',
        clue: 'A file, website or data connection the agent draws on to answer.',
      },
      {
        id: 'tool',
        label: 'tool',
        termId: 'cps-tool',
        clue: 'An action the agent can call, such as a connector or an MCP server.',
      },
      {
        id: 'workflow',
        label: 'agent workflow',
        termId: 'cps-agent-workflow',
        clue: 'A flow of steps the agent calls as one unit of work.',
      },
    ],
    edges: [
      { from: 'agent', to: 'instructions' },
      { from: 'agent', to: 'knowledge' },
      { from: 'agent', to: 'tool' },
      { from: 'tool', to: 'workflow' },
    ],
    interaction: 'tap-node',
  },

  // A workflow used as an agent tool starts at the agent trigger, which holds
  // its inputs, runs its steps, and ends by responding to the agent.
  // Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create
  // Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-input-output
  {
    id: 'copilot-workflow-run',
    kind: 'flow',
    title: 'one call to an agent workflow',
    caption: 'the trigger card takes the inputs the agent passes in. the response card hands the result back.',
    termIds: ['cps-workflow-trigger-response', 'cps-workflow-input'],
    nodes: [
      { id: 'trigger', label: 'trigger takes inputs' },
      { id: 'steps', label: 'workflow steps run' },
      { id: 'respond', label: 'respond to the agent' },
    ],
    interaction: 'order',
  },

  // Build the agent, test it, then publish it to the channels where people
  // will use it.
  // Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio
  // Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/publication-fundamentals-publish-channels
  {
    id: 'copilot-build-to-publish',
    kind: 'flow',
    title: 'from draft agent to live agent',
    caption: 'test before you publish. publishing makes the saved agent live on the channels you pick.',
    termIds: ['cps-publish'],
    nodes: [
      { id: 'build', label: 'build the agent' },
      { id: 'test', label: 'test it' },
      { id: 'publish', label: 'publish to channels' },
    ],
    interaction: 'order',
  },

  // ── PL-300 Power BI ──────────────────────────────────────────────────────

  // The Power BI Desktop path in the order the overview gives it: connect,
  // shape in Power Query, create relationships, add DAX calculations, build
  // the report, publish to the service and share.
  // Source: https://learn.microsoft.com/en-us/power-bi/fundamentals/power-bi-overview
  {
    id: 'power-bi-source-to-report',
    kind: 'flow',
    title: 'from source data to a shared report',
    caption: 'shape the data in Power Query, relate the tables, add DAX measures, then build and publish the report.',
    termIds: [
      'pl300-column-profiling',
      'pl300-merge-append',
      'pl300-unpivot',
      'pl300-reference-duplicate',
      'pl300-measure-vs-column',
      'pl300-calculate',
    ],
    nodes: [
      { id: 'source', label: 'data source' },
      { id: 'pq', label: 'Power Query' },
      { id: 'model', label: 'relationships' },
      { id: 'dax', label: 'DAX measures' },
      { id: 'report', label: 'report' },
      { id: 'publish', label: 'publish and share' },
    ],
    interaction: 'order',
  },

  // A star schema sorts tables into facts and dimensions. The date table is
  // the most common dimension, and one dimension related to a fact table more
  // than once plays several roles.
  // Source: https://learn.microsoft.com/en-us/power-bi/guidance/star-schema
  // Source: https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-date-tables
  {
    id: 'power-bi-star-schema',
    kind: 'hierarchy',
    title: 'the tables in a star schema',
    caption: 'facts hold the events to add up. dimensions hold the things to filter and group by.',
    termIds: ['pl300-star-schema', 'pl300-marked-date-table', 'pl300-role-playing-dimension'],
    nodes: [
      {
        id: 'star',
        label: 'star schema',
        termId: 'pl300-star-schema',
        clue: 'A model with fact tables in the middle and dimension tables around them.',
      },
      { id: 'fact', label: 'fact table', clue: 'Stores events such as sales orders, with numbers to summarize.' },
      { id: 'dim', label: 'dimension table', clue: 'Describes the things you filter and group by, such as products.' },
      {
        id: 'date',
        label: 'marked date table',
        termId: 'pl300-marked-date-table',
        clue: 'A date table flagged so time intelligence functions work.',
      },
      {
        id: 'role',
        label: 'role-playing dimension',
        termId: 'pl300-role-playing-dimension',
        clue: 'One dimension related to a fact more than once, such as order date and ship date.',
      },
    ],
    edges: [
      { from: 'star', to: 'fact' },
      { from: 'star', to: 'dim' },
      { from: 'dim', to: 'date' },
      { from: 'dim', to: 'role' },
    ],
    interaction: 'tap-node',
  },

  // How a table gets its data. Import stores a copy, DirectQuery asks the
  // source when visuals load, Dual can do either, and Direct Lake reads
  // OneLake delta tables.
  // Source: https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-storage-mode
  {
    id: 'power-bi-storage-modes',
    kind: 'hierarchy',
    title: 'where a table gets its data',
    caption: 'the storage mode decides whether Power BI keeps a copy of the data or asks the source each time.',
    termIds: ['pl300-storage-mode'],
    nodes: [
      {
        id: 'mode',
        label: 'storage mode',
        termId: 'pl300-storage-mode',
        clue: 'The table setting that decides how Power BI gets its data.',
      },
      { id: 'import', label: 'Import', clue: 'A copy of the data is stored in the model and updated on refresh.' },
      { id: 'dq', label: 'DirectQuery', clue: 'The source is queried each time a visual loads.' },
      { id: 'dual', label: 'Dual', clue: 'Acts as a stored copy or a live query, whichever the query needs.' },
      { id: 'lake', label: 'Direct Lake', clue: 'Reads delta tables in Microsoft OneLake.' },
    ],
    edges: [
      { from: 'mode', to: 'import' },
      { from: 'mode', to: 'dq' },
      { from: 'mode', to: 'dual' },
      { from: 'mode', to: 'lake' },
    ],
    interaction: 'tap-node',
  },
  // ── PMP exam ─────────────────────────────────────────────────────────────

  // Predictive planning in order: break the scope into a WBS, define and
  // sequence the activities, estimate durations, find the critical path, then
  // set the baseline the project is measured against.
  // Source: https://www.gao.gov/products/gao-20-195g (Chapter 18, WBS, critical path and total float)
  // Source: https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf (Domain II Tasks 2 and 8)
  {
    id: 'pmp-scope-to-schedule',
    kind: 'flow',
    title: 'from scope to a schedule baseline',
    caption: 'the WBS feeds the activity list. the longest chain of linked activities is the critical path, and everything else has float.',
    termIds: ['pmp-wbs', 'pmp-critical-path', 'pmp-total-float'],
    nodes: [
      { id: 'wbs', label: 'break scope into a WBS' },
      { id: 'activities', label: 'list the activities' },
      { id: 'sequence', label: 'link the dependencies' },
      { id: 'durations', label: 'estimate durations' },
      { id: 'critical', label: 'find the critical path' },
      { id: 'baseline', label: 'set the baseline' },
    ],
    interaction: 'order',
  },

  // Earned value is the top of both indexes. CPI = EV / AC and SPI = EV / PV,
  // all read at the same status date, and EAC = BAC / CPI when cost
  // performance is expected to continue.
  // Source: https://www.gao.gov/products/gao-20-195g (Table 23 and Chapter 19)
  {
    id: 'pmp-earned-value',
    kind: 'hierarchy',
    title: 'what earned value feeds',
    caption: 'earned value is the top of both indexes. divide it by actual cost for CPI and by planned value for SPI. CPI then drives the forecast.',
    termIds: ['pmp-earned-value', 'pmp-cpi', 'pmp-spi', 'pmp-eac'],
    nodes: [
      {
        id: 'ev',
        label: 'earned value (EV)',
        termId: 'pmp-earned-value',
        clue: 'The budgeted cost of the work actually finished.',
      },
      {
        id: 'cpi',
        label: 'CPI = EV / AC',
        termId: 'pmp-cpi',
        clue: 'Shows cost efficiency. Below 1 means the work cost more than planned.',
      },
      {
        id: 'spi',
        label: 'SPI = EV / PV',
        termId: 'pmp-spi',
        clue: 'Shows schedule progress. Below 1 means less work is done than planned.',
      },
      {
        id: 'eac',
        label: 'EAC = BAC / CPI',
        termId: 'pmp-eac',
        clue: 'The forecast total cost if cost performance carries on as it is.',
      },
    ],
    edges: [
      { from: 'ev', to: 'cpi' },
      { from: 'ev', to: 'spi' },
      { from: 'cpi', to: 'eac' },
    ],
    interaction: 'tap-node',
  },

  // Risk responses. Every identified risk goes in the register. Threats are
  // avoided, transferred, mitigated or accepted, opportunities are exploited,
  // shared, enhanced or accepted, and either kind is escalated when it is
  // outside the project authority. Each threat response has a mirror.
  // Source: https://uwaterloo.ca/ist-project-management-office/risk-responses
  // Source: https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf (Domain III Tasks 1 and 5)
  {
    id: 'pmp-risk-responses',
    kind: 'hierarchy',
    title: 'the risk response types',
    caption: 'threats: avoid, transfer, mitigate, accept. opportunities: exploit, share, enhance, accept. avoid mirrors exploit, transfer mirrors share, mitigate mirrors enhance.',
    termIds: ['pmp-risk-register', 'pmp-threat-responses', 'pmp-opportunity-responses'],
    nodes: [
      {
        id: 'register',
        label: 'risk register',
        termId: 'pmp-risk-register',
        clue: 'The list of identified risks with owners and planned responses.',
      },
      {
        id: 'threat',
        label: 'threat responses',
        termId: 'pmp-threat-responses',
        clue: 'Avoid, transfer, mitigate or accept a risk that would hurt the project.',
      },
      {
        id: 'opportunity',
        label: 'opportunity responses',
        termId: 'pmp-opportunity-responses',
        clue: 'Exploit, share, enhance or accept a risk that would help the project.',
      },
      {
        id: 'escalate',
        label: 'escalate',
        clue: 'Hand a risk outside the project authority to the level that owns it.',
      },
    ],
    edges: [
      { from: 'register', to: 'threat' },
      { from: 'register', to: 'opportunity' },
      { from: 'register', to: 'escalate' },
    ],
    interaction: 'tap-node',
  },

  // The three development approaches the exam outline names. About 40 percent
  // of exam items are predictive and the other 60 percent adaptive or hybrid.
  // Source: https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf (Exam content outline note and Domain II Task 1)
  // Source: https://scrumguides.org/scrum-guide.html (sprints and the product backlog)
  {
    id: 'pmp-delivery-approaches',
    kind: 'hierarchy',
    title: 'predictive, agile or hybrid',
    caption: 'predictive plans the scope up front and controls change. adaptive or agile plans a sprint at a time from the backlog. hybrid uses each where it fits.',
    termIds: ['pmp-hybrid-approach', 'pmp-product-backlog', 'pmp-sprint'],
    nodes: [
      { id: 'approach', label: 'development approach' },
      {
        id: 'predictive',
        label: 'predictive',
        clue: 'Scope, schedule and cost are planned up front and changes go through change control.',
      },
      {
        id: 'hybrid',
        label: 'hybrid',
        termId: 'pmp-hybrid-approach',
        clue: 'One project mixes a fixed plan for some work with sprints for other work.',
      },
      {
        id: 'agile',
        label: 'adaptive or agile',
        clue: 'Work is pulled from an ordered backlog and delivered in short cycles.',
      },
      {
        id: 'backlog',
        label: 'product backlog',
        termId: 'pmp-product-backlog',
        clue: 'The ordered list of everything the team might build next.',
      },
      {
        id: 'sprint',
        label: 'sprint',
        termId: 'pmp-sprint',
        clue: 'A fixed cycle of one month or less that ends in a usable increment.',
      },
    ],
    edges: [
      { from: 'approach', to: 'predictive' },
      { from: 'approach', to: 'hybrid' },
      { from: 'approach', to: 'agile' },
      { from: 'agile', to: 'backlog' },
      { from: 'agile', to: 'sprint' },
    ],
    interaction: 'tap-node',
  },
  ...lessonDiagrams,
];

/** The edges of a spec. Flow and cycle derive them from node order. */
export function visualEdges(spec: VisualSpec): VisualEdge[] {
  if (spec.edges && spec.edges.length > 0) return [...spec.edges];
  const edges: VisualEdge[] = [];
  for (let i = 0; i < spec.nodes.length - 1; i++) {
    edges.push({ from: spec.nodes[i]!.id, to: spec.nodes[i + 1]!.id });
  }
  if (spec.kind === 'cycle' && spec.nodes.length > 1) {
    edges.push({ from: spec.nodes[spec.nodes.length - 1]!.id, to: spec.nodes[0]!.id });
  }
  return edges;
}

/** Problems with a spec, in plain words. An empty list means it is good to draw. */
export function validateVisualSpec(spec: VisualSpec): string[] {
  const problems: string[] = [];
  if (!spec.id) problems.push('missing id');
  if (!spec.title) problems.push('missing title');
  if (!spec.caption) problems.push('missing caption');
  if (!Array.isArray(spec.termIds) || spec.termIds.length === 0) problems.push('no termIds');
  const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
  if (nodes.length < 2) problems.push('needs at least 2 nodes');
  const ids = new Set<string>();
  for (const n of nodes) {
    if (!n.id) problems.push('a node has no id');
    if (ids.has(n.id)) problems.push(`duplicate node id ${n.id}`);
    ids.add(n.id);
    if (!n.label) problems.push(`node ${n.id} has no label`);
    else if (n.label.length > VISUAL_LABEL_MAX) problems.push(`label "${n.label}" is over ${VISUAL_LABEL_MAX} characters`);
  }
  const edges = visualEdges(spec);
  for (const e of edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) problems.push(`edge ${e.from} to ${e.to} names a missing node`);
    if (e.from === e.to) problems.push(`edge ${e.from} points at itself`);
  }
  if (spec.kind === 'cycle' && nodes.length > VISUAL_CYCLE_MAX_NODES) {
    problems.push(`a cycle holds at most ${VISUAL_CYCLE_MAX_NODES} nodes`);
  }
  if (spec.kind === 'flow' && nodes.length > VISUAL_FLOW_MAX_NODES) {
    problems.push(`a flow holds at most ${VISUAL_FLOW_MAX_NODES} nodes`);
  }
  if ((spec.kind === 'flow' || spec.kind === 'cycle') && spec.edges && spec.edges.length > 0) {
    problems.push('flow and cycle take their edges from node order, leave edges out');
  }
  if (spec.kind === 'hierarchy') {
    const parents = new Map<string, string>();
    for (const e of edges) {
      if (parents.has(e.to)) problems.push(`node ${e.to} has two parents`);
      parents.set(e.to, e.from);
    }
    const roots = nodes.filter((n) => !parents.has(n.id));
    if (roots.length !== 1) problems.push('a hierarchy needs exactly one root');
    // Walk up from every node. A walk longer than the node count is a loop.
    for (const n of nodes) {
      let at: string | undefined = n.id;
      let steps = 0;
      while (at && parents.has(at) && steps <= nodes.length) {
        at = parents.get(at);
        steps += 1;
      }
      if (steps > nodes.length) {
        problems.push('the hierarchy loops back on itself');
        break;
      }
    }
  }
  if (spec.interaction === 'order' && spec.kind === 'hierarchy') {
    problems.push("'order' needs a flow or a cycle");
  }
  if (spec.interaction === 'tap-node') {
    for (const termId of spec.termIds ?? []) {
      const node = nodes.find((n) => n.termId === termId);
      if (!node) problems.push(`tap-node: term ${termId} has no node`);
      else if (!node.clue) problems.push(`tap-node: node ${node.id} has no clue`);
    }
  }
  return problems;
}

const byTermId = new Map<string, VisualSpec>();
for (const spec of VISUALS) {
  for (const termId of spec.termIds) {
    if (!byTermId.has(termId)) byTermId.set(termId, spec);
  }
}

/** The diagram that teaches this term, or null. */
export function visualForTermId(termId: string): VisualSpec | null {
  if (typeof termId !== 'string') return null;
  return byTermId.get(termId) ?? null;
}

/** Terms that have a diagram. The lesson picker gates the visual card on this. */
export const eligibleVisualTermIds: ReadonlySet<string> = new Set(byTermId.keys());
