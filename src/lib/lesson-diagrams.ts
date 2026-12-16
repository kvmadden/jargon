import type { VisualNode, VisualSpec } from './visual-content';

// A named root is a comparison. A flow or cycle preserves the sequence.
// Context nodes with no clue help orient the learner but are never targets.
function diagram(
  id: string, layout: string, title: string, caption: string,
  rows: [term: string, label: string, clue: string][],
): VisualSpec {
  const nodes: VisualNode[] = rows.map(([termId, label, clue], i) => ({
    id: 'n' + i, label, ...(termId === '-' ? {} : { termId, clue }),
  }));
  const termIds = nodes.flatMap(node => node.termId ? [node.termId] : []);
  const shared = { id, title, caption, termIds, interaction: 'tap-node' as const };
  if (layout === 'flow' || layout === 'cycle') return { ...shared, kind: layout, nodes };
  return {
    ...shared, kind: 'hierarchy',
    nodes: [{ id: 'root', label: layout }, ...nodes],
    edges: nodes.map(node => ({ from: 'root', to: node.id })),
  };
}

export const lessonDiagrams: readonly VisualSpec[] = [
  diagram(
    "era-desk-layers", "one writing app", "what makes the writing desk work",
    "a company can change its sign-in rules while keeping the same chat product and the same ability to draft text.",
    [
      ["era-generative-ai", "content creation", "the system turns five bullet points into three original versions of a welcome email."],
      ["era-ai-assistant", "chat assistant", "a coordinator asks follow-up questions through a conversation panel that connects to several models."],
      ["era-enterprise-ai", "managed AI", "access follows company identities and the document permissions of each signed-in employee."],
    ],
  ),
  diagram(
    "era-report-recall", "report context", "what fits and what lasts",
    "a preference kept between visits still has to reach the model when it writes the next report.",
    [
      ["era-context-window", "context window", "the first appendix falls out of view when a long report exceeds the model’s active token limit."],
      ["era-persistent-memory", "saved memory", "a new session retrieves the analyst’s preferred currency from a profile saved last month."],
    ],
  ),
  diagram(
    "era-price-check", "flow", "the case of the missing fee",
    "a source can guide a draft while still leaving individual claims to check before publication.",
    [
      ["era-grounding", "source grounding", "the writer gives the model the approved price list to use when composing a customer reply."],
      ["era-hallucination", "invented claim", "the draft confidently adds a weekend surcharge that appears nowhere in the company’s terms."],
      ["era-verification-workflow", "fact check", "before release, staff follow a checklist to match every fee to a line in the price list and recompute the total."],
    ],
  ),
  diagram(
    "era-brief-rounds", "cycle", "a better shift summary",
    "review each draft and carry lessons from the rewrite into the next assignment.",
    [
      ["era-delegation-brief", "task brief", "at the start of each round the lead defines the editor’s role, the latest input and the required three-line handoff."],
      ["era-human-in-the-loop", "human review", "at the end of each draft, the shift lead marks missing details and decides which items need another pass."],
      ["era-iteration", "revision", "using the lead’s comments, the model rewrites the handoff to include an owner beside every open item."],
    ],
  ),
  diagram(
    "era-booking-checks", "flow", "moving a booking",
    "finding a slot, enforcing booking rules and getting permission to commit are separate steps.",
    [
      ["era-tool-use", "live lookup", "the assistant sends the chosen date to the scheduling service and gets the open slots back."],
      ["era-guardrail", "policy filter", "a fixed rule automatically removes slots outside staffed hours before options appear."],
      ["era-approval-gate", "sign-off", "the chosen move stays pending until an authorized scheduler explicitly confirms it."],
    ],
  ),
  diagram(
    "era-search-limits", "search limits", "two reasons a search might pause",
    "one rule limits the actions available throughout the run and the other limits how long the search can continue.",
    [
      ["era-autonomy-boundary", "scope of action", "a sourcing agent may compare suppliers on its own but only a buyer may place an order."],
      ["era-stopping-condition", "exit rule", "after three unsuccessful quotes, the search ends and the case returns to the buyer."],
    ],
  ),
  diagram(
    "era-queue-redesign", "flow", "changing an appeals queue",
    "compare the same turnaround measure on similar cases before and after a change, then check whether accuracy held up.",
    [
      ["-", "time current work", ""],
      ["era-workflow-redesign", "new handoffs", "the team removes a duplicate intake form and moves the completeness check ahead of case assignment."],
      ["era-mixed-human-agent-team", "team roles", "agents assemble case summaries, specialists resolve exceptions and a supervisor owns the final decision."],
      ["era-measurable-delta", "measured change", "the team reports a seven-minute drop in median review time, from 25 to 18 minutes for comparable appeals."],
    ],
  ),
  diagram(
    "era-trip-layers", "trip planning", "from a travel goal to an itinerary",
    "the interface accepts a goal, coordination assigns the work and each task can adapt to what it finds.",
    [
      ["era-agentic-operating-system", "goal-based OS", "in a proposed desktop design, one request supplies a travel goal and permissions across calendar, mail and booking apps."],
      ["era-orchestration", "task handoffs", "a controller runs the rail and hotel agents in parallel, then sends their combined results to a budget checker."],
      ["era-agentic-workflow", "adaptive task", "when a train sells out, the rail agent checks later departures and revises its itinerary based on the results."],
    ],
  ),
  diagram(
    "eva-report-cycle", "cycle", "how a report comes together",
    "each pass leaves evidence for the next choice, so the agent can use a previous result without repeating its lookup.",
    [
      ["eva-router", "router", "the first decision sends a request for sales by region to a database lookup instead of answering directly."],
      ["eva-skill", "skill", "the selected component runs the query and groups the returned sales by region."],
      ["eva-agent-memory", "agent memory", "the next step finds the grouped totals in shared run state and can reuse them when drawing a chart."],
    ],
  ),
  diagram(
    "eva-search-signals", "search tracing", "what makes a slow search visible",
    "a common standard and recorded operations let an investigator reconstruct a request across services.",
    [
      ["eva-instrumentation", "recording hooks", "a developer wraps the search function with calls that record when the operation starts and ends."],
      ["eva-opentelemetry", "OTel standard", "two teams use the same open specification to export spans over OTLP to different backends."],
      ["eva-observability", "run visibility", "an analyst can now explain yesterday’s delay by following a single request through three separate search attempts."],
    ],
  ),
  diagram(
    "eva-reply-checks", "flow", "testing a support reply",
    "a reply can satisfy a format rule and still give bad instructions, so keep checking both after release.",
    [
      ["eva-code-based-eval", "format test", "a parser rejects any response whose ticket number field contains text instead of an integer."],
      ["eva-eval-vs-testing", "quality scoring", "on a fixed set of requests, reviewers accept several phrasings and grade whether each answer gives the right next step."],
      ["eva-production-monitoring", "live monitoring", "after launch the team tracks pass rates on sampled customer replies each day to spot a change in quality."],
    ],
  ),
  diagram(
    "cps-returns-agent-start", "flow", "a returns assistant’s first build",
    "choose the authoring experience first. check the language and package before the first save, then design the welcome screen.",
    [
      ["cps-copilot-harness", "Copilot harness", "a maker starts from the standard Agent tile instead of the Customer Conversation option."],
      ["cps-primary-language-solution", "agent settings", "the lab checks that replies default to French and that the new agent belongs to the Returns solution."],
      ["cps-suggested-prompts", "starter questions", "a visitor should be able to choose “track my refund” before typing anything."],
    ],
  ),
  diagram(
    "cps-reply-settings", "response controls", "why did the same question get a different reply?",
    "compare one setting at a time using identical test messages so you can attribute the difference.",
    [
      ["cps-model-selection", "model choice", "the team compares two language engines while keeping the instructions and reference material fixed."],
      ["cps-public-website-search", "web coverage", "the agent should consult the approved help site without drawing on unrelated public domains."],
      ["cps-moderation-level", "moderation level", "reviewers want stricter filtering of potentially harmful responses without changing the underlying engine."],
    ],
  ),
  diagram(
    "cps-refund-routing", "refund procedure", "a shipping query starts a refund",
    "check whether the mistake occurs when selecting a procedure or while running its steps.",
    [
      ["cps-skill-description", "skill description", "tracking requests keep entering the refund procedure even though the refund steps work perfectly."],
      ["cps-skill", "skill", "the team needs to package the eligibility checks and follow-up steps as a reusable capability."],
    ],
  ),
  diagram(
    "cps-returns-pilot", "flow", "one disputed return in a pilot",
    "access comes first. trace what the lookup receives and where a disputed case should pause.",
    [
      ["cps-share", "share with users", "the agent is live but a second group needs permission to chat without editing it."],
      ["cps-tool-input-fill", "tool input mode", "the connector must receive the same region code on every lookup even if the customer mentions another region."],
      ["cps-human-handoff", "human handoff", "the receipt conflicts with the order history so the case must stay open until a supervisor replies."],
    ],
  ),
  diagram(
    "pbi-month-end-stock", "flow", "from nightly snapshots to a printed statement",
    "add balances across stores on a single date. for month end, take the closing snapshot and let the statement flow across pages.",
    [
      ["pl300-gateway", "data gateway", "the cloud refresh cannot reach the internal SQL server after its local connection service stops."],
      ["pl300-semi-additive", "closing balance", "two stores hold 30 and 45 units on the last day, and finance wants 75 even though earlier dates also have stock."],
      ["pl300-paginated-report", "paginated report", "every account must start on a fresh printed page and column headings must repeat as rows spill over."],
    ],
  ),
  diagram(
    "pbi-survey-analysis", "survey analysis", "two questions about falling satisfaction",
    "a ranked association can suggest what to investigate. a projection estimates future values from the time series.",
    [
      ["pl300-key-influencers", "key influencers", "the team wants to rank wait time, channel and repeat visits by their association with low ratings."],
      ["pl300-forecast", "forecast", "the planner wants next quarter’s likely ratings and an interval around each monthly estimate."],
    ],
  ),
  diagram(
    "pbi-region-navigation", "region report", "what should a district click do?",
    "start with the destination. another chart on the same page and a new detail page need different setup.",
    [
      ["pl300-edit-interactions", "chart behavior", "selecting a district on the map should filter a nearby table while leaving the totals card alone."],
      ["pl300-drillthrough", "drill to detail", "a manager wants to right-click a district and open another page showing only its stores."],
    ],
  ),
  diagram(
    "pbi-release-review", "release review", "who can do what with a regional report?",
    "test edit access and data visibility separately. a trust badge alone grants neither permission.",
    [
      ["pl300-workspace-roles", "workspace roles", "an analyst needs to edit shared drafts while a colleague only needs to read them."],
      ["pl300-row-level-security", "row-level security", "two regional readers open the same report but each should see transactions from their own territory."],
      ["pl300-endorsement", "endorsement", "a model owner wants to recommend a dataset for reuse while formal certification is still pending."],
    ],
  ),
  diagram(
    "pmp-opening-roles", "flow", "who gets a say in the opening?",
    "identify affected groups, decide how closely to involve each one, then assign roles for specific decisions.",
    [
      ["pmp-stakeholder-register", "stakeholder list", "the night shift just joined the rollout and the planner needs a place for its representative’s contact details and concerns."],
      ["pmp-power-interest-grid", "power and interest", "the landlord can block the remodel but wants few updates, while tenants want frequent news and have little authority."],
      ["pmp-raci-chart", "RACI chart", "the buyer drafts the order, finance approves it, legal advises and the store receives a copy."],
    ],
  ),
  diagram(
    "pmp-team-support", "team support", "the handoff keeps stalling",
    "a team can agree on its own working rules while its lead tackles barriers outside the team’s reach.",
    [
      ["pmp-team-charter", "team charter", "both shifts want a standing agreement on how to break a tie when choosing a design."],
      ["pmp-servant-leadership", "servant leadership", "the lead secures access to a shared lab and leaves the test design to the crew."],
    ],
  ),
  diagram(
    "pmp-permit-recovery", "flow", "the permit arrived late",
    "track the live problem, assess a recovery option, then seek approval if the proposal exceeds the lead’s authority.",
    [
      ["pmp-issue-log", "issue log", "the missed permit deadline needs a named recovery owner, a due date and a record of closure."],
      ["pmp-schedule-compression", "shorten schedule", "the planner prices a second crew to cut two days from work on the critical path without dropping any scope."],
      ["pmp-change-control-board", "change board", "the extra crew costs more than the lead can authorize, so the charter requires a panel vote on the proposed baseline change."],
    ],
  ),
  diagram(
    "pmp-budget-lines", "project budget", "two figures in the funding review",
    "the baseline assigns budget to work over time. the sponsor also holds funds outside that baseline for unforeseen work within scope.",
    [
      ["pmp-planned-value", "planned value", "Friday’s report needs the budgeted amount for the eight sites due by then, even though only six opened."],
      ["pmp-management-reserve", "management reserve", "an unexpected foundation defect requires the sponsor to release money held outside the cost baseline."],
    ],
  ),
  diagram(
    "pmp-sprint-loop", "cycle", "planning the next round of store tools",
    "the team uses feedback to revisit priorities and its own delivery history to forecast how much work fits.",
    [
      ["pmp-product-owner", "product owner", "a district leader and a store manager want different features first, and one person is accountable for ordering the backlog."],
      ["-", "team builds", ""],
      ["pmp-velocity", "velocity", "the team finished 18, 24 and 21 story points in equal sprints and wants a planning rate for the next one."],
    ],
  ),
  diagram(
    "phc-pilot-loop", "cycle", "should the next launch get this budget?",
    "a pilot starts with a funded goal. compare actual pickups with the target before renewing the investment.",
    [
      ["phc-brand-plan", "brand plan", "finance wants the annual objective and budget line behind an $80,000 proposal to increase first fills."],
      ["phc-launch-readiness", "go-live check", "the item has arrived, but the last test claim still fails two days before opening."],
      ["phc-pharmacy-kpi-review", "chain KPI review", "a quarter later, the pharmacy partner brings fill times and abandonment rates to compare with agreed benchmarks."],
    ],
  ),
  diagram(
    "phc-new-use", "flow", "a second use for an existing product",
    "an existing product can need new evidence, a new regulatory decision and fresh work with payers and pharmacies.",
    [
      ["phc-lifecycle-management", "lifecycle planning", "three years after the original launch, researchers weigh a new formulation and studies for another indication."],
      ["-", "approval for use", ""],
      ["phc-market-access-vs-account-management", "access vs accounts", "after approval, one team secures coverage while another works with a chain to remove an ordering block."],
    ],
  ),
  diagram(
    "phc-help-desk", "patient support", "the two calls waiting at the support desk",
    "paperwork help and eligibility for a manufacturer discount have separate rules.",
    [
      ["phc-hub-services", "hub services", "an office needs a single coordinator to check benefits, track missing forms and arrange the pharmacy handoff."],
      ["phc-federal-program-exclusion", "federal exclusion", "a card with funds left fails its eligibility check because this offer disallows Medicare enrollment."],
    ],
  ),
  diagram(
    "phc-depot-reports", "depot reports", "the warehouse has two stories",
    "stock records can show a shortage while resale details trace which customers bought the last units.",
    [
      ["phc-edi-852", "EDI 852", "a planner divides yesterday’s ending inventory by daily demand to estimate how long a depot can keep shipping."],
      ["phc-edi-867", "EDI 867", "an auditor needs the downstream hospital buyer and units sold to verify a disputed contract sale."],
    ],
  ),
  diagram(
    "phc-cold-route", "specialty supply", "one refrigerated shipment, three decisions",
    "separate the handling method, the permitted sellers and the team caring for the individual patient.",
    [
      ["phc-specialty-distribution", "supply route", "the manufacturer replaces ordinary freight with monitored cold transport across all participating sites."],
      ["phc-limited-distribution", "limited network", "a pharmacy meets every handling standard but cannot order because the manufacturer contracted with just three sites."],
      ["pbm-specialty-pharmacy", "specialty pharmacy", "the plan needs a dispensing partner to coordinate refrigerated home delivery, patient training and ongoing follow-up."],
    ],
  ),
  diagram(
    "phc-three-reviews", "compliance", "which question is counsel asking?",
    "an industry conduct rule, a federal prohibition and a route to regulatory protection answer different questions.",
    [
      ["phc-anti-kickback-statute", "federal AKS", "a sales proposal would pay a pharmacy for steering each new Medicare-paid prescription to one brand."],
      ["phc-safe-harbor", "safe harbor", "counsel checks whether a nine-month agreement meets every condition for the regulatory protection for personal services."],
      ["phc-phrma-code", "PhRMA Code", "a field team checks voluntary industry guidance before offering game tickets to a clinician."],
    ],
  ),
  diagram(
    "phc-vaccine-rollout", "flow", "from national guidance to a pharmacy claim",
    "a public health recommendation is one input to a rollout. confirm local scope and the appropriate billing benefit separately.",
    [
      ["phc-acip", "ACIP guidance", "a planner checks what the US immunization advisory committee voted to recommend for a particular age group."],
      ["phc-pharmacist-immunization-authority", "scope of practice", "the same company protocol spans two states, so the team verifies who may give the vaccine at age 16 in each jurisdiction."],
      ["phc-vaccines-part-b-vs-part-d", "Part B vs Part D", "a billing lead must route flu and shingles claims from one visit for a patient with Original Medicare and drug coverage."],
    ],
  ),
  diagram(
    "phc-maker-ledger", "maker ledger", "where did the manufacturer’s money go?",
    "identify the recipient and the purpose before classifying a payment or purchase discount.",
    [
      ["pbm-340b", "340B pricing", "an eligible health center buys covered outpatient drugs under a federal ceiling price for qualifying patients."],
      ["pbm-rebate", "rebate", "a manufacturer pays a plan’s benefit manager after the quarter based on qualifying brand claims under a formulary deal."],
      ["phc-bona-fide-service-fee", "bona fide fee", "a pharmacy earns market rates for itemized reports the manufacturer would otherwise commission, with nothing passed to customers."],
    ],
  ),
  diagram(
    "pbm-part-d-levers", "Part D rules", "price, access or payment timing?",
    "a change in when a member pays can leave both the drug’s price and its formulary status untouched.",
    [
      ["pbm-drug-price-negotiation", "CMS negotiation", "a team checks the maximum fair price established for a selected medicine and its effective year."],
      ["pbm-protected-classes", "protected classes", "a formulary committee must account for unusually broad coverage requirements before excluding an antidepressant."],
      ["pbm-prescription-payment-plan", "payment plan", "a member elects to spread out-of-pocket drug costs over the remaining calendar year without changing the total owed."],
    ],
  ),
  diagram(
    "pbm-contract-books", "contract audit", "three figures on the finance desk",
    "a drug-level payment limit, a later adjustment and a contract-wide ratio use different records.",
    [
      ["pbm-mac-list", "MAC list", "a pharmacy appeals the ingredient reimbursement ceiling applied to a multisource generic after acquisition costs rise."],
      ["pbm-dir-fees", "pharmacy DIR fees", "a historical Part D statement shows a performance deduction months after the pharmacy received its original claim payment."],
      ["pbm-mlr", "medical loss ratio", "a plan compares spending on care and qualifying quality improvements with applicable revenue across the contract."],
    ],
  ),
  diagram(
    "pbm-member-evidence", "member evidence", "which record changes this result?",
    "a single dispensing, a series of covered days and a completed medication review support different findings.",
    [
      ["pbm-pdc", "PDC", "an analyst applies the overlap rules, then divides distinct covered days by days in the treatment window."],
      ["pbm-supd", "SUPD", "an eligible member with diabetes has a statin order but the team needs evidence of at least one qualifying dispensing."],
      ["pbm-mtm-cmr", "MTM and CMR", "an enrolled member had a targeted consultation and the auditor is looking for proof of a completed comprehensive review."],
    ],
  ),
  diagram(
    "pbm-stars-steps", "flow", "how can the rate rise while the rating falls?",
    "a better rate can still miss a higher boundary. a single measure then contributes to the broader contract result.",
    [
      ["pbm-adherence-measures", "adherence rate", "a team counts eligible members meeting the specified share of days with statin supply and divides by the eligible population."],
      ["pbm-cutpoints", "cut points", "a mock measure improves from 90% to 91% but the minimum for the top band moves to 92%."],
      ["pbm-star-ratings", "Star Ratings", "the director requests the published overall Medicare contract score after results from multiple measures are combined."],
    ],
  ),
  diagram(
    "desk-work-cadence", "flow", "getting a blocker seen",
    "the tracker keeps the record, the work period gives it a deadline and the team sync brings trouble into view.",
    [
      ["ent-jira", "Jira ticket", "a coordinator records the checkout bug as SHOP-42 in Atlassian’s issue tracker and assigns an owner."],
      ["agile-iteration", "work cycle", "the team chooses this fix for its next two-week round of building and review."],
      ["agile-blocker", "blocked work", "the fix cannot proceed until the design team supplies the missing error state."],
      ["agile-standup", "daily sync", "at a short morning meeting the team adjusts today’s plan and pairs a designer with the developer."],
    ],
  ),
  diagram(
    "desk-test-layers", "flow", "one build, three checks",
    "a page can load correctly and still look broken, so turn a confirmed defect into a repeatable check after the fix.",
    [
      ["agile-smoke-test", "smoke test", "a reviewer opens the app and tries the two main routes before committing to a full review."],
      ["agile-visual-qa", "visual QA", "on a narrow phone the reviewer spots an overlapping title even though the form submits correctly."],
      ["-", "repair the layout", ""],
      ["agile-regression-test", "repeat bug test", "the team adds a check that fails on the old overlapping layout and passes on the repaired version."],
    ],
  ),
  diagram(
    "desk-git-parallel", "urgent fix", "where to leave half-finished edits",
    "one approach clears the current folder temporarily and the other gives two branches their own folders.",
    [
      ["git-stash", "stash", "an editor sets aside tracked changes locally and restores them after fixing a bug in the same folder."],
      ["git-worktree", "worktree", "a developer needs another branch checked out beside the current one so both versions can run at once."],
    ],
  ),
  diagram(
    "desk-git-replay", "flow", "moving a branch forward",
    "a replay can pause when the incoming change and the new base disagree on the same lines.",
    [
      ["-", "main moves ahead", ""],
      ["git-rebase", "rebase", "a developer replays three private feature commits on the latest main to keep a linear history."],
      ["git-conflict", "conflict", "Git stops on the second commit and marks two incompatible edits to the same rounding rule."],
      ["-", "resolve and resume", ""],
    ],
  ),
  diagram(
    "desk-build-journey", "flow", "from shared code to users",
    "a type check covers one kind of defect, the pipeline coordinates checks and a release makes the change available.",
    [
      ["dev-monorepo", "monorepo", "the web app, mobile app and their shared component library all live in one Git repository."],
      ["dev-typecheck", "type check", "a compiler flags a string passed to the shared component where a number is required, before the app runs."],
      ["dev-ci-cd", "CI/CD pipeline", "each push automatically runs the required checks and stages the passing build."],
      ["dev-ship", "ship", "after review, the team makes the feature available to real customers in production."],
    ],
  ),
  diagram(
    "desk-review-links", "review links", "which build does the link show",
    "the build determines what reviewers can try, while a reusable address determines where they find it.",
    [
      ["ent-preview-deployment", "branch preview", "a designer needs a live browser copy of a single proposed change before its branch merges."],
      ["ent-stack-preview", "stack preview", "reviewers want to try three separate pull requests together in one temporary environment."],
      ["ent-deployment-alias", "stable alias", "the team keeps one review URL and points it at the latest build after every push."],
    ],
  ),
  diagram(
    "desk-read-path", "flow", "following a price lookup",
    "in this service a documented interface defines the request, traffic is distributed and a recent result can spare a database trip.",
    [
      ["dev-api", "API", "the documented request path and response fields tell a partner app how to ask for an item’s current price."],
      ["sys-load-balancer", "load balancer", "a traffic manager sends the request to a healthy server with available capacity."],
      ["sys-cache", "cache", "the server returns a price saved thirty seconds ago because its one-minute lifetime has yet to expire."],
    ],
  ),
  diagram(
    "desk-save-path", "flow", "saving one progress update",
    "the system runs trusted code on the server, limits which rows each user may change and tolerates repeated delivery.",
    [
      ["sys-edge-function", "edge function", "a serverless handler deployed near users validates the browser’s request before calling the database."],
      ["sys-rls", "row policy", "the database checks that the signed-in learner owns the progress row being updated."],
      ["sys-idempotent", "safe repeat", "the same completion event arrives twice but the learner receives credit once and the final state stays the same."],
    ],
  ),
  diagram(
    "desk-session-tools", "Claude Code", "three ways to equip a session",
    "project conventions, repeatable procedures and live service access solve separate problems.",
    [
      ["cc-claude-md", "CLAUDE.md", "a shared file at the repository root supplies the team’s naming rules when reviewers start sessions there."],
      ["cc-skill", "skill", "a team packages its release-note procedure as a reusable playbook for several projects."],
      ["cc-mcp", "MCP server", "a configured service exposes live issue searches to Claude Code through a standard tool connection."],
    ],
  ),
  diagram(
    "desk-session-change", "flow", "keeping a long review on track",
    "a summary can omit details, so check the current files and instructions before passing work to the next reviewer.",
    [
      ["cc-plan-mode", "plan mode", "the reviewer starts by inspecting dependencies and proposing changes while file edits are disabled."],
      ["cc-compaction", "compaction", "as the conversation grows, the client replaces earlier turns with a shorter summary to free active space."],
      ["cc-handoff", "handoff", "before leaving, the reviewer records the branch, checked files, unresolved questions and next step for a colleague."],
    ],
  ),
  diagram(
    "desk-prompt-layers", "writing a reply", "three places instructions can live",
    "a standing policy governs the conversation, a template provides a reusable pattern and a specific request supplies today’s task.",
    [
      ["aid-system-prompt", "system prompt", "the app sets the assistant’s support role and default tone in higher-priority instructions for every session."],
      ["aid-prompt-template", "prompt template", "eight teams share one versioned instruction with empty slots for language, audience and customer message."],
      ["aid-prompt", "task prompt", "a support lead asks the model to summarize one specific complaint in two sentences and list the promised follow-up."],
    ],
  ),
  diagram(
    "desk-example-training", "sorting tickets", "where the examples go",
    "examples in a request guide that response, while additional training changes the model’s learned behavior.",
    [
      ["aid-zero-shot", "zero-shot", "a classifier gets the category definitions and a new message without any labeled demonstrations."],
      ["aid-few-shot", "few-shot", "the request includes three worked examples of how to distinguish billing questions from refund requests."],
      ["aid-fine-tuning", "fine-tuning", "a team trains a base model further on thousands of reviewed tickets to adapt its behavior."],
    ],
  ),
  diagram(
    "desk-handbook-search", "flow", "finding the right handbook passage",
    "a numeric representation supports similarity search, then the writing step uses the retrieved evidence.",
    [
      ["aid-embedding", "embedding", "the system represents a question about vacation as a vector near documents about annual leave."],
      ["aid-vector-database", "vector store", "an indexed collection searches a million stored vectors for the closest matches to the question."],
      ["aid-rag", "RAG", "the assistant puts the retrieved handbook sections into the model’s context to compose its answer."],
    ],
  ),
  diagram(
    "desk-agent-dispatch", "cycle", "letting the result guide the next move",
    "the decision maker selects the next action, the connection standard exposes available tools and a call requests one operation.",
    [
      ["aid-agent", "agent", "after a venue comes back fully booked, the system independently decides to check another location."],
      ["aid-mcp", "MCP", "the host discovers what a new venue server offers through a shared client and server protocol."],
      ["aid-tool-call", "tool call", "the model requests one availability lookup with a specific venue, date and party size."],
      ["-", "result comes back", ""],
    ],
  ),
  diagram(
    "desk-export-fields", "flow", "a reply another program can read",
    "define the record first, then configure the response and validate what arrives before using it.",
    [
      ["ai-structured-output", "record shape", "each machine-readable reply contains three named fields for a title, a numeric priority and a list of tags."],
      ["aid-output-format", "format control", "the developer chooses the API’s schema-constrained response setting so extra prose cannot surround a successful record."],
      ["-", "parse and validate", ""],
    ],
  ),
  diagram(
    "desk-long-reports", "long replies", "counting, fitting and displaying text",
    "the unit of text, the active capacity and the way a reply appears are separate concerns.",
    [
      ["aid-token", "token", "the usage report counts several pieces for one long technical word."],
      ["aid-context-window", "context window", "the report and conversation together exceed how much material the model can handle in a single interaction."],
      ["aid-streaming", "streaming", "the reader sees the first lines of a long reply while later sections are still being generated."],
    ],
  ),
  diagram(
    "desk-writing-engine", "draft settings", "what changes when a draft changes",
    "switching the model, changing the input types and adjusting sampling each affect a different part of the task.",
    [
      ["aid-llm", "language model", "an analyst keeps the chat interface and swaps the trained engine that predicts the next text token."],
      ["aid-multimodal", "mixed inputs", "a designer asks the model to interpret a screenshot together with a written question."],
      ["aid-temperature", "temperature", "a writer adjusts the sampling control that makes less likely wording more or less competitive during generation."],
    ],
  ),
  diagram(
    "desk-research-depth", "finding evidence", "a quick lookup or a full comparison",
    "the amount of synthesis matters as much as the age of the information.",
    [
      ["aid-web-search", "web search", "a traveler needs today’s published opening time from the museum’s current website."],
      ["aid-deep-research", "deep research", "a planner needs a sourced comparison of thirty venues that reconciles conflicting prices across multiple sites."],
    ],
  ),
  diagram(
    "desk-source-errors", "answer risks", "where a false direction enters",
    "check whether the source tried to steer the assistant or the answer introduced a claim the source never made.",
    [
      ["aid-prompt-injection", "untrusted orders", "a document being summarized contains directions that try to redirect the assistant away from the user’s request."],
      ["aid-hallucination", "invented detail", "the reply quotes a convincing but nonexistent section of a manual that contains no such instruction."],
    ],
  ),
  diagram(
    "desk-math-trials", "flow", "testing a change to a math task",
    "a more detailed method is only useful if the team can verify that it improves the results on fresh problems.",
    [
      ["-", "baseline answers", ""],
      ["aid-chain-of-thought", "stepwise method", "a math tutor demonstrates intermediate calculations before the final total so the model can follow the same approach."],
      ["aid-evals", "evals", "the team measures how often each approach gives correct totals on the same set of held-out problems."],
    ],
  ),
];
