import { plainPunctuation } from './lesson-text';

export interface Transcript {
  termId: string;
  /**
   * Short context label, e.g. "slack #ai-channel" or "claude code, tuesday
   * morning". Lowercase. Renders above the snippet in mono micro-text so the
   * reader knows what they're looking at before reading the lines.
   */
  contextLabel: string;
  /**
   * The transcript text itself. Multi-line via \n. Use exactly `___` (three
   * underscores) where the term is blanked — the card splits on this token
   * to render the highlighted blank-span. Lowercase, casual chat / terminal
   * voice. Don't use the term anywhere else in the snippet (that gives away
   * the answer).
   */
  snippet: string;
  /**
   * Four MC options. Index 0 always renders first in source order; the card
   * shuffles deterministically per-mount so the right answer doesn't always
   * land in the same slot. correctIndex points at the source-order option.
   */
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

// The surrounding exchange should distinguish the terms without naming the answer.
const TRANSCRIPTS: Transcript[] = [
  {
    termId: "aid-context-window", contextLabel: "support review",
    snippet: "maya: three long attachments fit separately. together the request is rejected before generation.\neli: check the ___ first. count the instructions and the space reserved for the reply too.",
    options: ["output token cap", "retrieval depth", "request rate limit", "context window"], correctIndex: 3,
  },
  {
    termId: "aid-rag", contextLabel: "policy search",
    snippet: "pm: how will it cite a paragraph that changed this morning?\ndev: our ___ pipeline looks it up for each question and gives the passage to the writer.",
    options: ["rag", "document indexing", "prompt caching", "fine-tuning"], correctIndex: 0,
  },
  {
    termId: "aid-fine-tuning", contextLabel: "model review",
    snippet: "dev: we've split the approved rewrites into training and holdout sets.\nlead: let's ___ the model on the first set, then test the updated weights on the second.",
    options: ["prompt", "quantize", "benchmark", "fine-tune"], correctIndex: 3,
  },
  {
    termId: "aid-llm", contextLabel: "incident chat",
    snippet: "lead: the search results and ranked order are correct. what wrote the summary?\ndev: the ___ took those five passages and generated the reply.",
    options: ["retriever", "reranker", "embedding model", "llm"], correctIndex: 3,
  },
  {
    termId: "aid-system-prompt", contextLabel: "design review",
    snippet: "dev: users get a fresh chat each time. where does our app put the permanent behavior rules?\nlead: in the ___ it sends at the top level before any user messages.",
    options: ["retrieved passage", "system prompt", "user prompt", "tool description"], correctIndex: 1,
  },
  {
    termId: "aid-token", contextLabel: "cost review",
    snippet: "finance: one word showed up as three units in our input bill.\nengineer: each piece is billed as one ___ even when it's just part of a word.",
    options: ["token", "character", "embedding", "byte"], correctIndex: 0,
  },
  {
    termId: "aid-prompt", contextLabel: "writing desk",
    snippet: "writer: same output schema. i changed the wording of the question and added an example.\neditor: save the complete ___ so we can replay the request.",
    options: ["output schema", "completion", "prompt", "tool result"], correctIndex: 2,
  },
  {
    termId: "aid-agent", contextLabel: "ticket triage",
    snippet: "pm: when does it decide whether to look up the order or ask for more details?\ndev: the ___ chooses the next action after seeing each result. the steps aren't fixed.",
    options: ["agent", "retriever", "rule table", "scheduled job"], correctIndex: 0,
  },
  {
    termId: "aid-temperature", contextLabel: "experiment log",
    snippet: "dev: we left the nucleus cutoff fixed and scaled the logits before sampling.\nlead: so the only setting we changed was ___.",
    options: ["top-k", "presence penalty", "temperature", "top-p"], correctIndex: 2,
  },
  {
    termId: "aid-vector-database", contextLabel: "architecture review",
    snippet: "lee: we need a persistent store with nearest-neighbor search over millions of document embeddings.\njo: let's size the ___ before we choose the index.",
    options: ["retrieval cache", "embedding model", "vector database", "full-text index"], correctIndex: 2,
  },
  {
    termId: "aid-hallucination", contextLabel: "citation audit",
    snippet: "editor: that volume exists, but the model invented the article, pages and authors.\nreviewer: log a case of ___ in the report. nothing in the retrieved text supports the citation.",
    options: ["retrieval failure", "hallucination", "citation drift", "prompt injection"], correctIndex: 1,
  },
  {
    termId: "aid-streaming", contextLabel: "performance review",
    snippet: "design: the last word still takes ten seconds. the first sentence appears after one.\ndev: that's ___ at work. the browser draws each piece while generation continues.",
    options: ["prompt caching", "streaming", "batching", "pagination"], correctIndex: 1,
  },
  {
    termId: "aid-multimodal", contextLabel: "prototype demo",
    snippet: "pm: we removed the text extraction step. it can still compare a sketch to a written brief?\ndev: yes. the model itself is ___ and accepts both inputs together.",
    options: ["multi-agent", "instruction-tuned", "multimodal", "multilingual"], correctIndex: 2,
  },
  {
    termId: "aid-deep-research", contextLabel: "research desk",
    snippet: "analyst: it has to plan searches, follow citations, reconcile conflicting numbers and write a sourced brief.\nlead: use the product's ___ mode for a multi-stage investigation.",
    options: ["deep research", "citation formatting", "page summary", "document lookup"], correctIndex: 0,
  },
  {
    termId: "aid-evals", contextLabel: "release review",
    snippet: "dev: the new version sounds better on my examples.\nreviewer: run the same task-specific ___ on our internal cases for both versions. i want failure rates by task.",
    options: ["training runs", "forecasts", "load tests", "evals"], correctIndex: 3,
  },
  {
    termId: "aid-mcp", contextLabel: "design meeting",
    snippet: "dev: which shared protocol lets different assistant clients discover our server's tools and resources?\nlead: we're implementing ___ for that interface. the underlying service still uses HTTP.",
    options: ["openapi", "oauth", "grpc", "mcp"], correctIndex: 3,
  },
  {
    termId: "aid-chain-of-thought", contextLabel: "paper discussion",
    snippet: "sam: the paper's worked examples include a sequence of intermediate reasoning steps before each answer.\nlee: the authors call that ___ prompting. the steps still need independent verification.",
    options: ["chain-of-thought", "self-consistency", "retrieval-augmented", "zero-shot"], correctIndex: 0,
  },
  {
    termId: "git-merge", contextLabel: "branch review",
    snippet: "dev: keep the two histories intact. i want a new commit with both tips as parents.\nlead: use a non-fast-forward ___ here.",
    options: ["cherry-pick", "rebase", "squash", "merge"], correctIndex: 3,
  },
  {
    termId: "git-pr", contextLabel: "code review",
    snippet: "sam: on GitHub, where can i review the proposed diff, request changes, and approve integration into main?\nlee: open the ___ linked from the issue.",
    options: ["release", "commit", "pr", "branch"], correctIndex: 2,
  },
  {
    termId: "dev-api", contextLabel: "integration desk",
    snippet: "sam: we need the contract for how an outside program requests an invoice and what comes back.\ndev: read the ___ spec. our client library wraps that interface.",
    options: ["database", "sdk", "event", "api"], correctIndex: 3,
  },
  {
    termId: "cc-claude-md", contextLabel: "project setup",
    snippet: "dev: where should i put written project conventions so Claude Code picks them up as project instructions?\nlead: use the ___ file at the repo root. keep personal preferences elsewhere.",
    options: ["CLAUDE.md", ".claudeignore", "CONTRIBUTING.md", "README.md"], correctIndex: 0,
  },
  {
    termId: "cc-mcp", contextLabel: "tools review",
    snippet: "dev: can Claude Code list our inventory server’s tools without a custom client?\nlead: yes. register that server through ___ so its tools can be discovered.",
    options: ["sdk", "lsp", "rpc", "mcp"], correctIndex: 3,
  },
  {
    termId: "agile-standup", contextLabel: "team chat",
    snippet: "dev: the release slipped overnight. when can we adapt today's work together?\nlead: at tomorrow’s ___. save the design debate for a smaller group afterward.",
    options: ["backlog refinement", "standup", "sprint review", "retrospective"], correctIndex: 1,
  },
  {
    termId: "agile-blocker", contextLabel: "delivery chat",
    snippet: "lee: we have the designs now. can we finish checkout?\nmina: no. the missing sandbox access is a ___. there's no other way to run the required test.",
    options: ["risk", "defect", "blocker", "scope change"], correctIndex: 2,
  },
  {
    termId: "sys-load-balancer", contextLabel: "operations review",
    snippet: "ops: each app node works alone, but all inbound traffic lands on one of them.\nsre: inspect the pool weights and health checks on the ___.",
    options: ["load balancer", "service registry", "connection pool", "autoscaler"], correctIndex: 0,
  },
  {
    termId: "sys-cache", contextLabel: "dashboard support",
    snippet: "dev: a direct read sees today's total. the next page refresh still shows yesterday's stored query result.\nlead: evict that entry from the ___ and compare the next two reads.",
    options: ["write log", "read replica", "cache", "queue"], correctIndex: 2,
  },
  {
    termId: "ent-jira", contextLabel: "sprint planning",
    snippet: "dev: the repository is on GitHub, but we're tracking the sprint on Atlassian's issue board.\npm: move PAY-42 to the current sprint in ___.",
    options: ["Trello", "Confluence", "GitHub Projects", "JIRA"], correctIndex: 3,
  },
  {
    termId: "git-worktree", contextLabel: "branch switch",
    snippet: "dev: i need both branches open in separate directories with a shared Git object store and separate indexes.\nlead: add another linked ___ so you can keep the local edits here.",
    options: ["clone", "worktree", "stash", "submodule"], correctIndex: 1,
  },
  {
    termId: "dev-typecheck", contextLabel: "build log",
    snippet: "dev: the TypeScript compiler rejected a string where the prop expected a number. no test ran.\nreviewer: the ___ failed before the bundle step.",
    options: ["formatter", "runtime assertion", "typecheck", "unit test"], correctIndex: 2,
  },
  {
    termId: "dev-monorepo",
    contextLabel: 'repo tour — product ecosystem',
    snippet: "lead: do the app and the shared library each have their own commit history in a different repository?\ndev: it's a ___. one commit changes both projects together.",
    options: ["submodule setup", "monorepo", "polyrepo", "package registry"], correctIndex: 1,
  },
  {
    termId: "ent-stack-preview", contextLabel: "release review",
    snippet: "pm: three dependent branches, three separate reviews. i want one build that combines their effects.\ndev: i'll send the ___ once all three changes are deployed together.",
    options: ["release tag", "branch preview", "stack preview", "production alias"], correctIndex: 2,
  },
  {
    termId: "ent-preview-deployment", contextLabel: "mobile review",
    snippet: "designer: can i check just this unmerged branch on my phone without replacing the shared staging build?\ndev: open its isolated ___ from the review page.",
    options: ["preview deployment", "staging environment", "local build", "production canary"], correctIndex: 0,
  },
  {
    termId: "ent-deployment-alias", contextLabel: "release chat",
    snippet: "pm: this build already exists. can we point the usual review URL at it without a rebuild?\ndev: i'll repoint the ___ and leave the build-specific URL alone.",
    options: ["build identifier", "source branch", "deployment alias", "commit tag"], correctIndex: 2,
  },
  {
    termId: "cc-handoff", contextLabel: "shift change",
    snippet: "lead: a different operator takes over tomorrow. how will they know what was tested and what still needs work?\ndev: i'm writing a ___ with the current state and next decision.",
    options: ["handoff", "changelog", "test report", "release note"], correctIndex: 0,
  },
  {
    termId: "cc-compaction", contextLabel: "assistant session",
    snippet: "dev: we're still in the same conversation but the earlier turns were condensed to free up context space.\nlead: after ___ check any exact figures against the source again.",
    options: ["truncation", "compaction", "session reset", "prompt caching"], correctIndex: 1,
  },
  {
    termId: "agile-visual-qa", contextLabel: "release checklist",
    snippet: "design: the button still works, but two lines of text overlap on a narrow phone.\nreviewer: add that viewport to ___ so we inspect the rendered layout.",
    options: ["load testing", "unit testing", "schema validation", "visual QA"], correctIndex: 3,
  },
  {
    termId: "agile-regression-test", contextLabel: "defect follow-up",
    snippet: "dev: this checkout bug escaped twice. how do we catch it if a future edit brings it back?\nlead: keep the reproducer in CI as a ___ for that exact failure.",
    options: ["regression test", "load test", "smoke test", "one-time retest"], correctIndex: 0,
  },
  {
    termId: "sys-rls", contextLabel: "data access review",
    snippet: "dev: both roles have table read access. the same query returns different records depending on tenant membership.\nlead: review the database's ___ policies. the app didn't add a filter.",
    options: ["RBAC", "RLS", "column masking", "table grants"], correctIndex: 1,
  },
  {
    termId: "sys-idempotent", contextLabel: "retry review",
    snippet: "ops: after a timeout we resent the same request twice. the account has exactly one credit either way.\ndev: that effect is what we mean by ___ processing.",
    options: ["reversible", "idempotent", "ordered", "atomic"], correctIndex: 1,
  },
  {
    termId: "sys-edge-function", contextLabel: "hosting review",
    snippet: "dev: the handler runs on demand in a provider region close to the caller, outside the browser and away from our central origin.\nlead: the hosting plan labels that runtime ___.",
    options: ["Background Job", "Service Worker", "Edge Function", "Origin Function"], correctIndex: 2,
  },
  {
    termId: "cps-copilot-harness", contextLabel: "studio setup",
    snippet: "maker: i used the standard Agent tile instead of the customer conversation option.\ncoach: then your agent runs on the ___.",
    options: ["Copilot harness", "prompt builder", "Customer Conversation harness", "workflow designer"], correctIndex: 0,
  },
  {
    termId: "cps-agent-instructions", contextLabel: "answer style review",
    snippet: "editor: the refund replies look good. i need that tone on every other topic too.\nmaker: i’ll update the ___ that apply across conversations.",
    options: ["source descriptions", "agent instructions", "suggested prompts", "skill instructions"], correctIndex: 1,
  },
  {
    termId: "cps-suggested-prompts", contextLabel: "welcome page test",
    snippet: "tester: before typing anything, i clicked “track my return” and it started the chat.\nmaker: that’s one of our ___.",
    options: ["follow-up questions", "suggested prompts", "topic triggers", "instruction examples"], correctIndex: 1,
  },
  {
    termId: "cps-primary-language-solution", contextLabel: "creation checklist",
    snippet: "lead: before saving, check the response locale and the package this agent will belong to.\nmaker: i’ll verify the ___.",
    options: ["language and model selection", "environment and solution", "display name and schema name", "primary language and solution"], correctIndex: 3,
  },
  {
    termId: "cps-moderation-level", contextLabel: "behavior settings",
    snippet: "tester: same model, same reference file. fewer responses cleared the safety filter.\nmaker: we moved the ___ from Medium to High.",
    options: ["moderation level", "alert threshold", "reasoning effort", "retrieval depth"], correctIndex: 0,
  },
  {
    termId: "cps-model-selection", contextLabel: "pilot comparison",
    snippet: "lead: both builds use identical prompts, tools and sources. what changed?\nmaker: only ___ changed. we used a different underlying language model for the second run.",
    options: ["moderation level", "model selection", "skill routing", "source selection"], correctIndex: 1,
  },
  {
    termId: "cps-knowledge-source", contextLabel: "citation check",
    snippet: "reviewer: which component supplied the text quoted in this answer?\nmaker: the policy PDF is attached as a ___.",
    options: ["knowledge source", "custom connector", "workflow input", "prompt template"], correctIndex: 0,
  },
  {
    termId: "cps-public-website-search", contextLabel: "knowledge settings",
    snippet: "tester: our approved site is listed, but unrelated domains still appear.\nmaker: check the ___ settings for a broad search option.",
    options: ["source refresh", "connector discovery", "file indexing", "public website search"], correctIndex: 3,
  },
  {
    termId: "cps-skill", contextLabel: "component review",
    snippet: "maker: i’m bundling instructions for one type of request. the description will help decide when to load those steps.\nreviewer: show me the ___ you created.",
    options: ["suggested prompt", "topic", "knowledge source", "skill"], correctIndex: 3,
  },
  {
    termId: "cps-skill-description", contextLabel: "routing review",
    snippet: "tester: shipment tracking launches the refund procedure. once started, it follows every step correctly.\nmaker: keep those steps. i’ll narrow the activation criteria in the ___.",
    options: ["skill instructions", "agent greeting", "workflow response", "skill description"], correctIndex: 3,
  },
  {
    termId: "cps-agent-workflow", contextLabel: "integration review",
    snippet: "maker: this component takes an order id, looks up two systems and returns one result. i built it as a sequence of actions in the designer.\nlead: add the ___ to our agent as a tool.",
    options: ["connector action", "knowledge source", "prompt template", "agent workflow"], correctIndex: 3,
  },
  {
    termId: "cps-workflow-trigger-response", contextLabel: "flow designer review",
    snippet: "reviewer: keep the first and last cards. one takes the call and the other returns its result to the caller.\nmaker: i’ll preserve the ___ while replacing the middle steps.",
    options: ["flow input and variable", "manual start and email", "schedule and notification", "agent trigger and response"], correctIndex: 3,
  },
  {
    termId: "cps-workflow-input", contextLabel: "testing the order check",
    snippet: "tester: the amount changes every time the agent calls us. where does it enter the flow?\nmaker: the trigger declares it as a ___.",
    options: ["workflow input", "connector response", "local variable", "workflow output"], correctIndex: 0,
  },
  {
    termId: "cps-human-handoff", contextLabel: "exception review",
    snippet: "lead: when the evidence conflicts, stop the run until the case owner replies.\nmaker: i’ll route those cases through the ___ step.",
    options: ["audit logging", "human handoff", "retry", "notification"], correctIndex: 1,
  },
  {
    termId: "cps-tool", contextLabel: "reviewing a run",
    snippet: "tester: that live stock count came straight from a connector action. no flow ran.\nmaker: look for the ___ invocation in the agent’s trace.",
    options: ["skill", "prompt", "tool", "workflow"], correctIndex: 2,
  },
  {
    termId: "cps-tool-input-fill", contextLabel: "input mapping",
    snippet: "lead: the connector already takes a region string. why is it asking the user to supply one?\nmaker: i’ll switch the ___ from dynamic to a fixed value.",
    options: ["tool output format", "connector data type", "workflow trigger type", "tool input fill mode"], correctIndex: 3,
  },
  {
    termId: "cps-publish", contextLabel: "release checklist",
    snippet: "tester: preview shows the new behavior. the channel still serves the prior release.\nmaker: the last step after testing is to ___ the agent.",
    options: ["publish", "preview", "duplicate", "share"], correctIndex: 0,
  },
  {
    termId: "cps-share", contextLabel: "pilot onboarding",
    snippet: "lead: the release is already live for our first team. let the next group chat without editing.\nmaker: i’ll use the ___ command to add them.",
    options: ["publish", "export", "test", "share"], correctIndex: 3,
  },
  {
    termId: "pl300-storage-mode", contextLabel: "reviewing the sales model",
    snippet: "analyst: products can use the cache. transactions must stay in SQL.\nlead: check the ___ property on each table.",
    options: ["refresh policy", "column encoding", "query folding", "storage mode"], correctIndex: 3,
  },
  {
    termId: "pl300-column-profiling", contextLabel: "query editor review",
    snippet: "maker: i need error rates and distinct counts before loading.\nreviewer: use ___ on the full dataset. the preview stops early.",
    options: ["schema validation", "data type detection", "column profiling", "query tracing"], correctIndex: 2,
  },
  {
    termId: "pl300-merge-append", contextLabel: "combining exports",
    snippet: "analyst: match product names by SKU, then stack another store’s enriched rows.\nlead: use ___ in that order.",
    options: ["append and merge", "merge and expand", "append and group", "merge and append"], correctIndex: 3,
  },
  {
    termId: "pl300-reference-duplicate", contextLabel: "Power Query handoff",
    snippet: "maker: inventory follows staging, but the sandbox needs its own copy of today’s steps.\nlead: use ___ respectively for those branches.",
    options: ["merge and append", "reference and duplicate", "append and merge", "duplicate and reference"], correctIndex: 1,
  },
  {
    termId: "pl300-unpivot", contextLabel: "reshaping a budget",
    snippet: "analyst: months are headings, but i need one row per department and month.\nlead: ___ the month columns and rename the two output fields.",
    options: ["unpivot", "merge", "transpose", "pivot"], correctIndex: 0,
  },
  {
    termId: "pl300-star-schema", contextLabel: "semantic model review",
    snippet: "lead: every lookup filters the central sales table directly. no lookup filters another lookup.\nanalyst: so we’re drawing a ___ here.",
    options: ["single-table model", "snowflake schema", "star schema", "fact constellation"], correctIndex: 2,
  },
  {
    termId: "pl300-role-playing-dimension", contextLabel: "relationships view",
    snippet: "reviewer: the same calendar describes both order date and dispatch date.\nanalyst: that makes it a ___ even though the two paths serve different measures.",
    options: ["role-playing dimension", "factless fact table", "many-to-many bridge", "degenerate dimension"], correctIndex: 0,
  },
  {
    termId: "pl300-measure-vs-column", contextLabel: "model design debate",
    snippet: "developer: should we store a ratio on every sale or recompute it for the selected region?\nlead: that’s the ___ decision.",
    options: ["implicit versus explicit totals", "calculated column versus table", "measure versus calculated column", "measure versus quick measure"], correctIndex: 2,
  },
  {
    termId: "pl300-calculate", contextLabel: "DAX review",
    snippet: "analyst: the denominator should keep product filters but ignore store.\ncode: ___([Sales], REMOVEFILTERS(Store))",
    options: ["CALCULATETABLE", "CALCULATE", "SUMX", "DIVIDE"], correctIndex: 1,
  },
  {
    termId: "pl300-marked-date-table", contextLabel: "calendar review",
    snippet: "lead: unique dates, no gaps, full years. what did you register in Table tools for classic time intelligence?\nanalyst: our calendar is now a ___.",
    options: ["role-playing dimension", "date hierarchy", "marked date table", "disconnected slicer"], correctIndex: 2,
  },
  {
    termId: "pl300-semi-additive", contextLabel: "inventory reconciliation",
    snippet: "controller: across stores, add the balances. across dates, take the closing snapshot.\nanalyst: i’ll document stock on hand as a ___.",
    options: ["weighted average", "fully additive measure", "running total", "semi-additive measure"], correctIndex: 3,
  },
  {
    termId: "pl300-edit-interactions", contextLabel: "report layout review",
    snippet: "analyst: when i click the map, filter the table but leave the totals card alone.\nlead: select the map first, then use ___.",
    options: ["sync slicers", "manage relationships", "selection pane", "edit interactions"], correctIndex: 3,
  },
  {
    termId: "pl300-drillthrough", contextLabel: "report walkthrough",
    snippet: "reviewer: i want a different page filtered to the selected district, with a way back.\nmaker: i’ll use the district key for the ___ feature.",
    options: ["bookmark", "report tooltip", "drill down", "drillthrough"], correctIndex: 3,
  },
  {
    termId: "pl300-key-influencers", contextLabel: "survey analysis",
    snippet: "lead: rank attributes by how much more likely a low rating becomes.\nanalyst: i’ll set low as the target in the ___ visual.",
    options: ["decomposition tree", "scatter chart", "ribbon chart", "key influencers"], correctIndex: 3,
  },
  {
    termId: "pl300-paginated-report", contextLabel: "month-end output",
    snippet: "finance: statements need fixed margins, repeating headers and a page break per account.\nauthor: i’ll build the layout in Report Builder as a ___.",
    options: ["dashboard tile", "paginated report", "mobile layout", "multi-row card"], correctIndex: 1,
  },
  {
    termId: "pl300-forecast", contextLabel: "planning review",
    snippet: "planner: can the line extend beyond June, with an interval for each future month?\nanalyst: i’ll use the ___ option in Analytics.",
    options: ["anomaly detection", "median line", "forecast", "trend line"], correctIndex: 2,
  },
  {
    termId: "pl300-workspace-roles", contextLabel: "release planning",
    snippet: "lead: writers need Contributor and a reviewer needs Viewer. readers outside the team get the app.\nowner: i’ll update the ___ for the first two groups.",
    options: ["model roles", "sharing links", "app audiences", "workspace roles"], correctIndex: 3,
  },
  {
    termId: "pl300-row-level-security", contextLabel: "regional access test",
    snippet: "analyst: we can both open this report, but the same table shows different districts for each of us.\nowner: the semantic model evaluates your assigned territory through ___.",
    options: ["workspace permissions", "app audience targeting", "row-level security", "object-level security"], correctIndex: 2,
  },
  {
    termId: "pl300-gateway", contextLabel: "service refresh log",
    snippet: "log: internal SQL connection unavailable from the cloud.\nowner: check the ___ on our network. its service stopped during maintenance.",
    options: ["deployment pipeline", "data gateway", "cloud connection", "refresh schedule"], correctIndex: 1,
  },
  {
    termId: "pl300-endorsement", contextLabel: "catalog review",
    snippet: "author: the model is Promoted. the review team can change it to Certified.\nowner: record the current ___ beside the model name.",
    options: ["refresh status", "endorsement", "sensitivity label", "owner"], correctIndex: 1,
  },
  {
    termId: "eva-eval-vs-testing", contextLabel: "reply quality review",
    snippet: "qa: two valid replies share almost no words.\nlead: keep the schema test. add ___ across real questions to score factual accuracy.",
    options: ["schema validation", "load testing", "evaluation", "request tracing"], correctIndex: 2,
  },
  {
    termId: "eva-router", contextLabel: "booking incident",
    snippet: "analyst: the cancellation service is healthy. no request reached it.\nengineer: the ___ chose to explain the policy instead of calling that service.",
    options: ["judge", "router", "formatter", "retriever"], correctIndex: 1,
  },
  {
    termId: "eva-skill", contextLabel: "weekly report walkthrough",
    snippet: "lead: once dispatch chooses “summarize,” which component runs?\ndev: that ___ reads the rows and computes each group’s median.",
    options: ["judge", "trace", "skill", "router"], correctIndex: 2,
  },
  {
    termId: "eva-agent-memory", contextLabel: "travel assistant debug",
    snippet: "qa: the second step needs the airport chosen in the first.\ndev: it reads ___ during the run. the audit log is only for us.",
    options: ["trace logs", "tool definitions", "reference labels", "agent memory"], correctIndex: 3,
  },
  {
    termId: "eva-eval-set", contextLabel: "release planning",
    snippet: "qa: save these anonymized requests with their expected outcomes.\nlead: use this ___ again when the model changes.",
    options: ["eval set", "rubric", "model snapshot", "prompt template"], correctIndex: 0,
  },
  {
    termId: "eva-observability", contextLabel: "incident debrief",
    snippet: "ops: we can now reconstruct why a particular answer was slow, all the way through two services.\nlead: that is a gain in ___ even though latency itself has stayed flat.",
    options: ["availability", "reproducibility", "throughput", "observability"], correctIndex: 3,
  },
  {
    termId: "eva-instrumentation", contextLabel: "search rollout",
    snippet: "dev: this library has no built-in tracing. I added start and end calls around its search method.\nops: that ___ gives us one timed record for every lookup.",
    options: ["sampling", "instrumentation", "export setting", "export policy"], correctIndex: 1,
  },
  {
    termId: "eva-trace", contextLabel: "ticket investigation",
    snippet: "engineer: these service calls have different span IDs but the same request identifier.\nanalyst: open the ___ and I can see how the three operations fit together.",
    options: ["trace", "log entry", "metric series", "session"], correctIndex: 0,
  },
  {
    termId: "eva-span", contextLabel: "timing review",
    snippet: "dev: the request took 900 ms. I need just the second search operation.\nops: its ___ has a start time, an end time and the query attributes.",
    options: ["event timestamp", "session", "counter", "span"], correctIndex: 3,
  },
  {
    termId: "eva-opentelemetry", contextLabel: "architecture review",
    snippet: "dev: one vendor wants its own tracing SDK. can we keep our current code?\nlead: we use ___ for spans, metrics and logs. both vendors accept its OTLP exports.",
    options: ["OpenMetrics", "Zipkin", "opentelemetry", "OpenTracing"], correctIndex: 2,
  },
  {
    termId: "eva-code-based-eval", contextLabel: "report pipeline",
    snippet: "analyst: a quoted amount passed review. can we enforce the type on every file?\ndev: the ___ runs the same parser and assertions on each result.",
    options: ["code-based evaluator", "model grader", "similarity scorer", "human reviewer"], correctIndex: 0,
  },
  {
    termId: "eva-llm-as-judge", contextLabel: "support quality pilot",
    snippet: "qa: the grader gets the question, answer and rubric in a prompt.\nlead: so the review method is ___.\nqa: it gives a reason and a verdict, even for new wording.",
    options: ["embedding model", "regex", "exact matcher", "llm-as-a-judge"], correctIndex: 3,
  },
  {
    termId: "eva-human-annotation", contextLabel: "policy review queue",
    snippet: "lead: leave the model verdicts hidden while we read these appeals.\nreviewer: our ___ will give each case a decision and a short justification for the reference set.",
    options: ["automated grading", "human annotation", "majority prediction", "trace export"], correctIndex: 1,
  },
  {
    termId: "eva-router-eval", contextLabel: "tool handoff audit",
    snippet: "qa: “all locations” became “north” before the lookup even ran.\ndev: add ___ to score the selected operation and the location it was given.",
    options: ["trajectory scoring", "router evaluation", "response grading", "skill evaluation"], correctIndex: 1,
  },
  {
    termId: "eva-skill-eval", contextLabel: "analytics review",
    snippet: "qa: pass the same three rows straight into the summarizer and compare its median with ours.\ndev: we can run that ___ before the rest of the agent is wired up.",
    options: ["trajectory evaluation", "end-to-end test", "router evaluation", "skill evaluation"], correctIndex: 3,
  },
  {
    termId: "eva-trajectory-eval", contextLabel: "audit replay",
    snippet: "analyst: both calls succeeded. why did the run fail review?\nlead: the ___ caught the export happening before the access check.",
    options: ["convergence score", "skill evaluation", "trajectory evaluation", "final-answer check"], correctIndex: 2,
  },
  {
    termId: "eva-convergence-score", contextLabel: "efficiency review",
    snippet: "analyst: every task still succeeds, but the longer paths now take nearly twice the minimum steps.\nlead: that explains the drop in ___ even with the pass rate unchanged.",
    options: ["retrieval precision", "completion rate", "convergence score", "judge agreement"], correctIndex: 2,
  },
  {
    termId: "eva-experiment", contextLabel: "model selection meeting",
    snippet: "lead: keep the cases and grading rules fixed. run each candidate once across the whole set.\nqa: each ___ will save the model’s outputs and scores for side-by-side review.",
    options: ["experiment", "prompt template", "trace", "annotation"], correctIndex: 0,
  },
  {
    termId: "eva-regression", contextLabel: "release debrief",
    snippet: "qa: the rubric and inputs stayed fixed. one refund case passed before the edit and now fails on every rerun.\nlead: classify the change as ___ in the release log.",
    options: ["sampling error", "regression", "label conflict", "policy change"], correctIndex: 1,
  },
  {
    termId: "eva-judge-validation", contextLabel: "grading audit",
    snippet: "lead: freeze the grader prompt. these expert labels were held back during tuning.\nqa: for ___ I’ll compare its decisions with theirs and inspect the missed failures.",
    options: ["rubric drafting", "judge validation", "prompt tuning", "case selection"], correctIndex: 1,
  },
  {
    termId: "eva-label-design", contextLabel: "rubric workshop",
    snippet: "reviewer: does one invented detail make this “partial” or “incorrect”?\nlead: our ___ needs an example and a boundary for each category.",
    options: ["test coverage", "case sampling", "label design", "data capture"], correctIndex: 2,
  },
  {
    termId: "eva-production-monitoring", contextLabel: "operations handoff",
    snippet: "ops: every hour we score a sample of actual customer conversations.\nqa: our ___ flagged a jump in unsupported replies right after the catalog change.",
    options: ["offline benchmarking", "annotation guide", "production monitoring", "prelaunch experiment"], correctIndex: 2,
  },
  {
    termId: "pbm-star-ratings", contextLabel: "budget meeting",
    snippet: "finance: two contracts have the same bid but different quality scores.\nanalyst: check their ___ before modeling the quality bonus.\nfinance: use the published one-to-five scale.",
    options: ["cut points", "star ratings", "risk scores", "quality weights"], correctIndex: 1,
  },
  {
    termId: "pbm-cutpoints", contextLabel: "annual comparison",
    snippet: "analyst: same scoring weight as last year?\nlead: yes. pull both years’ ___ so we can compare the boundaries between four and five stars.",
    options: ["peer groups", "cut points", "measure weights", "eligibility rules"], correctIndex: 1,
  },
  {
    termId: "pbm-pdc", contextLabel: "claims validation",
    snippet: "analyst: two products overlap for ten days.\nreviewer: for ___, give each calendar day at most one day of credit.\nanalyst: understood. the period stays fixed.",
    options: ["refill rate", "pdc", "mpr", "gap count"], correctIndex: 1,
  },
  {
    termId: "pbm-adherence-measures", contextLabel: "measure mapping",
    snippet: "lead: which group gets the diabetes drug, RAS antagonist and statin files?\nanalyst: those feed the ___ once we count covered days for each class.",
    options: ["adherence measures", "safety measures", "utilization measures", "access measures"], correctIndex: 0,
  },
  {
    termId: "pbm-supd", contextLabel: "audit handoff",
    snippet: "reviewer: the statin was filled once in February. the diabetes fills came later that year.\nanalyst: she already qualifies. that one statin fill closes the ___ gap.",
    options: ["PDC-RAS", "supd", "statin pdc", "diabetes pdc"], correctIndex: 1,
  },
  {
    termId: "pbm-mtm-cmr", contextLabel: "pharmacist handoff",
    snippet: "lead: the quarterly check covered just one interaction.\npharmacist: the ___ is still open. that visit covers the whole medication list and a written action plan.",
    options: ["tmr", "dur", "cmr", "refill review"], correctIndex: 2,
  },
  {
    termId: "pbm-mlr", contextLabel: "year-end close",
    snippet: "controller: claims and eligible quality improvement expenses are reconciled.\nanalyst: use them in the ___ and check the contract against the 85% minimum.",
    options: ["PMPM", "loss reserve", "expense ratio", "mlr"], correctIndex: 3,
  },
  {
    termId: "pbm-rebate", contextLabel: "contract settlement",
    snippet: "buyer: the manufacturer pays us quarterly if this brand keeps preferred status.\nfinance: book that ___ against net cost. the dispensing pharmacy’s claim amount stays put.",
    options: ["copay offset", "service fee", "rebate", "chargeback"], correctIndex: 2,
  },
  {
    termId: "pbm-spread-pricing", contextLabel: "invoice reconciliation",
    snippet: "auditor: the PBM billed $40 for ingredients, then paid $28 to the pharmacy. admin fees are separate.\ncontract lead: the PBM keeps the $12 under ___.",
    options: ["pass-through pricing", "fixed-fee pricing", "rebate sharing", "spread pricing"], correctIndex: 3,
  },
  {
    termId: "pbm-pass-through", contextLabel: "renewal call",
    snippet: "sponsor: if the pharmacy payment falls by $6, what happens to our bill?\nPBM: under ___ it falls by the same $6. the separate service fee stays fixed.",
    options: ["spread pricing", "pass-through pricing", "a rebate guarantee", "fixed claim pricing"], correctIndex: 1,
  },
  {
    termId: "pbm-mac-list", contextLabel: "appeals desk",
    snippet: "buyer: the purchase invoice is above the cap for this generic.\nnetwork: send the invoice and the PBM’s ___ entry effective on the service date.",
    options: ["nadac", "mac", "awp", "wac"], correctIndex: 1,
  },
  {
    termId: "pbm-dir-fees", contextLabel: "historical contract review",
    snippet: "owner: performance deductions used to hit months after a Part D claim.\nanalyst: trace the old pharmacy ___ when comparing those payments with 2024 counter prices.",
    options: ["dir fees", "dispensing fees", "chargebacks", "rebates"], correctIndex: 0,
  },
  {
    termId: "pbm-formulary-tier", contextLabel: "benefit file check",
    snippet: "analyst: same product, same pharmacy and same approval rules. why did the copay change?\nbenefits: check the ___ on the new drug list. the brand moved from 4 to 3.",
    options: ["network status", "supply limit", "tier", "deductible"], correctIndex: 2,
  },
  {
    termId: "pbm-formulary-exclusion", contextLabel: "benefit change notice",
    snippet: "service: even one unit rejects after prior therapies are documented.\nbenefits: the product is off the covered list. record the ___ and explain the exception process.",
    options: ["quantity restriction", "formulary exclusion", "tier increase", "step requirement"], correctIndex: 1,
  },
  {
    termId: "pbm-protected-classes", contextLabel: "formulary committee",
    snippet: "chair: why does the antipsychotic list need broader coverage than this short list offers?\nanalyst: it falls under the ___. document any permitted exceptions separately.",
    options: ["specialty tiers", "adherence classes", "preferred categories", "six protected classes"], correctIndex: 3,
  },
  {
    termId: "pbm-prior-authorization", contextLabel: "claims queue",
    snippet: "technician: the plan wants confirmation of the indication before it will pay.\nreviewer: route it for ___. no earlier drug trial is required.",
    options: ["step therapy", "a refill override", "prior authorization", "a tier exception"], correctIndex: 2,
  },
  {
    termId: "pbm-step-therapy", contextLabel: "benefit testing",
    snippet: "tester: the same claim goes through once a trial of the preferred agent appears.\nanalyst: that matches the ___ rule. no forms or dose changes were needed.",
    options: ["quantity limit", "refill", "step therapy", "diagnosis review"], correctIndex: 2,
  },
  {
    termId: "pbm-specialty-pharmacy", contextLabel: "network handoff",
    snippet: "buyer: the regular mail channel handles refills but lacks access to this limited-distribution product.\nlead: the ___ on our network list has access, cold shipping and patient training.",
    options: ["mail pharmacy", "central fill center", "specialty pharmacy", "retail pickup site"], correctIndex: 2,
  },
  {
    termId: "pbm-ira-part-d-redesign", contextLabel: "actuarial review",
    snippet: "finance: covered Part D cost sharing now stops at the annual limit.\nanalyst: model the ___ too. in 2025 the plan’s usual share in the catastrophic phase rose to 60%.",
    options: ["ira part d redesign", "medicare billing option", "pharmacy dir reform", "mlr remittance rule"], correctIndex: 0,
  },
  {
    termId: "pbm-prescription-payment-plan", contextLabel: "service call",
    snippet: "member: I can afford the total, just not the whole amount at the counter.\nrep: the ___ lets the plan bill you monthly for those covered costs.",
    options: ["annual out-of-pocket limit", "low-income subsidy", "medicare prescription payment plan", "manufacturer discount program"], correctIndex: 2,
  },
  {
    termId: "pbm-drug-price-negotiation", contextLabel: "pricing reconciliation",
    snippet: "buyer: this selected brand has a maximum fair price effective January 2026.\nanalyst: keep that result of ___ separate from the PBM’s preferred placement offer.",
    options: ["rebate talks", "drug price negotiation", "formulary tier bargaining", "pharmacy contracting"], correctIndex: 1,
  },
  {
    termId: "pbm-ncpdp-telecom", contextLabel: "integration trace",
    snippet: "developer: the store sent a real-time retail claim, and the processor returned a rejection code.\nanalyst: replay both messages against the ___ specification.",
    options: ["x12 835 remittance", "ncpdp script", "ncpdp telecommunication", "x12 837 professional"], correctIndex: 2,
  },
  {
    termId: "pbm-bin-pcn", contextLabel: "routing trace",
    snippet: "analyst: the claim never reaches the payer’s eligibility service.\ntechnician: the switch is still using last year’s ___. the new card lists a different destination.",
    options: ["person code and group", "group id", "bin and pcn", "pharmacy id"], correctIndex: 2,
  },
  {
    termId: "pbm-340b", contextLabel: "health center audit",
    snippet: "auditor: the clinic is a registered covered entity buying discounted outpatient stock.\nlead: match the ___ units against Medicaid rebate records to check for duplicate discounts.",
    options: ["full-price", "wholesale", "gpo", "340b"], correctIndex: 3,
  },
  {
    termId: "phc-wac", contextLabel: "launch price file",
    snippet: "pricing: use the published list for direct purchasers.\nanalyst: even if the invoice has a prompt-pay discount?\npricing: yes, the ___ field stays at list.",
    options: ["nadac", "asp", "wac", "amp"], correctIndex: 2,
  },
  {
    termId: "phc-amp", contextLabel: "quarterly reconciliation",
    snippet: "finance: use the manufacturer’s average for eligible retail pharmacy sales, including sales through wholesalers.\nanalyst: I’ll pull quarterly ___ for the Medicaid calculation.",
    options: ["amp", "asp", "awp", "wac"], correctIndex: 0,
  },
  {
    termId: "phc-best-price", contextLabel: "contract desk",
    snippet: "sales: that hospital buys fewer than ten units.\nfinance: this eligible deal could still set the lowest net price this quarter.\nanalyst: flag it for the Medicaid ___ calculation.",
    options: ["baseline AMP", "rebate offset", "best price", "inflation adjustment"], correctIndex: 2,
  },
  {
    termId: "phc-gross-to-net", contextLabel: "month-end close",
    snippet: "controller: start with invoiced sales, then subtract rebates, discounts and returns.\nanalyst: I’ll update the ___ bridge before we post revenue.",
    options: ["gross-to-net", "price mix", "operating margin", "cash flow"], correctIndex: 0,
  },
  {
    termId: "phc-chargeback", contextLabel: "hospital reconciliation",
    snippet: "contracts: the hospital paid its correct lower price.\ndistribution: send the manufacturer our ___ for the resale difference.",
    options: ["chargeback", "rebate", "listing fee", "return credit"], correctIndex: 0,
  },
  {
    termId: "phc-wholesalers", contextLabel: "network planning",
    snippet: "operations: McKesson, Cencora and Cardinal Health each carry the product.\ndirector: that gets us through the ___, but verify store orders next.",
    options: ["national buying groups", "benefit managers", "retail pharmacy chains", "big three wholesalers"], correctIndex: 3,
  },
  {
    termId: "phc-edi-852", contextLabel: "morning inventory check",
    snippet: "planner: which X12 feed lists ending balance and units sold by depot?\nanalyst: open ___ and filter to yesterday’s product activity.",
    options: ["867", "852", "810", "850"], correctIndex: 1,
  },
  {
    termId: "phc-edi-867", contextLabel: "launch-week audit",
    snippet: "audit: the inventory totals agree, but the disputed line names a hospital.\nanalyst: I’ll check that downstream customer sale in the ___ report.",
    options: ["856", "852", "850", "867"], correctIndex: 3,
  },
  {
    termId: "phc-bona-fide-service-fee", contextLabel: "pricing review",
    snippet: "contracts: we need these reports and would otherwise commission them elsewhere.\nfinance: itemized work delivered at market rates, with no money passed to customers.\ncontracts: document the payment as a ___.",
    options: ["price concession", "volume rebate", "prompt-pay discount", "bona fide service fee"], correctIndex: 3,
  },
  {
    termId: "phc-specialty-distribution", contextLabel: "channel selection",
    snippet: "operations: there’s no cap on partners, but each needs monitored shipping and patient training.\nlead: budget for ___ on this product.",
    options: ["direct clinic sales", "exclusive supply", "specialty distribution", "open retail supply"], correctIndex: 2,
  },
  {
    termId: "phc-limited-distribution", contextLabel: "referral desk",
    snippet: "office: our usual specialty pharmacy meets the handling requirements.\ncoordinator: this product has a ___. only the three contracted sites can order it.",
    options: ["certified prescriber list", "preferred formulary tier", "specialty handling standard", "limited distribution network"], correctIndex: 3,
  },
  {
    termId: "phc-copay-card", contextLabel: "checkout support",
    snippet: "technician: the commercial plan paid first. I’ll submit the manufacturer’s secondary claim for the remaining patient share.\nlead: check the annual limit on the ___.",
    options: ["trial supply", "cash discount card", "bridge program", "copay card"], correctIndex: 3,
  },
  {
    termId: "phc-federal-program-exclusion", contextLabel: "eligibility escalation",
    snippet: "support: the drug is covered and the card has funds left.\nlead: enrollment in Medicare still triggers the ___ under these offer terms.",
    options: ["federal program exclusion", "formulary restriction", "commercial deductible rule", "annual benefit limit"], correctIndex: 0,
  },
  {
    termId: "phc-hub-services", contextLabel: "referral work queue",
    snippet: "office: who can handle benefit checks, paperwork and the pharmacy handoff together?\ncoordinator: send the new referral to ___ with the required consent.",
    options: ["utilization review", "benefits appeals", "claims adjudication", "hub services"], correctIndex: 3,
  },
  {
    termId: "phc-anti-kickback-statute", contextLabel: "agreement review",
    snippet: "sales: can we pay a pharmacy for each referral it sends us on a Medicare claim?\ncounsel: the ___ addresses inducements for federally reimbursable business.",
    options: ["anti-kickback statute", "Stark law", "False Claims Act", "drug rebate statute"], correctIndex: 0,
  },
  {
    termId: "phc-safe-harbor", contextLabel: "counsel’s checklist",
    snippet: "analyst: does every arrangement outside this provision break the law?\ncounsel: no. meeting all the conditions gives us a ___ under the federal anti-kickback rule.",
    options: ["billing rule", "fee cap", "reporting waiver", "safe harbor"], correctIndex: 3,
  },
  {
    termId: "phc-phrma-code", contextLabel: "field conduct training",
    snippet: "lead: the game tickets are inexpensive and there’s no sales pitch.\ncompliance: our voluntary industry standard, the ___, still rules out entertainment for health professionals.",
    options: ["Sunshine Act", "fair value standard", "phrma code", "CMS billing guide"], correctIndex: 2,
  },
  {
    termId: "phc-launch-readiness", contextLabel: "go-live call",
    snippet: "operations: inventory arrived, but the test claim still fails and the referral desk is offline.\ndirector: keep ___ red for the steering group.",
    options: ["stock levels", "payer access", "supply coverage", "launch readiness"], correctIndex: 3,
  },
  {
    termId: "phc-lifecycle-management", contextLabel: "portfolio meeting",
    snippet: "development: we’re testing a new formulation and studying another indication for the existing product.\nfinance: I’ll group both under ___ for the portfolio review.",
    options: ["market research", "sales targeting", "lifecycle management", "annual demand planning"], correctIndex: 2,
  },
  {
    termId: "phc-brand-plan", contextLabel: "investment review",
    snippet: "finance: the operating budget shows how much we can spend.\nlead: the ___ tells us which annual objective the product team agreed to pursue.",
    options: ["sales mix", "account forecast", "payer contract", "brand plan"], correctIndex: 3,
  },
  {
    termId: "phc-market-access-vs-account-management", contextLabel: "customer escalation",
    snippet: "director: the payer team won coverage. the chain lead still needs to fix ordering.\nanalyst: I’ll document the handoff between ___.",
    options: ["sales operations and medical affairs", "trade distribution and finance", "pricing and regulatory affairs", "market access and account management"], correctIndex: 3,
  },
  {
    termId: "phc-pharmacy-kpi-review", contextLabel: "quarterly partner call",
    snippet: "lead: bring the chain’s fill time and abandonment against targets, plus last quarter’s baselines.\nanalyst: I’ll add the action owners from our last ___.",
    options: ["supply audit", "kpi review", "training session", "formulary review"], correctIndex: 1,
  },
  {
    termId: "phc-acip", contextLabel: "policy tracking",
    snippet: "regulatory: the FDA decision is logged. the US immunization advisory committee just voted on routine use.\nanalyst: I’ll track the ___ through the adoption process.",
    options: ["benefit determination", "licensing decision", "acip recommendation", "standing order"], correctIndex: 2,
  },
  {
    termId: "phc-pharmacist-immunization-authority", contextLabel: "state rollout",
    snippet: "planner: both stores have staff training and payment contracts in place.\ncounsel: we still need to verify who can give this vaccine at each age under local law.\nplanner: I’ll check ___ by jurisdiction.",
    options: ["immunization registry reporting", "vaccine reimbursement eligibility", "pharmacist immunization authority", "pharmacy network credentialing"], correctIndex: 2,
  },
  {
    termId: "phc-vaccines-part-b-vs-part-d", contextLabel: "benefit routing",
    snippet: "technician: this patient has Original Medicare and separate drug coverage. we billed flu to Part B.\nbilling lead: send the routine shingles vaccine claim to ___.",
    options: ["part d", "part a", "medigap", "part b"], correctIndex: 0,
  },
  {
    termId: "pmp-servant-leadership", contextLabel: "test lab handoff",
    snippet: "tester: we can run the trial if the lab releases a bench.\nlead: i’ll settle the schedule conflict. you choose how to test.\ncoach: that’s ___ in practice.",
    options: ["servant leadership", "transactional leadership", "delegation", "directive leadership"], correctIndex: 0,
  },
  {
    termId: "pmp-team-charter", contextLabel: "design workshop",
    snippet: "analyst: we agreed to rotate the chair and try consensus before a vote.\nlead: please add both working agreements to the ___.",
    options: ["project charter", "engagement plan", "decision log", "team charter"], correctIndex: 3,
  },
  {
    termId: "pmp-stakeholder-register", contextLabel: "site discovery",
    snippet: "coordinator: i have two additions with contact details, interests and influence ratings.\nlead: update the ___ before we decide who attends the briefing.",
    options: ["stakeholder register", "engagement assessment matrix", "project directory", "communications plan"], correctIndex: 0,
  },
  {
    termId: "pmp-power-interest-grid", contextLabel: "planning huddle",
    snippet: "lead: the landlord can stop construction but wants few updates. tenants want regular news but have little say.\nplanner: those groups go in different quadrants of the ___.",
    options: ["power interest grid", "roles matrix", "engagement matrix", "influence map"], correctIndex: 0,
  },
  {
    termId: "pmp-raci-chart", contextLabel: "vendor file review",
    snippet: "buyer: i draft the agreement. legal advises, the director approves and facilities gets a copy.\nlead: put those four roles on the contract row of the ___.",
    options: ["raci chart", "approval calendar", "communications matrix", "stakeholder register"], correctIndex: 0,
  },
  {
    termId: "pmp-wbs", contextLabel: "scope check",
    snippet: "planner: the parent deliverable covers the whole store opening.\nlead: make sure the child packages in the ___ add up to that scope exactly once.",
    options: ["scope statement", "activity list", "work breakdown structure", "network diagram"], correctIndex: 2,
  },
  {
    termId: "pmp-critical-path", contextLabel: "site readiness",
    snippet: "planner: shipping finished early. training now waits for the permit, and every extra permit day moves opening.\nlead: the permit branch is now the ___.",
    options: ["fallback path", "schedule baseline", "resource bottleneck", "critical path"], correctIndex: 3,
  },
  {
    termId: "pmp-total-float", contextLabel: "schedule check",
    snippet: "scheduler: we can slip one day before the next task moves, five before the opening moves.\nlead: the five days represent ___.",
    options: ["lead time", "planned lag", "total float", "free float"], correctIndex: 2,
  },
  {
    termId: "pmp-schedule-compression", contextLabel: "opening date review",
    snippet: "planner: should we overlap testing with setup or pay for a second crew?\nlead: compare both forms of ___ before we promise an earlier date with the same scope.",
    options: ["resource leveling", "schedule compression", "rolling wave planning", "scope reduction"], correctIndex: 1,
  },
  {
    termId: "pmp-management-reserve", contextLabel: "budget reconciliation",
    snippet: "finance: the cost baseline includes amounts for named risks. management holds another $18,000 outside it for unforeseen in-scope work.\nlead: show that $18,000 under ___.",
    options: ["performance baseline", "contingency reserve", "management reserve", "undistributed budget"], correctIndex: 2,
  },
  {
    termId: "pmp-planned-value", contextLabel: "Friday close",
    snippet: "planner: the baseline called for nine stores by today at $7,000 each. seven of the 20 opened.\nfinance: enter $63,000 for ___ on today’s report.",
    options: ["planned value", "budget at completion", "earned value", "actual cost"], correctIndex: 0,
  },
  {
    termId: "pmp-earned-value", contextLabel: "milestone reconciliation",
    snippet: "lead: the crew spent $34,000. accepted milestones carry $29,000 of budget against $32,000 due.\nfinance: report $29,000 under ___.",
    options: ["earned value", "planned value", "actual cost", "schedule variance"], correctIndex: 0,
  },
  {
    termId: "pmp-cpi", contextLabel: "cost review",
    snippet: "lead: the work done carries $45,000 of budget. invoices total $50,000.\nanalyst: that puts ___ at 0.90 for spending efficiency so far.",
    options: ["eac", "spi", "cpi", "tcpi"], correctIndex: 2,
  },
  {
    termId: "pmp-spi", contextLabel: "delivery dashboard",
    snippet: "lead: our baseline called for $80,000 of work by now. we completed $84,000 worth.\nanalyst: ___ is 1.05 even though we’re still waiting on invoices.",
    options: ["tcpi", "cpi", "spi", "vac"], correctIndex: 2,
  },
  {
    termId: "pmp-eac", contextLabel: "monthly forecast",
    snippet: "controller: the budget was $150,000. we spent $70,000 and expect another $95,000.\nlead: put $165,000 under ___ and leave the original budget alone.",
    options: ["vac", "bac", "eac", "etc"], correctIndex: 2,
  },
  {
    termId: "pmp-product-owner", contextLabel: "feature intake",
    snippet: "analyst: i can write up the two ideas. who owns the ordering decision across the product?\ncoach: the ___ can delegate drafting and still own that call.",
    options: ["team lead", "Scrum Master", "product owner", "analyst"], correctIndex: 2,
  },
  {
    termId: "pmp-product-backlog", contextLabel: "store feedback",
    snippet: "designer: the beta group wants a print view. nobody has selected it for the current sprint.\nlead: put it on the ___ beside the other proposed features for ordering.",
    options: ["sprint backlog", "product backlog", "release plan", "issue log"], correctIndex: 1,
  },
  {
    termId: "pmp-sprint", contextLabel: "delivery calendar",
    snippet: "coach: planning starts Monday. review and retrospective close the two-week cycle.\ndeveloper: then the next ___ begins immediately, even if release waits.",
    options: ["release", "review", "planning session", "sprint"], correctIndex: 3,
  },
  {
    termId: "pmp-velocity", contextLabel: "release planning",
    snippet: "developer: we finished 18, 22 and 20 story points in the last three sprints. the number of tickets varied.\nplanner: use 20 points per sprint as our observed ___.",
    options: ["velocity", "throughput", "cycle time", "capacity"], correctIndex: 0,
  },
  {
    termId: "pmp-hybrid-approach", contextLabel: "rollout design",
    snippet: "planner: hardware follows the approved sequence. the reporting team revises priorities after each demo.\nlead: we’re using the ___ to coordinate those two delivery methods.",
    options: ["predictive approach", "hybrid approach", "adaptive approach", "phased rollout"], correctIndex: 1,
  },
  {
    termId: "pmp-change-control-board", contextLabel: "governance call",
    snippet: "lead: a cross-functional panel has delegated authority to approve or reject proposed baseline changes.\nplanner: the ___ votes on two requests today.",
    options: ["procurement panel", "quality review team", "change control board", "project office"], correctIndex: 2,
  },
  {
    termId: "pmp-risk-register", contextLabel: "supplier review",
    snippet: "buyer: the shipment might miss cutoff if the port closes. i’ll track likelihood and impact weekly.\nlead: document your response and its trigger in the ___.",
    options: ["issue log", "risk register", "assumption log", "change register"], correctIndex: 1,
  },
  {
    termId: "pmp-threat-responses", contextLabel: "contingency workshop",
    snippet: "buyer: a late delivery would cost us a week. we could change the route or insure the loss.\nlead: compare the cost and residual exposure of those ___ before we choose.",
    options: ["threat responses", "opportunity responses", "contingency reserves", "risk triggers"], correctIndex: 0,
  },
  {
    termId: "pmp-opportunity-responses", contextLabel: "pilot planning",
    snippet: "analyst: we can improve our chance of a rebate or sign a commitment that guarantees it.\nlead: price both ___ before we choose how hard to pursue the upside.",
    options: ["contingency reserves", "threat responses", "opportunity responses", "risk triggers"], correctIndex: 2,
  },
  {
    termId: "pmp-issue-log", contextLabel: "opening day",
    snippet: "installer: the fixtures arrived damaged. a replacement crew is due tomorrow.\nlead: put the repair owner and closure date in the ___ so we can track this until it’s fixed.",
    options: ["change log", "decision log", "risk register", "issue log"], correctIndex: 3,
  },
  {
    termId: "era-rules-based-system", contextLabel: "dispatch audit",
    snippet: "dispatcher: after a thousand deliveries, why hasn’t it learned the new cutoff?\nengineer: the ___ applies the cutoff we wrote until we edit it.",
    options: ["forecasting model", "similarity search", "rules-based system", "trained classifier"], correctIndex: 2,
  },
  {
    termId: "era-expert-system", contextLabel: "equipment handover",
    snippet: "technician: why did it recommend the belt?\ntrainer: open the trace. the ___ chains three rules written by our mechanics.",
    options: ["similarity search", "expert system", "retrieval system", "prediction model"], correctIndex: 1,
  },
  {
    termId: "era-machine-learning", contextLabel: "dispatch planning",
    snippet: "analyst: the score now uses different weights for weather and mileage.\nlead: we supplied labeled trips. ___ fitted those weights from the examples.",
    options: ["policy lookup", "machine learning", "manual weighting", "random sampling"], correctIndex: 1,
  },
  {
    termId: "era-deep-learning", contextLabel: "image inspection",
    snippet: "engineer: no one supplied a list of shapes?\ntrainer: no. the network learned them across dozens of hidden layers. this is ___.",
    options: ["linear regression", "deep learning", "clustering", "template matching"], correctIndex: 1,
  },
  {
    termId: "era-transformer", contextLabel: "architecture review",
    snippet: "researcher: no recurrence or convolution in this translation design?\nengineer: right. the ___ stacks attention and feed-forward layers with position information.",
    options: ["transformer", "linear model", "CNN", "RNN"], correctIndex: 0,
  },
  {
    termId: "era-generative-ai", contextLabel: "training studio",
    snippet: "producer: did those practice conversations come from support calls?\nwriter: no. ___ created original dialogue from our outline.",
    options: ["transcription", "classification", "search", "generative AI"], correctIndex: 3,
  },
  {
    termId: "era-large-language-model", contextLabel: "latency trace",
    snippet: "engineer: search finished in 40 milliseconds. why is the reply still streaming?\nlead: the ___ is generating the explanation, token by token.",
    options: ["passage ranker", "embedding model", "large language model", "document parser"], correctIndex: 2,
  },
  {
    termId: "era-ai-assistant", contextLabel: "product walkthrough",
    snippet: "trainer: the chat kept its attachments and editing tools after we switched models.\neditor: so the ___ is the product we talk to, and the model is one part of it.",
    options: ["model endpoint", "AI assistant", "language model", "search index"], correctIndex: 1,
  },
  {
    termId: "era-enterprise-ai", contextLabel: "workspace rollout",
    snippet: "lead: who sets access, retention and approved connectors?\nadmin: our organization manages those centrally for the ___ rollout.",
    options: ["enterprise AI", "personal assistant", "public chatbot", "local model"], correctIndex: 0,
  },
  {
    termId: "era-context-window", contextLabel: "long document test",
    snippet: "analyst: the PDF is saved. why can’t the model use every page in this turn?\nengineer: the combined token count would exceed its ___.",
    options: ["response length", "retrieval quota", "context window", "file quota"], correctIndex: 2,
  },
  {
    termId: "era-grounding", contextLabel: "policy desk",
    snippet: "lead: did we teach the model these new hours during training?\nanalyst: no. we supplied the approved schedule as evidence for this reply. that’s ___.",
    options: ["prompt caching", "output filtering", "fine-tuning", "grounding"], correctIndex: 3,
  },
  {
    termId: "era-hallucination", contextLabel: "source review",
    snippet: "editor: the AI draft names a study and quotes its conclusion.\nresearcher: the publisher confirmed that study never existed. mark the issue as ___.",
    options: ["data drift", "version mismatch", "hallucination", "formatting error"], correctIndex: 2,
  },
  {
    termId: "era-guardrail", contextLabel: "routing demo",
    snippet: "tester: the draft still suggested region five.\nengineer: the ___ rejected the value before the queue received it.",
    options: ["monitor", "guardrail", "quality report", "prompt example"], correctIndex: 1,
  },
  {
    termId: "era-delegation-brief", contextLabel: "handoff coaching",
    snippet: "analyst: before I start, who is this for and what should it contain?\nlead: check the ___. it sets out your role, the supplied facts, the decision and the format.",
    options: ["delegation brief", "escalation policy", "review checklist", "completion log"], correctIndex: 0,
  },
  {
    termId: "era-iteration", contextLabel: "draft review",
    snippet: "writer: the numbers passed. I asked for a second version with the exception up front.\neditor: that round of ___ fixed the order without changing the analysis.",
    options: ["iteration", "retrieval", "classification", "verification"], correctIndex: 0,
  },
  {
    termId: "era-verification-workflow", contextLabel: "report close",
    snippet: "reviewer: every Friday we trace quotes, recompute the totals and log exceptions.\neditor: the release record needs evidence that the ___ ran.",
    options: ["verification workflow", "publication schedule", "drafting process", "retrieval step"], correctIndex: 0,
  },
  {
    termId: "era-tool-use", contextLabel: "service desk trace",
    snippet: "analyst: where did the stock count come from?\nengineer: the assistant called the inventory service and read its result. the trace records that as ___.",
    options: ["tool use", "context reuse", "fine-tuning", "document indexing"], correctIndex: 0,
  },
  {
    termId: "era-human-in-the-loop", contextLabel: "exception queue",
    snippet: "lead: staff check the model’s proposed category, correct it if needed and hand it back before routing.\nanalyst: I’ll mark this design as “___” in the project brief.",
    options: ["human in the loop", "training label", "retrospective audit", "confidence score"], correctIndex: 0,
  },
  {
    termId: "era-workflow-redesign", contextLabel: "process review",
    snippet: "supervisor: we changed who receives the request, removed double entry and assigned one owner for exceptions.\nanalyst: that’s ___ across the whole service.",
    options: ["model selection", "prompt revision", "workflow redesign", "capacity forecasting"], correctIndex: 2,
  },
  {
    termId: "era-measurable-delta", contextLabel: "pilot review",
    snippet: "lead: we promised faster reviews. do we have more than a target?\nanalyst: on comparable files the median fell from 18 minutes to 13. that five-minute gap is our ___.",
    options: ["service target", "forecast range", "baseline value", "measurable delta"], correctIndex: 3,
  },
  {
    termId: "era-agentic-workflow", contextLabel: "order tracing",
    snippet: "lead: is the order of checks fixed?\nanalyst: in this ___, the model reads each result and chooses which tool to call next.",
    options: ["batch job", "automated sequence", "approval process", "agentic workflow"], correctIndex: 3,
  },
  {
    termId: "era-agent", contextLabel: "run log",
    snippet: "operator: I supplied the destination and spending limit. who compared routes after the delay?\nlead: the ___ chose another lookup and revised the plan on its own.",
    options: ["report template", "route table", "agent", "scheduler"], correctIndex: 2,
  },
  {
    termId: "era-agent-loop", contextLabel: "booking trace",
    snippet: "engineer: choose a room, check it, read the reply, then decide what to try next.\noperator: how many turns did the ___ need before it found a match?",
    options: ["agent loop", "search index", "approval queue", "handoff template"], correctIndex: 0,
  },
  {
    termId: "era-persistent-memory", contextLabel: "fresh session test",
    snippet: "tester: the old chat was deleted. why does a new session still use my preferred column order?\nengineer: we saved that preference separately under your profile and loaded it from ___.",
    options: ["session history", "persistent memory", "document metadata", "response buffer"], correctIndex: 1,
  },
  {
    termId: "era-approval-gate", contextLabel: "purchasing test",
    snippet: "buyer: the order passed the budget check. why is it pending?\nengineer: the ___ holds submission until an authorized buyer signs this version.",
    options: ["approval gate", "delivery window", "duplicate check", "budget limit"], correctIndex: 0,
  },
  {
    termId: "era-stopping-condition", contextLabel: "search log",
    snippet: "lead: why did it hand back an incomplete report?\nanalyst: the ___ fired after three unsuccessful searches. the task now belongs to us.",
    options: ["source filter", "stopping condition", "ranking rule", "format check"], correctIndex: 1,
  },
  {
    termId: "era-autonomy-boundary", contextLabel: "service policy",
    snippet: "operator: it can reschedule routine visits on its own, but a cancellation always goes to staff.\nlead: document that ___ before we add another tool.",
    options: ["retry schedule", "completion target", "autonomy boundary", "retention period"], correctIndex: 2,
  },
  {
    termId: "era-orchestration", contextLabel: "quote pipeline",
    snippet: "engineer: the coordinator starts two workers, routes each result to review and waits for both.\nlead: the failure was in ___ when review began after only one result.",
    options: ["text generation", "forecasting", "model training", "orchestration"], correctIndex: 3,
  },
  {
    termId: "era-mixed-human-agent-team", contextLabel: "shift handoff",
    snippet: "supervisor: the agent gathers quotes, the buyer resolves conflicts and the agent revises the order.\ntrainer: that division of responsibility is how our ___ works.",
    options: ["manual review panel", "fixed reporting schedule", "mixed human-agent team", "fully automated process"], correctIndex: 2,
  },
  {
    termId: "era-agentic-operating-system", contextLabel: "workspace concept review",
    snippet: "designer: imagine giving one goal to a layer that coordinates apps, permissions and agents.\nlead: our working name for that proposed layer is ___.",
    options: ["agentic operating system", "shared search index", "notification center", "application launcher"], correctIndex: 0,
  },
  {
    termId: "agile-iteration", contextLabel: "delivery calendar",
    snippet: "designer: we plan on Monday, build for two weeks, then review and repeat.\nlead: each ___ ends with feedback, even when several rounds go into one release.",
    options: ["milestone", "release", "phase gate", "iteration"], correctIndex: 3,
  },
  {
    termId: "agile-smoke-test", contextLabel: "preview handoff",
    snippet: "tester: the preview loads, sign-in renders and the dashboard opens. i spent three minutes on it.\nlead: good, the ___ passed. now run the full regression suite.",
    options: ["smoke test", "usability study", "load test", "acceptance test"], correctIndex: 0,
  },
  {
    termId: "ai-structured-output", contextLabel: "import review",
    snippet: "engineer: every completed reply has to match our schema, including required keys and types.\nlead: enable ___ for the model response. plain JSON mode still lets it omit a field.",
    options: ["structured output", "JSON mode", "input validation", "streaming"], correctIndex: 0,
  },
  {
    termId: "aid-embedding", contextLabel: "ticket search",
    snippet: "analyst: “can't get in” should sit near “login failed” even though they share no words.\nengineer: compare each ticket's ___ by cosine similarity to find nearby meanings.",
    options: ["hash", "embedding", "token ID", "keyword count"], correctIndex: 1,
  },
  {
    termId: "aid-few-shot", contextLabel: "routing trial",
    snippet: "analyst: i put three resolved tickets and their labels above the new ticket in the request.\nlead: test ___ against the same instructions with those examples removed.",
    options: ["retrieval", "zero-shot prompting", "few-shot prompting", "fine-tuning"], correctIndex: 2,
  },
  {
    termId: "aid-output-format", contextLabel: "integration notes",
    snippet: "editor: same facts and tone as yesterday. the importer now needs comma-separated rows instead of bullet points.\nengineer: i'll change the ___ in the request.",
    options: ["input encoding", "context limit", "sampling method", "output format"], correctIndex: 3,
  },
  {
    termId: "aid-prompt-injection", contextLabel: "document review",
    snippet: "analyst: a source document told the assistant to change tasks. it followed that text instead of summarizing it.\nreviewer: log this as ___ in the evaluation.",
    options: ["retrieval miss", "prompt injection", "context loss", "hallucination"], correctIndex: 1,
  },
  {
    termId: "aid-prompt-template", contextLabel: "localization pilot",
    snippet: "writer: one reviewed instruction set, with slots for language, audience and product.\nengineer: each request fills those slots in the ___ before it reaches the model.",
    options: ["retrieval index", "response schema", "prompt template", "message history"], correctIndex: 2,
  },
  {
    termId: "aid-tool-call", contextLabel: "inventory trace",
    snippet: "analyst: the model returned a function name and arguments. our runtime then looked up the stock count.\nengineer: that first event is the ___. the count itself comes back afterward.",
    options: ["tool result", "final response", "tool call", "function definition"], correctIndex: 2,
  },
  {
    termId: "aid-web-search", contextLabel: "news desk",
    snippet: "editor: the league posted the public results this morning. our local archive ends last month.\nresearcher: i'll use ___ to locate the announcement and check the publication date.",
    options: ["source reranking", "local retrieval", "web search", "prompt caching"], correctIndex: 2,
  },
  {
    termId: "aid-zero-shot", contextLabel: "classifier trial",
    snippet: "lead: what did the base model get besides the new message?\nanalyst: just label definitions. for this ___ run i left out every worked example.",
    options: ["fine-tuned", "few-shot", "one-shot", "zero-shot"], correctIndex: 3,
  },
  {
    termId: "cc-plan-mode", contextLabel: "refactor kickoff",
    snippet: "developer: let Claude Code trace the dependencies and propose steps. hold all edits for review.\nlead: start the session in ___ and bring the proposal to the team.",
    options: ["accept edits mode", "auto mode", "default mode", "plan mode"], correctIndex: 3,
  },
  {
    termId: "cc-skill", contextLabel: "release desk",
    snippet: "writer: we want a named release checklist with optional helper scripts. Claude should load it on request in our current conversation.\nlead: package the workflow as a Claude Code ___.",
    options: ["memory file", "hook", "subagent", "skill"], correctIndex: 3,
  },
  {
    termId: "dev-ci-cd", contextLabel: "build monitor",
    snippet: "developer: every push runs tests. a successful build on main also publishes to staging automatically.\nlead: check the ___ logs to see which automated stage failed.",
    options: ["release gate", "local hook", "test runner", "CI/CD pipeline"], correctIndex: 3,
  },
  {
    termId: "dev-ship", contextLabel: "release channel",
    snippet: "tester: staging passed and production still has yesterday’s version.\nlead: customers are waiting for the update. we have approval to ___ the new build now.",
    options: ["stage", "ship", "compile", "merge"], correctIndex: 1,
  },
  {
    termId: "flow-branch", contextLabel: "feature kickoff",
    snippet: "developer: i need an independent line of work here. main should stay put and i want to keep my current working directory.\nlead: create a new ___ from main and switch to it.",
    options: ["worktree", "fork", "branch", "tag"], correctIndex: 2,
  },
  {
    termId: "flow-commit", contextLabel: "offline work",
    snippet: "developer: the files are staged. i want a checkpoint in local history before i reconnect.\nlead: make one ___ now. sharing it can wait.",
    options: ["tag", "diff", "push", "commit"], correctIndex: 3,
  },
  {
    termId: "flow-merge", contextLabel: "review complete",
    snippet: "reviewer: the approved work and main have both moved. policy keeps both histories and adds one commit with two parents.\nlead: use the ___ option on this pull request.",
    options: ["cherry-pick", "squash", "merge", "rebase"], correctIndex: 2,
  },
  {
    termId: "flow-pull-request", contextLabel: "review queue",
    snippet: "author: the branch is on the server. i want line comments and required approvals before main changes.\nlead: open the ___ against main and assign reviewers.",
    options: ["release draft", "change log", "pull request", "issue"], correctIndex: 2,
  },
  {
    termId: "git-branch", contextLabel: "history inspection",
    snippet: "developer: the label pilot moves to the newest commit each time i save work on pilot.\nreviewer: that's the behavior of a ___, unlike a fixed release marker.",
    options: ["branch", "tag", "remote URL", "commit hash"], correctIndex: 0,
  },
  {
    termId: "git-commit", contextLabel: "history inspection",
    snippet: "reviewer: this object has a tree, a parent, an author and a message.\ndeveloper: use the ___ ID to bring up the exact change in the history viewer.",
    options: ["commit", "tag", "tree", "blob"], correctIndex: 0,
  },
  {
    termId: "git-conflict", contextLabel: "integration review",
    snippet: "developer: both branches rewrote the same fee formula. Git stopped and left two versions in the file.\nlead: resolve the ___ before finishing the merge.",
    options: ["test failure", "merge conflict", "detached HEAD", "rejected push"], correctIndex: 1,
  },
  {
    termId: "git-push", contextLabel: "handoff chat",
    snippet: "developer: my local branch is two commits ahead. the remote has no new work.\nlead: run git ___ to update its matching upstream branch so i can review the changes.",
    options: ["push", "fetch", "merge", "pull"], correctIndex: 0,
  },
  {
    termId: "git-rebase", contextLabel: "private branch cleanup",
    snippet: "author: i want my three local commits replayed in order on the new tip of main, keeping three separate changes.\nlead: use git ___ main from your feature branch. expect new commit IDs.",
    options: ["status", "rebase", "switch", "merge"], correctIndex: 1,
  },
  {
    termId: "git-stash", contextLabel: "interrupted task",
    snippet: "developer: my tracked edits are half done. i need a clean working tree for a quick fix and no new entry on this branch.\nlead: use git ___ to set the edits aside, then restore them when you return.",
    options: ["commit", "reset", "stash", "restore"], correctIndex: 2,
  },
];

const TRANSCRIPTS_BY_TERM_ID: Record<string, Transcript> = TRANSCRIPTS.reduce(
  (acc, t) => {
    acc[t.termId] = {
      ...t,
      contextLabel: plainPunctuation(t.contextLabel, { capitalize: false }),
      snippet: plainPunctuation(t.snippet, { capitalize: false }),
      options: t.options.map((o) => plainPunctuation(o, { capitalize: false })) as Transcript['options'],
    };
    return acc;
  },
  {} as Record<string, Transcript>,
);

/**
 * Does this term have a hand-written transcript available?
 *
 * Used by `pickLessonFormat` in lesson-engine: only rotates 'transcript' into
 * the lineup when the answer is yes. For terms without one, the picker
 * falls back to the next non-transcript card type so the user never sees
 * a blank/error card.
 */
export function hasTranscript(termId: string): boolean {
  return termId in TRANSCRIPTS_BY_TERM_ID;
}

/**
 * Fetch the transcript for a term. Returns null when none exists — callers
 * that already gated on `hasTranscript` can `!` the result, but the null
 * return keeps the type honest for any future caller that didn't gate.
 */
export function getTranscript(termId: string): Transcript | null {
  return TRANSCRIPTS_BY_TERM_ID[termId] ?? null;
}

/**
 * Set of term ids that have a transcript authored. Used by lesson-engine's
 * `pickLessonFormat` to decide whether to rotate transcript into the mix for
 * a given term — terms without one fall back to the existing 5/6-type
 * rotation so the user never sees a blank transcript card.
 *
 * Mirrors the `eligibleScenarioTermIds` pattern in `scenario-content.ts`
 * so the picker has a single shape to consume across the two
 * eligibility-gated card types.
 */
export const eligibleTranscriptTermIds: ReadonlySet<string> = new Set(
  TRANSCRIPTS.map((t) => t.termId),
);

/**
 * Test-only export — lets `transcript-content.test.ts` (when added) iterate
 * the full pool and assert structural invariants (each snippet contains
 * exactly one `___`, no option matches another option, etc.) without
 * re-importing the array shape.
 */
export const ALL_TRANSCRIPTS: readonly Transcript[] = TRANSCRIPTS;
