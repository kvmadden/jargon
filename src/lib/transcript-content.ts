// transcript-content.ts — POC content pool for the "transcript" quiz card.
//
// The transcript card tests REAL-WORLD RECOGNITION: show the user a 2-4 line
// snippet of an actual-feeling AI/dev conversation (slack DM, terminal log,
// PR review, error dump), blank one term, MC for which term fills the blank.
// This ties into jargon's "spotted in the wild" loop — the muscle of seeing
// jargon used naturally and clocking what it means.
//
// Operating principle (Kevin's words): "above all else, do not lie. do not
// hallucinate. teach accurate knowledge." Every claim in every snippet here
// must be defensibly true. A reader who works in the field should NOT spot
// an invented Anthropic feature, an invented OpenAI behavior, a fake stat,
// or a "could-be-multiple" blank.
//
// Stage A: hand-written, baked into source. Stage B (post-spec) moves these
// into a `transcripts` table on the term row (or a sidecar table) and lets
// the ingestion pipeline generate + verify them like the rest of the term
// content. The shape here is the wire shape — when the table lands, the
// payload structure stays the same so the card component doesn't change.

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

// ─── content pool ────────────────────────────────────────────────────────────
//
// Five hand-written transcripts covering high-frequency-in-the-wild AI terms.
// Each picked to be (a) plausible voice, (b) factually accurate, and
// (c) unambiguously fillable by exactly one of the four options.
//
// Distractor selection rule: the three wrong options are TERMS THE USER
// COULD PLAUSIBLY KNOW (not invented words and not from a totally different
// domain). The discrimination has to come from understanding the term's
// MEANING in context, not from "which of these is real."

const TRANSCRIPTS: Transcript[] = [
  // ─── aid-context-window ───────────────────────────────────────────────────
  // Real claim: Gemini 2.x's context window is in the 1M-2M token range,
  // significantly larger than Claude's 200K and GPT-4's 128K. Practitioners
  // routinely switch tools for very long documents. The blank cannot be
  // "temperature" (sampling parameter, not a length constraint), "system
  // prompt" (per-request instructions, not what cuts a long doc off), or
  // "token cap" (not a real product term — informal at best, and the
  // standard term is "context window").
  {
    termId: 'aid-context-window',
    contextLabel: 'slack #eng — late afternoon',
    snippet:
      'maya: tried to get claude to summarize the whole 200-page filing\n' +
      'maya: it cut off halfway. think we hit the ___ limit\n' +
      'rohan: yeah, gemini handles the longer ones. switch tools for that one',
    options: ['context window', 'temperature', 'token cap', 'system prompt'],
    correctIndex: 0,
  },

  // ─── aid-rag ──────────────────────────────────────────────────────────────
  // Real claim: RAG (retrieval-augmented generation) is the standard pattern
  // for grounding a model's answers in your own documents — embed the docs,
  // retrieve the most relevant chunks at query time, stuff them into the
  // prompt. "Just paste the whole handbook every time" hits context-window
  // limits + costs scale linearly with prompt size, which is exactly why
  // teams reach for RAG. Distractors: "fine-tuning" is the OTHER common
  // approach (and a real debate — RAG vs fine-tune), but fine-tuning bakes
  // knowledge into model weights via training, which doesn't match "pulling
  // the right doc into context." "Prompt chaining" is multi-step LLM calls.
  // "Vector search" is a COMPONENT of RAG, but RAG is the named pattern;
  // "vector search" alone wouldn't include the generation step.
  {
    termId: 'aid-rag',
    contextLabel: 'product slack — planning the support bot',
    snippet:
      'dev: do we just paste the whole handbook into every prompt?\n' +
      'lead: that hits the context limit and costs a fortune. we want ___\n' +
      'lead: index the handbook, pull the relevant section per question, then answer',
    options: ['rag', 'fine-tuning', 'prompt chaining', 'vector search'],
    correctIndex: 0,
  },

  // ─── aid-fine-tuning ──────────────────────────────────────────────────────
  // Real claim: fine-tuning is the training-based approach to specializing
  // a model. You pay to train on a curated dataset of input/output examples
  // and the model adjusts its weights. OpenAI offers it on several models;
  // it's generally the right call when you need consistent style/format the
  // base model won't reliably produce from prompting alone. Distractors:
  // "few-shot prompting" is the prompt-only alternative (cheaper, no
  // training), "RAG" is for grounding in retrieved facts (not style), and
  // "distillation" is teacher-student model compression (different goal).
  // The dollar amount + "training set" + "thousand examples" is the giveaway
  // for fine-tuning specifically.
  {
    termId: 'aid-fine-tuning',
    contextLabel: 'slack #ml — tuesday morning',
    snippet:
      'priya: we keep telling the model to write in our brand voice but it drifts\n' +
      'priya: thinking we ___ on a thousand of our edited replies\n' +
      'sam: openai supports it. budget will be a few hundred bucks for the training run',
    options: ['fine-tune', 'few-shot prompt', 'rag-ify', 'distill'],
    correctIndex: 0,
  },

  // ─── aid-llm ──────────────────────────────────────────────────────────────
  // Real claim: "LLM" is the generic category — GPT, Claude, Gemini, Llama,
  // Mistral all are LLMs. When someone says "swap the LLM behind the agent"
  // they mean the underlying model the agent calls. Distractors are
  // adjacent but wrong: "API" is the interface, not the thing behind the
  // agent. "Vector store" is RAG infrastructure, not the reasoning engine.
  // "Tokenizer" is the text→tokens pre-processor, not what generates the
  // response. The "swap to claude / gpt / gemini" line forces the right
  // pick — only LLM names get swapped that way.
  {
    termId: 'aid-llm',
    contextLabel: 'standup notes — thursday',
    snippet:
      'eli: the agent is solid but the reasoning feels weak on edge cases\n' +
      'eli: easiest experiment is to swap the ___ behind it — try claude, gpt, gemini\n' +
      'mira: keep the prompts the same so we can compare apples-to-apples',
    options: ['llm', 'api', 'vector store', 'tokenizer'],
    correctIndex: 0,
  },

  // ─── aid-system-prompt ────────────────────────────────────────────────────
  // Real claim: the system prompt is the persistent up-front instruction
  // that shapes a model's behavior across a conversation — voice, format,
  // refusal rules, role definition. In claude code it's the CLAUDE.md file;
  // in the api it's the `system` field. Editing it is the standard knob
  // when an assistant is "drifting back to" a default behavior — that's
  // what system prompts are FOR. Distractors: "user prompt" is the per-
  // turn message, "context window" is the size limit (wrong frame), and
  // "few-shot example" is in-context examples within a turn (closer, but
  // not "the up-front instructions" — those examples live INSIDE the
  // system or user prompt, not as a separate type).
  {
    termId: 'aid-system-prompt',
    contextLabel: 'pr review — assistant changes',
    snippet:
      "reviewer: the assistant keeps reverting to bullet points even when we ask for prose\n" +
      "author: i'll tighten the ___ — add a line about preferring full paragraphs by default\n" +
      "reviewer: makes sense. that's the right place for a default like that",
    options: ['system prompt', 'user prompt', 'context window', 'few-shot example'],
    correctIndex: 0,
  },

  // ─── aid-token ────────────────────────────────────────────────────────────
  // Real claim: anthropic + openai bill per-token (input and output rates
  // listed separately on every pricing page). A token is roughly 0.75 of
  // an english word; the unit pricing is the literal line item on the
  // invoice. Distractors: "request" is wrong because a 100k-input call and
  // a 1k-input call get charged radically differently — billing is NOT
  // flat per-call. "Character" is wrong (the unit is tokens, not chars).
  // "Word" is wrong same reason — "0.75 of a word" is the rough conversion
  // BECAUSE the unit isn't words. The "input/output rate" detail forces
  // the right pick — only tokens have that asymmetric pricing structure.
  {
    termId: 'aid-token',
    contextLabel: 'slack #finance — month-end',
    snippet:
      'maya: anthropic bill jumped 3x this month\n' +
      'sam: we 10x-ed the prompt size when we added rag context\n' +
      'sam: each ___ is billed, input and output have different rates — so longer prompts hit hard',
    options: ['token', 'request', 'character', 'word'],
    correctIndex: 0,
  },

  // ─── aid-prompt ───────────────────────────────────────────────────────────
  // Real claim: prompt iteration / prompt engineering is the standard
  // workflow when output quality is off — change the wording, add
  // examples, restructure the instruction, retest. The "rewrote it three
  // times this morning" + "what we ask the model" pattern is unmistakable.
  // Distractors: "model" is wrong because swapping the model is a
  // different lever (heavier, slower iteration loop). "Dataset" is for
  // training/fine-tuning. "Function" is for tool-use schemas. The phrase
  // "what we ask" + iterative rewriting in a morning maps to prompt only.
  {
    termId: 'aid-prompt',
    contextLabel: 'slack #ai-team — wednesday',
    snippet:
      "rohan: the summaries are still missing the action items\n" +
      "priya: rewrote the ___ three times this morning. adding an explicit 'list every action item' line helped\n" +
      "rohan: nice. iterating on what we ask the model is faster than swapping the model itself",
    options: ['prompt', 'model', 'dataset', 'function'],
    correctIndex: 0,
  },

  // ─── aid-agent ────────────────────────────────────────────────────────────
  // Real claim: an agent is an llm-driven loop that picks tools, calls
  // them, reads the results, and decides the next step toward a goal —
  // the defining property is autonomous tool-use in a loop, not just a
  // single llm call. Searching docs, drafting, then posting to a ticket
  // is exactly that pattern. Distractors: "chatbot" is single-turn
  // conversational, no tool loop. "pipeline" is a fixed deterministic
  // sequence (the model doesn't decide steps). "function" is a single
  // unit of execution. The "decides what to call next" framing forces
  // agent specifically.
  {
    termId: 'aid-agent',
    contextLabel: 'standup notes — monday',
    snippet:
      "eli: the support ___ now searches docs, drafts a reply, then posts to the ticket\n" +
      "eli: it picks which tool to call next based on what it found, not a fixed sequence\n" +
      "mira: nice. that's the whole point of the loop",
    options: ['agent', 'chatbot', 'pipeline', 'function'],
    correctIndex: 0,
  },

  // ─── aid-temperature ──────────────────────────────────────────────────────
  // Real claim: temperature controls sampling randomness — lower (0-0.3)
  // is more deterministic / consistent, higher (0.7-1.0+) is more varied
  // / creative. For brainstorming you nudge it up; for structured
  // extraction you set it to 0 or near-0. This is anthropic + openai api
  // standard parameter. Distractors: "top_p" is also a sampling parameter
  // BUT it's nucleus sampling (probability mass cutoff), not the
  // creativity dial people reach for first — and the snippet says "knob"
  // singular and "more varied" which is the textbook temperature framing.
  // "max_tokens" is length, not creativity. "system prompt" is
  // instructions, not a numeric knob. Only temperature is THE creativity
  // dial in casual usage.
  {
    termId: 'aid-temperature',
    contextLabel: 'slack #ai-channel',
    snippet:
      "dev: outputs feel super samey when we ask for brainstorm ideas\n" +
      "lead: bump the ___ up to 0.9 for that endpoint, keep it at 0 for the structured extraction one\n" +
      "dev: makes sense. one knob, two different jobs",
    options: ['temperature', 'top_p', 'max_tokens', 'system prompt'],
    correctIndex: 0,
  },

  // ─── aid-vector-database ──────────────────────────────────────────────────
  // Real claim: rag infrastructure stores document embeddings in a vector
  // database (pinecone, weaviate, qdrant, pgvector, etc.). At query time
  // you embed the query and do a similarity search — that IS what a
  // vector database is for. Pinecone is the prototypical hosted one; the
  // "self-host pgvector vs pinecone" tradeoff is a real ongoing eng debate
  // in 2025-2026. Distractors: "graph database" is for relationship
  // traversal (neo4j etc.), not embedding similarity. "key-value store"
  // (redis) doesn't do similarity search natively. "data warehouse"
  // (snowflake/bigquery) is olap analytics, not low-latency embedding
  // lookup. The "embeddings" + "similarity search" detail forces vector
  // database specifically.
  {
    termId: 'aid-vector-database',
    contextLabel: 'slack #infra — friday',
    snippet:
      "sam: we need somewhere to store the doc embeddings for rag\n" +
      "maya: pinecone or self-host pgvector. either way it's a ___\n" +
      "sam: right — we just need fast similarity search at query time",
    options: ['vector database', 'graph database', 'key-value store', 'data warehouse'],
    correctIndex: 0,
  },

  // ─── aid-hallucination ────────────────────────────────────────────────────
  // Real claim: a hallucination is when an llm generates plausible-
  // sounding output that's factually wrong — invented citations, invented
  // case law, invented apis, invented paper titles. The legal-research
  // bug-report frame is real: lawyers have been sanctioned for filing
  // briefs with fake citations from chatgpt. "Looks real, doesn't exist"
  // is the textbook definition. Distractors: "regression" is a model
  // performance dropping across a release (a bug TYPE, but not this one).
  // "false positive" is classifier terminology, not generative output.
  // "drift" is data/distribution shift over time. The "made up the case
  // entirely" detail is a hallucination, full stop.
  {
    termId: 'aid-hallucination',
    contextLabel: 'qa ticket — legal research bot',
    snippet:
      "tester: the bot cited 'smith v jones 2019' as precedent. that case doesn't exist\n" +
      "tester: it made up the citation, judge, and quote — classic ___\n" +
      "eng: yeah. we need to add a citation-verifier pass before it returns anything",
    options: ['hallucination', 'regression', 'false positive', 'drift'],
    correctIndex: 0,
  },

  // ─── aid-streaming ────────────────────────────────────────────────────────
  // Real claim: streaming sends tokens to the client as they're generated
  // (server-sent events / sse in anthropic + openai apis), instead of
  // waiting for the full response. Perceived latency is dramatically
  // better — users see the first token in <1s even when the full response
  // takes 20s. This is exactly the chatgpt typewriter effect. Distractors:
  // "caching" is reusing prior responses (different problem). "batching"
  // is grouping requests (server-side, slower not faster for one user).
  // "pagination" is for chunked LIST results, not generative output.
  // The "watch the response come in word by word" pattern only fits
  // streaming.
  {
    termId: 'aid-streaming',
    contextLabel: 'design review — chat ui',
    snippet:
      "designer: users bounce when the response takes 15s. the loading spinner kills it\n" +
      "dev: turn on ___ — they'll watch the response come in word by word, feels instant\n" +
      "designer: yes. perceived latency is what matters",
    options: ['streaming', 'caching', 'batching', 'pagination'],
    correctIndex: 0,
  },

  // ─── aid-multimodal ───────────────────────────────────────────────────────
  // Real claim: multimodal models accept inputs beyond text — images,
  // audio, video, pdfs — in the same prompt. Claude (3+ and 4+) and gpt-4o
  // both support image input alongside text. "Drag a screenshot in" is
  // the canonical multimodal use case. Distractors: "fine-tuned" is the
  // training-customization concept (orthogonal to input modalities).
  // "Open-source" is licensing/availability (orthogonal). "Quantized" is
  // weights compression for inference (orthogonal). Only multimodal
  // describes "accepts images alongside text."
  {
    termId: 'aid-multimodal',
    contextLabel: 'slack #design-eng',
    snippet:
      "designer: can users upload a screenshot of their dashboard and have the model explain what's wrong?\n" +
      "pm: only if we use a ___ model — claude and gpt-4o both take images alongside text\n" +
      "designer: perfect. images are the unlock here",
    options: ['multimodal', 'fine-tuned', 'open-source', 'quantized'],
    correctIndex: 0,
  },

  // ─── aid-deep-research ────────────────────────────────────────────────────
  // Real claim: "deep research" is the named product mode in chatgpt
  // (released 2025) and the workflow pattern in claude where the model
  // spends meaningfully longer (5-30+ min), runs many tool calls / web
  // searches, and produces a long synthesized report. It's the right
  // call for "comprehensive market scan with citations" — that's
  // literally the use case it's marketed for. Distractors: "quick chat"
  // is single-turn casual. "code interpreter" is sandboxed python
  // execution (different mode). "image generation" is dalle/etc. The
  // "20+ minutes" + "scan dozens of sources" detail uniquely matches
  // deep research.
  {
    termId: 'aid-deep-research',
    contextLabel: 'slack #strategy — tuesday',
    snippet:
      "lead: i need a full landscape scan on competitor pricing across 30 vendors with citations\n" +
      "researcher: that's a ___ job — it'll spend 20+ minutes, hit dozens of sources, return a real report\n" +
      "lead: perfect. kick it off, i'll grab coffee",
    options: ['deep research', 'quick chat', 'code interpreter', 'image generation'],
    correctIndex: 0,
  },

  // ─── aid-evals ────────────────────────────────────────────────────────────
  // Real claim: evals (evaluations) are test suites for llm output —
  // graded automatically (or with judge models / humans) on a fixed
  // dataset of inputs + expected outputs. You run them on every prompt
  // change, every model swap, every release. This is THE standard ml/llm
  // pre-deploy gate. Distractors: "benchmarks" is closer (and overlapping
  // in casual usage) but typically means published academic suites
  // (mmlu, humaneval) — not "our internal test suite of 200 cases." The
  // snippet's "our 200 case suite" + "before we ship" forces evals
  // specifically. "Unit tests" is code-level testing (not output
  // grading). "Linter" is static analysis. Evals is the named pattern
  // for "did our prompt change make outputs better or worse."
  {
    termId: 'aid-evals',
    contextLabel: 'slack #ml — pre-release',
    snippet:
      "priya: prompt change looked good in spot-checking\n" +
      "rohan: ran the ___ — accuracy on our 200-case suite went from 82 to 87\n" +
      "priya: ship it. spot-check is no substitute for the full suite",
    options: ['evals', 'benchmarks', 'unit tests', 'linter'],
    correctIndex: 0,
  },

  // ─── aid-mcp ──────────────────────────────────────────────────────────────
  // Real claim: mcp (model context protocol) is the open standard
  // anthropic introduced in late 2024 for connecting llms to tools / data
  // sources. An mcp server exposes tools/resources and the host (claude
  // desktop, claude code, cursor, etc.) calls them. "Standing up an mcp
  // server" so claude can hit your internal api is the textbook adoption
  // pattern. Distractors: "rest api" is what your internal tool already
  // exposes — the question is what wraps/exposes it TO claude. A direct
  // rest call from claude code is also possible but the named pattern
  // for tool-integration is mcp. "Webhook" is async event push (wrong
  // direction). "Cron job" is scheduled execution (wrong concept). The
  // "expose a tool to claude" framing forces mcp.
  {
    termId: 'aid-mcp',
    contextLabel: 'slack #platform — integration planning',
    snippet:
      "dev: how do we let claude query our internal incident api?\n" +
      "lead: stand up an ___ server in front of it. claude code + claude desktop both speak it\n" +
      "dev: nice. one wrapper, every host gets the tool",
    options: ['mcp', 'rest api', 'webhook', 'cron job'],
    correctIndex: 0,
  },

  // ─── aid-chain-of-thought ─────────────────────────────────────────────────
  // Real claim: chain-of-thought (cot) is the pattern of having the model
  // produce intermediate reasoning steps before its final answer. It
  // measurably improves performance on multi-step problems (math, logic,
  // multi-hop questions). When debugging "the model's getting it wrong"
  // on a multi-step task, asking it to "show its work" / "think step by
  // step" before answering is the standard fix. Anthropic's extended-
  // thinking / reasoning models do this internally. Distractors: "few-
  // shot" gives examples (different lever, also useful, but doesn't
  // produce intermediate reasoning at runtime). "Self-consistency" is
  // the related pattern of sampling multiple cot traces and voting —
  // closely related but a separate technique. "Top-k" is sampling
  // parameter. The "show its work step by step" framing is cot exactly.
  {
    termId: 'aid-chain-of-thought',
    contextLabel: 'pr review — math tutor agent',
    snippet:
      "reviewer: it gets the final answer wrong on word problems half the time\n" +
      "author: added ___ prompting — asks it to show its work step by step before the final answer\n" +
      "reviewer: that should fix the multi-step ones. accuracy was the obvious win",
    options: ['chain-of-thought', 'few-shot', 'self-consistency', 'top-k'],
    correctIndex: 0,
  },

  // ─── coding domain ─────────────────────────────────────────────────────────
  //
  // Ten transcripts spanning the seven coding paths (git-cli, dev-concepts,
  // claude-code, agile, systems, enterprise). Same accuracy + ambiguity bar
  // as the ai-domain set above: every claim in every snippet is defensibly
  // true, and the blank has exactly one fillable answer given the context.
  // Distractors are adjacent real terms a learner could plausibly know —
  // never invented words, never from a wildly different domain.

  // ─── git-merge ────────────────────────────────────────────────────────────
  // Real claim: when two branches changed the same lines differently, git
  // can't auto-reconcile and you get a merge conflict — the conflicted file
  // gets `<<<<<<<` / `=======` / `>>>>>>>` markers and you fix it by hand,
  // then commit. The terminal output here is the literal git CLI message
  // ("Automatic merge failed; fix conflicts and then commit the result.").
  // Distractors: "rebase" is a separate operation (replays commits onto a
  // new base) — and importantly, the snippet shows the operation that just
  // failed, which was a merge attempt; rebase would have produced "could
  // not apply" wording. "Cherry-pick" copies one specific commit onto the
  // current branch — different command, different verb. "Stash" temporarily
  // shelves uncommitted changes — has nothing to do with two-branch
  // reconciliation. The "automatic ___ failed" phrasing forces merge.
  {
    termId: 'git-merge',
    contextLabel: 'terminal — wednesday afternoon',
    snippet:
      'maya: bringing feature/auth onto main\n' +
      'maya: > automatic ___ failed. fix conflicts and then commit the result\n' +
      'maya: > conflict markers in src/login.tsx\n' +
      "maya: ugh. fixing it by hand now",
    options: ['merge', 'rebase', 'cherry-pick', 'stash'],
    correctIndex: 0,
  },

  // ─── git-pr ───────────────────────────────────────────────────────────────
  // Real claim: a pull request (PR) is the github/gitlab proposal-to-merge
  // unit — bundles up commits on a branch, opens a review thread, lets
  // teammates leave inline comments, and gates the merge on approval. The
  // snippet's "left two comments" + "request changes vs approve" is the
  // exact PR review UX. Distractors: "issue" is a github issue (bug/feature
  // tracking — no code attached, no merge gate). "commit" is the unit of
  // saved change but doesn't host review (you review commits INSIDE a PR).
  // "fork" is a personal copy of a repo (the prerequisite for an
  // outside-contributor PR but not the review object itself). The "please
  // take a look" + inline comments + "merge it" sequence forces PR.
  {
    termId: 'git-pr',
    contextLabel: 'slack #eng — thursday morning',
    snippet:
      "rohan: opened a ___ for the rate-limit fix — please take a look\n" +
      "priya: left two comments on the retry logic. otherwise lgtm\n" +
      "rohan: addressed both. green checks, going to merge it",
    options: ['pr', 'issue', 'commit', 'fork'],
    correctIndex: 0,
  },

  // ─── dev-api ──────────────────────────────────────────────────────────────
  // Real claim: an API is the contract between two pieces of software —
  // "send this kind of request, get this kind of response." Rate limits,
  // request/response shape, and auth are core API concerns. Stripe's API
  // really does enforce rate limits (100 read/sec in live mode by default
  // per their public docs); that's a textbook example of a third-party API
  // boundary. Distractors: "sdk" is a client library that WRAPS an API —
  // not the contract itself (you can hit an API without an sdk). "webhook"
  // is the reverse direction (server pushes events to YOU) — wrong
  // direction for "we hit X". "cli" is a command-line tool — not what an
  // app talks to over HTTP. The "rate-limited" + "we hit" + "their" framing
  // forces API.
  {
    termId: 'dev-api',
    contextLabel: 'slack #payments — friday',
    snippet:
      "sam: invoices are timing out at the end of the month\n" +
      "eli: we're hitting stripe's ___ too hard during batch runs\n" +
      "eli: their rate limit is 100 reads a second — we need to throttle our retries",
    options: ['api', 'sdk', 'webhook', 'cli'],
    correctIndex: 0,
  },

  // ─── cc-claude-md ─────────────────────────────────────────────────────────
  // Real claim: CLAUDE.md is the markdown file at the root of a project (or
  // ~/.claude/CLAUDE.md for global rules) that Claude Code reads at session
  // start and injects into the system prompt. It's the canonical place for
  // project conventions, voice rules, "never do X." When Claude keeps
  // making the same mistake every session, the fix is to write the rule
  // INTO the file so it ships with every future session. Distractors:
  // "settings.json" is the harness config — permissions, hooks, env — not
  // the place for prose conventions. "README.md" is for human readers
  // (project intro, install steps); claude code does not auto-read it as
  // system-prompt context. "package.json" is npm metadata. The "writes it
  // into the system prompt every session" detail forces CLAUDE.md.
  {
    termId: 'cc-claude-md',
    contextLabel: 'claude code, friday',
    snippet:
      "kev: claude keeps using inter instead of plex sans across sessions\n" +
      "dev: add the rule to the project's ___ — claude code reads it at every session start\n" +
      "kev: right, that writes it into the system prompt every time. fixing it forever",
    options: ['CLAUDE.md', 'settings.json', 'README.md', 'package.json'],
    correctIndex: 0,
  },

  // ─── cc-mcp ───────────────────────────────────────────────────────────────
  // Real claim: MCP (Model Context Protocol) is anthropic's open standard
  // (released nov 2024) for connecting AI assistants to external tools and
  // data sources. An MCP server exposes tools/resources; the host (claude
  // code, claude desktop, cursor, zed) calls them over the protocol. Once
  // you stand up an MCP server, EVERY MCP-speaking host can use it — the
  // "one wrapper, every host" framing is the explicit selling point.
  // Distractors: "rest api" is the underlying HTTP contract style — but
  // "claude code + cursor + claude desktop all speak it" is specifically
  // about the MCP standard, not about REST in general. "graphql" is a
  // query-language for APIs (also a transport, also unrelated to AI
  // tool-calling). "soap" is a legacy XML protocol. The "open standard…
  // every AI host speaks it" framing is MCP exactly.
  {
    termId: 'cc-mcp',
    contextLabel: 'slack #platform — integration sync',
    snippet:
      "lead: we want every ai assistant on the team to query our internal incident tracker\n" +
      "dev: stand up an ___ server in front of it once. claude code, cursor, claude desktop all speak it\n" +
      "lead: nice. open standard, every host gets the tool for free",
    options: ['mcp', 'rest', 'graphql', 'soap'],
    correctIndex: 0,
  },

  // ─── agile-standup ────────────────────────────────────────────────────────
  // Real claim: a standup (daily scrum) is a 10-15 min daily sync where
  // each person says yesterday/today/blockers. Held same time every
  // weekday. The "i'll bring it up at ___ tomorrow" + "10am" cadence is
  // textbook standup. Distractors: "retro" is the end-of-sprint reflection
  // meeting (every 1-4 weeks, not daily). "demo" is the sprint review /
  // showcase (also end of sprint). "1:1" is a manager-direct private
  // meeting (different shape, different participants). The "morning
  // every day at 10" detail forces standup.
  {
    termId: 'agile-standup',
    contextLabel: 'slack dm — tuesday evening',
    snippet:
      "mira: hit a snag on the search index, will probably slip past friday\n" +
      "lead: bring it up at ___ tomorrow morning at 10 — see if anyone has bandwidth to pair\n" +
      "mira: yeah, it's the right place to surface it before it becomes a real problem",
    options: ['standup', 'retro', 'demo', '1:1'],
    correctIndex: 0,
  },

  // ─── agile-blocker ────────────────────────────────────────────────────────
  // Real claim: a blocker is anything stopping a ticket from moving — a
  // pending decision, a broken dependency, an unanswered question. The
  // standup format explicitly asks for blockers; the SM/EM is supposed to
  // chase them down. "Can't finish until X lands" is the classic
  // dependency-blocker shape. Distractors: "bug" is a defect IN code
  // (different category — a bug is what you're tracking, not what's
  // stopping you). "sprint" is the time window (wrong category — a sprint
  // doesn't stop work, things WITHIN it do). "ticket" is the unit of work
  // itself (the thing being blocked, not the block). The "waiting on
  // design" + "can't finish until" framing forces blocker.
  {
    termId: 'agile-blocker',
    contextLabel: 'standup notes — tuesday',
    snippet:
      "rohan: yesterday — finished the auth refactor pr\n" +
      "rohan: today — would start the checkout flow but i'm a ___, waiting on design for the empty state\n" +
      "sm: i'll chase mira on it after this so you're unstuck by noon",
    options: ['blocker', 'bug', 'sprint', 'ticket'],
    correctIndex: 0,
  },

  // ─── sys-load-balancer ────────────────────────────────────────────────────
  // Real claim: a load balancer sits in front of a pool of servers,
  // distributes incoming requests across them, and uses health checks to
  // skip dead nodes. When health checks misfire and the LB sends ALL
  // traffic to one node, that node gets crushed — a real and common
  // incident shape. Distractors: "cdn" is a globally-distributed cache for
  // static assets, not a request distributor across an origin pool.
  // "proxy" is broader (any intermediary that forwards requests) — but
  // the snippet is specifically about distributing across a pool with
  // health checks, which is the LB's job. "dns" resolves names to IPs
  // (different layer entirely — runs once at request start, not on every
  // request). The "all traffic to one node" + "health checks" detail
  // forces load balancer.
  {
    termId: 'sys-load-balancer',
    contextLabel: 'incident-chat — 3am',
    snippet:
      "ops: node-3 is at 100% cpu, the other two are idle\n" +
      "sre: ___ is sending everything to node-3. health checks are failing on the other two for some reason\n" +
      "ops: so the pool is technically up but we're acting like a single server. fix the checks first",
    options: ['load balancer', 'cdn', 'proxy', 'dns'],
    correctIndex: 0,
  },

  // ─── sys-cache ────────────────────────────────────────────────────────────
  // Real claim: a cache stores results of expensive work so future requests
  // can grab the answer instantly. The classic "deployed but the change
  // isn't showing up" + "stale data" symptom is almost always a cache
  // serving an old entry past when the underlying data changed
  // (cache-invalidation problem — famously hard). Bypassing the cache or
  // explicitly purging it is the textbook fix. Distractors: "session" is
  // per-user state, not a shared result store. "cookie" is browser-side
  // tiny state, not server-side computed-result storage. "log" is
  // append-only event history — has nothing to do with serving stale
  // data. The "stale" + "invalidate" + "ttl" detail forces cache.
  {
    termId: 'sys-cache',
    contextLabel: 'pr review — perf work',
    snippet:
      "reviewer: dashboard numbers are stale for a couple minutes after a write\n" +
      "author: the ___ has a 5-min ttl on the leaderboard query — that's the lag you're seeing\n" +
      "reviewer: makes sense. invalidate on write or shorten the ttl, depending on how fresh we need it",
    options: ['cache', 'session', 'cookie', 'log'],
    correctIndex: 0,
  },

  // ─── ent-jira ─────────────────────────────────────────────────────────────
  // Real claim: JIRA is atlassian's enterprise ticket-tracking tool. Every
  // piece of work at most large companies gets a JIRA number — a stable
  // ID like ABC-1234 that points to one ticket with assignee, status,
  // and history. "What's the JIRA number?" is the literal question every
  // enterprise pm/em asks before a piece of work is real. Distractors:
  // "confluence" is also atlassian — but it's the WIKI for long-form docs,
  // not the ticket tracker (no ABC-1234 ID per page). "slack" is messaging
  // (no ticket IDs). "github" tracks code+issues but enterprises typically
  // use it for PRs and keep the work-tracking source-of-truth in JIRA.
  // The "ticket number" + "assigned to" framing forces JIRA.
  {
    termId: 'ent-jira',
    contextLabel: 'slack #pm — monday',
    snippet:
      "pm: can you take a look at the dashboard sort order bug?\n" +
      "dev: sure — what's the ___ number?\n" +
      "pm: ABC-4521. assigned it to you, in the current sprint",
    options: ['JIRA', 'Confluence', 'Slack', 'GitHub'],
    correctIndex: 0,
  },

  // ─── git-worktree ────────────────────────────────────────────────────────
  {
    termId: 'git-worktree',
    contextLabel: 'agent handoff — branch juggling',
    snippet:
      "agent: current PR has uncommitted layout edits\n" +
      "agent: i'll create a ___ for the stack branch so i can run both versions side by side\n" +
      "kev: good. don't lose the current diff",
    options: ['worktree', 'stash', 'fork', 'tag'],
    correctIndex: 0,
  },

  // ─── dev-typecheck ───────────────────────────────────────────────────────
  {
    termId: 'dev-typecheck',
    contextLabel: 'terminal — before build',
    snippet:
      "agent: running tsc before vite build\n" +
      "agent: the ___ caught a prop shape mismatch in version-pill.tsx\n" +
      "kev: nice, fix the type first and then look at the screen",
    options: ['typecheck', 'smoke test', 'webhook', 'deployment alias'],
    correctIndex: 0,
  },

  // ─── dev-monorepo ────────────────────────────────────────────────────────
  {
    termId: 'dev-monorepo',
    contextLabel: 'repo tour — product ecosystem',
    snippet:
      "agent: this folder has apps, shared packages, and registry scripts all near each other\n" +
      "agent: that's a ___ shape, so changes in one package can affect several apps\n" +
      "kev: right, scout read-only before copying anything",
    options: ['monorepo', 'fork', 'cdn', 'queue'],
    correctIndex: 0,
  },

  // ─── ent-stack-preview ───────────────────────────────────────────────────
  {
    termId: 'ent-stack-preview',
    contextLabel: 'pr review — combined branch',
    snippet:
      "kev: keep the PRs separate, but i want one link for how they feel together\n" +
      "agent: i'll make a ___ that merges the review branches into one deployed surface\n" +
      "kev: exactly. that is the thing i need to click",
    options: ['stack preview', 'draft PR', 'release tag', 'smoke test'],
    correctIndex: 0,
  },

  // ─── ent-preview-deployment ──────────────────────────────────────────────
  {
    termId: 'ent-preview-deployment',
    contextLabel: 'github pr — checks finished',
    snippet:
      "agent: tests passed locally, but this needs eyes in a real browser\n" +
      "agent: the ___ is live now, open it on mobile before merge\n" +
      "kev: good. code green is not visual green",
    options: ['preview deployment', 'typecheck', 'migration', 'context window'],
    correctIndex: 0,
  },

  // ─── ent-deployment-alias ────────────────────────────────────────────────
  {
    termId: 'ent-deployment-alias',
    contextLabel: 'vercel review — link drift',
    snippet:
      "agent: the raw deployment URL changed after the latest push\n" +
      "agent: updating the ___ so the PR link points at the current build\n" +
      "kev: yes. i don't want to review yesterday's version by accident",
    options: ['deployment alias', 'worktree', 'acceptance criteria', 'RLS policy'],
    correctIndex: 0,
  },

  // ─── cc-handoff ──────────────────────────────────────────────────────────
  {
    termId: 'cc-handoff',
    contextLabel: 'session end — clean pause',
    snippet:
      "agent: branch is pushed, pre-deploy passed, actions are failing from billing only\n" +
      "agent: writing a ___ with files changed, validation, and next steps\n" +
      "kev: perfect. next agent should not have to dig for all that",
    options: ['handoff', 'cherry-pick', 'benchmark', 'cache'],
    correctIndex: 0,
  },

  // ─── cc-compaction ───────────────────────────────────────────────────────
  {
    termId: 'cc-compaction',
    contextLabel: 'codex resume — long thread',
    snippet:
      "agent: i resumed from a summary instead of the whole chat\n" +
      "agent: after ___, i'll verify git state before trusting any remembered detail\n" +
      "kev: yes. newest instruction wins",
    options: ['compaction', 'squash', 'codegen', 'standup'],
    correctIndex: 0,
  },

  // ─── agile-visual-qa ─────────────────────────────────────────────────────
  {
    termId: 'agile-visual-qa',
    contextLabel: 'mobile screenshot review',
    snippet:
      "kev: the build can pass and still be painful to look at\n" +
      "agent: agreed. i'm doing ___ on mobile: spacing, wrapping, alignment, and empty space\n" +
      "kev: start there. treat it like an app",
    options: ['visual QA', 'RLS', 'model routing', 'codegen'],
    correctIndex: 0,
  },

  // ─── agile-regression-test ───────────────────────────────────────────────
  {
    termId: 'agile-regression-test',
    contextLabel: 'pr comment — old bug returned',
    snippet:
      "reviewer: we fixed the footer padding last week, and now it collapsed again\n" +
      "author: i'll add a ___ around the spacing so this bug has a gate next time\n" +
      "reviewer: good. make the memory executable",
    options: ['regression test', 'draft PR', 'deployment alias', 'agent loop'],
    correctIndex: 0,
  },

  // ─── sys-rls ─────────────────────────────────────────────────────────────
  {
    termId: 'sys-rls',
    contextLabel: 'supabase debug — empty rows',
    snippet:
      "agent: auth session exists and the row is in the table\n" +
      "agent: checking ___ next; the policy may be hiding it from this user\n" +
      "kev: that sounds like the right layer",
    options: ['RLS', 'CDN', 'cron', 'squash'],
    correctIndex: 0,
  },

  // ─── sys-idempotent ──────────────────────────────────────────────────────
  {
    termId: 'sys-idempotent',
    contextLabel: 'migration review — safe rerun',
    snippet:
      "reviewer: what happens if the SQL gets pasted twice in the dashboard?\n" +
      "author: it is ___; on conflict does nothing, so the second run leaves the same state\n" +
      "reviewer: good. retries happen",
    options: ['idempotent', 'multimodal', 'monorepo', 'preview-only'],
    correctIndex: 0,
  },

  // ─── sys-edge-function ───────────────────────────────────────────────────
  {
    termId: 'sys-edge-function',
    contextLabel: 'architecture note — personalization',
    snippet:
      "agent: the browser should not call the model with secrets directly\n" +
      "agent: send the request to an ___, validate it there, then write the result\n" +
      "kev: right. frontend asks, backend does the trusted part",
    options: ['Edge Function', 'iframe', 'deployment alias', 'worktree'],
    correctIndex: 0,
  },

  // ─── Copilot Studio lab and PL-300 backfill ───
  // Generic first names only. Every blank has exactly one right option.
  {
    termId: "cps-copilot-harness",
    contextLabel: "teams thread, lab prep",
    snippet:
      "sam: the click paths in the task email don't match my screen\n" +
      "ana: did you start from the Agent tile? that opens the Build tab, the ___\n" +
      "ana: if you went through Other ways to build you're in an older agent type",
    options: ["Copilot harness", "knowledge source", "agent workflow", "tool"],
    correctIndex: 0,
  },
  {
    termId: "cps-agent-instructions",
    contextLabel: "teams thread, lab prep",
    snippet:
      "kai: how do I tell it to only answer from the policy pages?\n" +
      "mei: put that in the ___ under Build and save\n" +
      "mei: publish is blocked while that field is empty anyway",
    options: ["agent instructions", "suggested prompts", "moderation level", "skill description"],
    correctIndex: 0,
  },
  {
    termId: "cps-suggested-prompts",
    contextLabel: "lab debrief chat",
    snippet:
      "jo: lost points on the greeting task\n" +
      "lee: the ___? you have to add each one and choose Done\n" +
      "lee: then save the agent, people forget that part",
    options: ["suggested prompts", "agent instructions", "workflow inputs", "knowledge sources"],
    correctIndex: 0,
  },
  {
    termId: "cps-primary-language-solution",
    contextLabel: "teams thread, lab prep",
    snippet:
      "ana: careful on task one\n" +
      "ana: set the ___ before you hit save the first time\n" +
      "ben: why? ana: both go read-only after that first save",
    options: ["primary language and solution", "moderation level", "suggested prompts", "model selection"],
    correctIndex: 0,
  },
  {
    termId: "cps-moderation-level",
    contextLabel: "lab debrief chat",
    snippet:
      "raj: email asked for High under AI and behavior\n" +
      "raj: I changed the ___ but the grader still saw Medium\n" +
      "zoe: did you save and publish after? it doesn't apply until then",
    options: ["moderation level", "model selection", "tool input fill mode", "primary language"],
    correctIndex: 0,
  },
  {
    termId: "cps-model-selection",
    contextLabel: "teams thread, lab prep",
    snippet:
      "tom: task four names a specific model\n" +
      "liv: that's just ___, open the Model list on Build, pick it, save\n" +
      "liv: editing the instructions won't count for that one",
    options: ["model selection", "moderation level", "skill description", "knowledge source"],
    correctIndex: 0,
  },
  {
    termId: "cps-knowledge-source",
    contextLabel: "teams thread, building the returns agent",
    snippet:
      "nia: it keeps quoting the old SharePoint page instead of the policy file\n" +
      "raj: give each ___ a specific name and description\n" +
      "raj: right now both are just called 'docs'",
    options: ["knowledge source", "tool", "skill", "suggested prompt"],
    correctIndex: 0,
  },
  {
    termId: "cps-public-website-search",
    contextLabel: "lab debrief chat",
    snippet:
      "eli: couldn't add the help site, the option was blocked\n" +
      "may: was ___ still on? turn Search all websites Off first\n" +
      "may: the email said no web search anyway",
    options: ["public website search", "moderation level", "human handoff", "tool input fill mode"],
    correctIndex: 0,
  },
  {
    termId: "cps-skill",
    contextLabel: "teams thread, lab prep",
    snippet:
      "dan: Create keeps rejecting Refund-Check\n" +
      "kim: names for a ___ are lowercase, numbers and hyphens only\n" +
      "kim: try refund-check, and don't delete the wrong one, that's permanent",
    options: ["skill", "tool", "agent workflow", "knowledge source"],
    correctIndex: 0,
  },
  {
    termId: "cps-skill-description",
    contextLabel: "teams thread, debugging the agent",
    snippet:
      "ivy: refund skill fires on shipping questions now\n" +
      "leo: the steps are right when it runs though?\n" +
      "ivy: yes. leo: then fix the ___, that's what decides when it applies",
    options: ["skill description", "skill instructions", "agent instructions", "tool inputs"],
    correctIndex: 0,
  },
  {
    termId: "cps-agent-workflow",
    contextLabel: "teams thread, lab prep",
    snippet:
      "sam: my ___ doesn't show up under Add a tool\n" +
      "ana: did you Publish and wait for status Ready?\n" +
      "ana: only Ready ones show up, and errors block publishing",
    options: ["agent workflow", "knowledge source", "skill", "suggested prompt"],
    correctIndex: 0,
  },
  {
    termId: "cps-workflow-trigger-response",
    contextLabel: "review comment on a workflow",
    snippet:
      "pat: you deleted the Respond to the agent card\n" +
      "pat: never remove either half of the ___, the agent loses the connection\n" +
      "pat: and with async off you have 100 seconds to reply",
    options: ["agent trigger and response", "human handoff", "tool input fill", "workflow input"],
    correctIndex: 0,
  },
  {
    termId: "cps-workflow-input",
    contextLabel: "teams thread, building a workflow",
    snippet:
      "max: how does the agent pass the order amount in?\n" +
      "rio: open the trigger card, Add an input, type Number\n" +
      "rio: that ___ is then in the dynamic content picker for later steps",
    options: ["workflow input", "workflow output", "knowledge source", "suggested prompt"],
    correctIndex: 0,
  },
  {
    termId: "cps-human-handoff",
    contextLabel: "teams thread, workflow design",
    snippet:
      "gus: I don't want the agent closing low-confidence cases alone\n" +
      "lia: add a ___, request human assistance when unsure\n" +
      "lia: it emails the owner and the run waits for a reply",
    options: ["human handoff", "moderation level", "skill description", "public website search"],
    correctIndex: 0,
  },
  {
    termId: "cps-tool",
    contextLabel: "lab debrief chat",
    snippet:
      "ken: added the connector, agent never calls it\n" +
      "ami: did you name the ___ in the instructions and save?\n" +
      "ami: it picks mostly by name and description",
    options: ["tool", "skill", "knowledge source", "suggested prompt"],
    correctIndex: 0,
  },
  {
    termId: "cps-tool-input-fill",
    contextLabel: "teams thread, lab prep",
    snippet:
      "joe: the region code has to be the same every time\n" +
      "ana: then change the ___ to Custom value\n" +
      "ana: dynamically fill with AI would let it guess",
    options: ["tool input fill mode", "moderation level", "workflow output", "primary language"],
    correctIndex: 0,
  },
  {
    termId: "cps-publish",
    contextLabel: "lab debrief chat",
    snippet:
      "tia: my last change didn't count\n" +
      "bo: did you ___ again after saving?\n" +
      "bo: every change after the first needs it before it takes effect",
    options: ["publish", "share", "save draft", "add a tool"],
    correctIndex: 0,
  },
  {
    termId: "cps-share",
    contextLabel: "teams thread, after the lab",
    snippet:
      "cal: the ___ button keeps asking me to publish first\n" +
      "emi: it needs Teams and Microsoft 365 with Authenticate with Microsoft\n" +
      "emi: publish there, then add the group",
    options: ["share", "publish", "skills", "knowledge"],
    correctIndex: 0,
  },
  {
    termId: "pl300-storage-mode",
    contextLabel: "email from the bi lead",
    snippet:
      "nora: the sales table is too big to copy in and they want current numbers\n" +
      "nora: set the ___ to DirectQuery for that table\n" +
      "nora: keep the small lookups on Dual",
    options: ["storage mode", "row-level security", "endorsement", "cross-filter direction"],
    correctIndex: 0,
  },
  {
    termId: "pl300-column-profiling",
    contextLabel: "teams thread, data prep",
    snippet:
      "ray: Power Query showed zero nulls but the model has blanks\n" +
      "sue: ___ only reads the first 1,000 rows by default\n" +
      "sue: switch it to the entire dataset in the status bar",
    options: ["column profiling", "unpivot", "storage mode", "drillthrough"],
    correctIndex: 0,
  },
  {
    termId: "pl300-merge-append",
    contextLabel: "teams thread, study group",
    snippet:
      "ola: stacking 2025 and 2026 sales files, and pulling product names from another table\n" +
      "pia: that's the ___ pair, one adds rows and one adds columns\n" +
      "pia: stack first, then match on product key",
    options: ["merge and append", "reference and duplicate", "pivot and unpivot", "measures and columns"],
    correctIndex: 0,
  },
  {
    termId: "pl300-reference-duplicate",
    contextLabel: "review comment on a pbix",
    snippet:
      "vic: the summary has to follow the cleaned sales query when it changes\n" +
      "vic: you copied the steps instead. know your ___\n" +
      "vic: and uncheck Enable load on the staging query",
    options: ["reference and duplicate", "merge and append", "import and DirectQuery", "measure and column"],
    correctIndex: 0,
  },
  {
    termId: "pl300-unpivot",
    contextLabel: "email from the bi lead",
    snippet:
      "nora: budget file came in with a column per month again\n" +
      "nora: select the twelve months and ___ them\n" +
      "nora: we want month and amount as two columns",
    options: ["unpivot", "pivot", "group by", "append"],
    correctIndex: 0,
  },
  {
    termId: "pl300-star-schema",
    contextLabel: "design review notes",
    snippet:
      "amy: one giant table with customers, products and dates mixed in\n" +
      "ben: split it into a ___, sales fact in the middle\n" +
      "ben: dimensions one-to-many, single direction filters",
    options: ["star schema", "role-playing dimension", "paginated report", "data gateway"],
    correctIndex: 0,
  },
  {
    termId: "pl300-role-playing-dimension",
    contextLabel: "teams thread, study group",
    snippet:
      "liz: order date and ship date both point at one Date table\n" +
      "liz: classic ___, only one relationship can be active\n" +
      "mo: so ship date needs USERELATIONSHIP inside CALCULATE",
    options: ["role-playing dimension", "star schema", "semi-additive measure", "marked date table"],
    correctIndex: 0,
  },
  {
    termId: "pl300-measure-vs-column",
    contextLabel: "review comment on a pbix",
    snippet:
      "vic: margin doesn't move when I change the region slicer\n" +
      "vic: you stored it per row at refresh. this is the ___ question\n" +
      "vic: it has to be calculated at query time",
    options: ["measure versus calculated column", "reference versus duplicate", "import versus DirectQuery", "merge versus append"],
    correctIndex: 0,
  },
  {
    termId: "pl300-calculate",
    contextLabel: "teams thread, dax help",
    snippet:
      "joy: need total sales for all regions even with the slicer on\n" +
      "raf: wrap it in ___ and add ALL on the region column\n" +
      "raf: that changes the filter context for just that expression",
    options: ["CALCULATE", "SUM", "USERPRINCIPALNAME", "CALENDARAUTO"],
    correctIndex: 0,
  },
  {
    termId: "pl300-marked-date-table",
    contextLabel: "teams thread, dax help",
    snippet:
      "kai: SAMEPERIODLASTYEAR keeps returning blanks\n" +
      "raf: is your calendar a ___? one row per day, no gaps\n" +
      "raf: Table tools, Mark as date table",
    options: ["marked date table", "star schema", "paginated report", "role-playing dimension"],
    correctIndex: 0,
  },
  {
    termId: "pl300-semi-additive",
    contextLabel: "email from finance",
    snippet:
      "gail: the yearly inventory total is bigger than the warehouse\n" +
      "gail: inventory is a ___, take the last date, don't sum months\n" +
      "gail: sales can add up across time, balances can't",
    options: ["semi-additive measure", "calculated column", "forecast", "key influencer"],
    correctIndex: 0,
  },
  {
    termId: "pl300-edit-interactions",
    contextLabel: "report review notes",
    snippet:
      "dee: clicking a bar wipes out the trend chart\n" +
      "hal: use ___ and set the trend to Highlight\n" +
      "hal: it'll dim instead of filter",
    options: ["edit interactions", "drillthrough", "sync slicers", "drill down"],
    correctIndex: 0,
  },
  {
    termId: "pl300-drillthrough",
    contextLabel: "teams thread, report build",
    snippet:
      "max: managers want to right-click a region and land on detail\n" +
      "ivy: put region in the ___ well on the detail page\n" +
      "ivy: you get the back button for free",
    options: ["drillthrough", "drill down", "edit interactions", "decomposition tree"],
    correctIndex: 0,
  },
  {
    termId: "pl300-key-influencers",
    contextLabel: "email from the service lead",
    snippet:
      "rae: what's driving the low satisfaction scores?\n" +
      "bo: drop in a ___ visual, it ranks the factors\n" +
      "bo: decomposition tree is for breaking a total down",
    options: ["key influencers", "decomposition tree", "forecast", "paginated report"],
    correctIndex: 0,
  },
  {
    termId: "pl300-paginated-report",
    contextLabel: "email from finance",
    snippet:
      "gail: monthly statement, about 40 pages, must print exactly\n" +
      "hal: that's a ___, not an interactive report\n" +
      "hal: the mobile layout won't help here",
    options: ["paginated report", "dashboard", "drillthrough page", "mobile layout"],
    correctIndex: 0,
  },
  {
    termId: "pl300-forecast",
    contextLabel: "teams thread, report build",
    snippet:
      "tess: Analytics pane won't give me the ___ option\n" +
      "sol: is the x-axis a continuous date?\n" +
      "sol: switch it from categorical and it shows up",
    options: ["forecast", "reference line", "key influencers", "drillthrough"],
    correctIndex: 0,
  },
  {
    termId: "pl300-workspace-roles",
    contextLabel: "email from the bi lead",
    snippet:
      "nora: leadership should only read, never see drafts\n" +
      "nora: give them the app, not one of the four ___\n" +
      "nora: Viewer still puts them in the workspace",
    options: ["workspace roles", "endorsements", "storage modes", "gateways"],
    correctIndex: 0,
  },
  {
    termId: "pl300-row-level-security",
    contextLabel: "teams thread, after a security review",
    snippet:
      "pat: the region manager sees every region\n" +
      "zed: they're a Member. ___ only filters Viewers\n" +
      "zed: move them to Viewer and test with View as",
    options: ["row-level security", "endorsement", "edit interactions", "workspace app"],
    correctIndex: 0,
  },
  {
    termId: "pl300-gateway",
    contextLabel: "teams thread, refresh failure",
    snippet:
      "ian: refresh failed overnight on the SQL Server report\n" +
      "mo: that server is on our network, is the ___ online?\n" +
      "mo: cloud sources don't need one, that's why the others refreshed",
    options: ["data gateway", "storage mode", "semantic model", "endorsement"],
    correctIndex: 0,
  },
  {
    termId: "pl300-endorsement",
    contextLabel: "teams thread, dataset cleanup",
    snippet:
      "lou: I can mark it Promoted today with write access\n" +
      "lou: Certified needs an authorized reviewer\n" +
      "kay: right, that's ___, different from sensitivity labels",
    options: ["endorsement", "row-level security", "workspace roles", "data gateway"],
    correctIndex: 0,
  },

  // ─── Evaluating AI Agents ───
  // Generic first names only. Every blank has exactly one right option.
  {
    termId: "eva-eval-vs-testing",
    contextLabel: "teams thread, agent review",
    snippet:
      "sam: the unit test passes every time\n" +
      "nia: it only checks the reply is not empty. wrong answers pass too\n" +
      "nia: for agents we need ___ with scored examples, not one exact match",
    options: ["evaluation", "load testing", "linting", "tracing"],
    correctIndex: 0,
  },
  {
    termId: "eva-router",
    contextLabel: "slack #agent-dev",
    snippet:
      "omar: why did it answer the sales question from memory?\n" +
      "lee: the ___ never sent it to the lookup skill\n" +
      "lee: it decided to respond directly",
    options: ["router", "skill", "span", "judge"],
    correctIndex: 0,
  },
  {
    termId: "eva-skill",
    contextLabel: "code review comment",
    snippet:
      "ana: routing looks right, it picked the chart step\n" +
      "ana: but that ___ returns code that will not run\n" +
      "ben: so we fix the chart logic, not the router",
    options: ["skill", "router", "trace", "eval set"],
    correctIndex: 0,
  },
  {
    termId: "eva-agent-memory",
    contextLabel: "teams thread, debugging a loop",
    snippet:
      "kai: it ran the same query three times in one run\n" +
      "mei: the first result never made it into ___\n" +
      "mei: so each step thought it had nothing yet",
    options: ["agent memory", "the eval set", "the span", "the rubric"],
    correctIndex: 0,
  },
  {
    termId: "eva-eval-set",
    contextLabel: "sprint planning notes",
    snippet:
      "jo: how do we know the prompt change helps?\n" +
      "raj: pull forty real questions from last week into an ___\n" +
      "raj: then rerun it after every change",
    options: ["eval set", "experiment", "trace", "span"],
    correctIndex: 0,
  },
  {
    termId: "eva-observability",
    contextLabel: "incident channel",
    snippet:
      "dee: user says yesterday's answer was wrong\n" +
      "tom: we cannot see what steps it took\n" +
      "dee: we need ___ before we can debug anything",
    options: ["observability", "a judge", "convergence", "a regression"],
    correctIndex: 0,
  },
  {
    termId: "eva-instrumentation",
    contextLabel: "slack #phoenix-setup",
    snippet:
      "liv: phoenix is running but i see zero traces\n" +
      "max: did you add ___? the app has to emit spans\n" +
      "liv: ah, never registered the instrumentor",
    options: ["instrumentation", "an eval set", "a judge", "label design"],
    correctIndex: 0,
  },
  {
    termId: "eva-trace",
    contextLabel: "standup notes",
    snippet:
      "pat: open the ___ for that request\n" +
      "pat: it shows the router pick, both tool calls and the answer in order\n" +
      "zoe: found it, second tool call failed",
    options: ["trace", "span", "experiment", "eval set"],
    correctIndex: 0,
  },
  {
    termId: "eva-span",
    contextLabel: "code review comment",
    snippet:
      "eli: attach the router check to the ___ for that one call\n" +
      "eli: not the whole trace\n" +
      "kim: got it, per-call scoring",
    options: ["span", "session", "dataset", "experiment"],
    correctIndex: 0,
  },
  {
    termId: "eva-opentelemetry",
    contextLabel: "architecture review",
    snippet:
      "vp: are we locked into this tracing vendor?\n" +
      "noor: no, we emit ___ traces over otlp\n" +
      "noor: any compatible backend can read them",
    options: ["opentelemetry", "json", "csv", "markdown"],
    correctIndex: 0,
  },
  {
    termId: "eva-code-based-eval",
    contextLabel: "slack #evals",
    snippet:
      "ivy: do we need a judge for the chart check?\n" +
      "leo: no, just a ___ that parses the code\n" +
      "leo: there is a clear right answer",
    options: ["code-based evaluator", "llm judge", "human reviewer", "convergence score"],
    correctIndex: 0,
  },
  {
    termId: "eva-llm-as-judge",
    contextLabel: "teams thread, eval design",
    snippet:
      "ash: relevance has no single right string\n" +
      "bea: so we use an ___ with a rubric\n" +
      "bea: it labels each answer relevant or irrelevant and says why",
    options: ["llm-as-a-judge", "exact match", "unit test", "load test"],
    correctIndex: 0,
  },
  {
    termId: "eva-human-annotation",
    contextLabel: "project update email",
    snippet:
      "next week two reviewers will do ___ on fifty tricky answers\n" +
      "those labels are the ground truth we test the judge against",
    options: ["human annotation", "instrumentation", "tracing", "routing"],
    correctIndex: 0,
  },
  {
    termId: "eva-router-eval",
    contextLabel: "slack #agent-dev",
    snippet:
      "gus: right tool, wrong date range again\n" +
      "fay: add a ___ that checks tool choice and the parameters it pulled",
    options: ["router evaluation", "skill evaluation", "convergence score", "regression"],
    correctIndex: 0,
  },
  {
    termId: "eva-skill-eval",
    contextLabel: "standup notes",
    snippet:
      "ray: routing is fine now\n" +
      "ray: but the analysis step gets averages wrong\n" +
      "sue: then we need a ___ on that step's output",
    options: ["skill evaluation", "router evaluation", "trajectory evaluation", "trace"],
    correctIndex: 0,
  },
  {
    termId: "eva-trajectory-eval",
    contextLabel: "code review comment",
    snippet:
      "lin: final answer is right but look at the path\n" +
      "lin: three identical tool calls before it answered\n" +
      "dan: a ___ over the ordered calls would flag that",
    options: ["trajectory evaluation", "code-based check", "skill evaluation", "span"],
    correctIndex: 0,
  },
  {
    termId: "eva-convergence-score",
    contextLabel: "experiment summary",
    snippet:
      "after the prompt change the ___ went from 0.6 to 0.9\n" +
      "runs on similar questions now take close to the fewest steps",
    options: ["convergence score", "judge agreement", "pass rate", "token count"],
    correctIndex: 0,
  },
  {
    termId: "eva-experiment",
    contextLabel: "teams thread, model choice",
    snippet:
      "ken: which model should we ship?\n" +
      "ana: run an ___ per model on the same eval set\n" +
      "ana: same evaluators, then compare",
    options: ["experiment", "trace", "span", "annotation"],
    correctIndex: 0,
  },
  {
    termId: "eva-regression",
    contextLabel: "release check",
    snippet:
      "average score is up two points\n" +
      "but three refund questions that passed last run now fail\n" +
      "that is a ___, so we hold the release",
    options: ["regression", "convergence", "trajectory", "instrumentation"],
    correctIndex: 0,
  },
  {
    termId: "eva-judge-validation",
    contextLabel: "slack #evals",
    snippet:
      "ola: judge agrees with reviewers 92 percent\n" +
      "ben: how many real failures does it catch though?\n" +
      "ben: do proper ___ on held-out labels first",
    options: ["judge validation", "tracing", "routing", "instrumentation"],
    correctIndex: 0,
  },
  {
    termId: "eva-label-design",
    contextLabel: "teams thread, noisy judge",
    snippet:
      "uma: same answer scored 6 then 8\n" +
      "vic: drop the 1 to 10 scale\n" +
      "vic: better ___ is correct or incorrect with a definition for each",
    options: ["label design", "tracing", "routing", "span design"],
    correctIndex: 0,
  },
  {
    termId: "eva-production-monitoring",
    contextLabel: "post-launch review",
    snippet:
      "experiments looked great before launch\n" +
      "now we run the same evals on live traces as ___\n" +
      "scores dropped the day the data source changed",
    options: ["production monitoring", "an eval set", "instrumentation", "a regression"],
    correctIndex: 0,
  },

  // ─── Payer and PBM ───
  // Generic first names only. Every blank has exactly one right option.
  {
    termId: "pbm-star-ratings",
    contextLabel: "email from the plan cfo",
    snippet:
      "we finished at 3.5 overall\n" +
      "under ___ we need 4 or more for the quality bonus\n" +
      "what would it take to get there next year",
    options: ["star ratings", "mlr", "cut points", "pdc"],
    correctIndex: 0,
  },
  {
    termId: "pbm-cutpoints",
    contextLabel: "stars team thread",
    snippet:
      "ana: our statin rate went up two points\n" +
      "ben: we still lost the fifth star\n" +
      "ben: the ___ moved up again this year",
    options: ["cut points", "weights", "rebates", "tiers"],
    correctIndex: 0,
  },
  {
    termId: "pbm-pdc",
    contextLabel: "pharmacy outreach huddle",
    snippet:
      "kim: her fills covered 300 of 365 days\n" +
      "lou: so ___ is 82 percent\n" +
      "kim: she still counts as adherent",
    options: ["pdc", "mlr", "cmr", "supd"],
    correctIndex: 0,
  },
  {
    termId: "pbm-adherence-measures",
    contextLabel: "stars strategy email",
    snippet:
      "the three ___ for diabetes drugs, ras antagonists and statins each carry a weight of 3\n" +
      "that is where pharmacy outreach moves the overall rating most",
    options: ["adherence measures", "cahps measures", "process measures", "access measures"],
    correctIndex: 0,
  },
  {
    termId: "pbm-supd",
    contextLabel: "gap list review",
    snippet:
      "raj: 400 members with diabetes and no statin fill this year\n" +
      "mo: that hits ___\n" +
      "mo: let's send the prescriber letters this month",
    options: ["supd", "cmr", "pdc", "mlr"],
    correctIndex: 0,
  },
  {
    termId: "pbm-mtm-cmr",
    contextLabel: "mtm program update",
    snippet:
      "only 60 percent of enrolled members got a full medication review\n" +
      "we are adding pharmacist phone calls to raise the ___ completion rate",
    options: ["cmr", "pdc", "supd", "dir"],
    correctIndex: 0,
  },
  {
    termId: "pbm-mlr",
    contextLabel: "finance review notes",
    snippet:
      "part d spend on care and quality came in at 82 percent\n" +
      "that is under the 85 percent ___ floor\n" +
      "we owe the difference back to cms",
    options: ["mlr", "pdc", "star", "mac"],
    correctIndex: 0,
  },
  {
    termId: "pbm-rebate",
    contextLabel: "p&t prep note",
    snippet:
      "list price is 600 a month\n" +
      "net cost after the maker's ___ is closer to 350\n" +
      "the offer depends on preferred tier placement",
    options: ["rebate", "copay", "dispensing fee", "chargeback"],
    correctIndex: 0,
  },
  {
    termId: "pbm-spread-pricing",
    contextLabel: "state medicaid audit summary",
    snippet:
      "the pbm billed the state 40 dollars for the generic\n" +
      "it paid the pharmacy 12 and kept the rest\n" +
      "this is ___",
    options: ["spread pricing", "pass-through pricing", "a chargeback", "a rebate"],
    correctIndex: 0,
  },
  {
    termId: "pbm-pass-through",
    contextLabel: "contract renewal thread",
    snippet:
      "lea: no more spread\n" +
      "sam: then we move to ___ and pay a flat admin fee per claim\n" +
      "lea: plan pays exactly what the pharmacy gets",
    options: ["pass-through pricing", "spread pricing", "a mac list", "step therapy"],
    correctIndex: 0,
  },
  {
    termId: "pbm-mac-list",
    contextLabel: "independent pharmacy owner email",
    snippet:
      "we were paid 8 dollars on a generic we bought for 11\n" +
      "the pbm ___ price has not moved in weeks\n" +
      "can we appeal it",
    options: ["mac", "wac", "best", "dir"],
    correctIndex: 0,
  },
  {
    termId: "pbm-dir-fees",
    contextLabel: "pharmacy finance chat",
    snippet:
      "eve: we used to get clawed back months after the claim\n" +
      "fin: since 2024 those ___ have to be in the price at the counter\n" +
      "eve: at least now we see it on the claim",
    options: ["dir fees", "copay cards", "chargebacks", "admin fees"],
    correctIndex: 0,
  },
  {
    termId: "pbm-formulary-tier",
    contextLabel: "p&t committee note",
    snippet:
      "moving the brand from 4 to 3 drops the member copay by half\n" +
      "the maker raised its rebate to win the lower ___",
    options: ["tier", "pdc", "cut point", "mac"],
    correctIndex: 0,
  },
  {
    termId: "pbm-formulary-exclusion",
    contextLabel: "member services script",
    snippet:
      "starting january this brand is a ___ on your plan\n" +
      "your doctor can switch you to the preferred drug or request an exception",
    options: ["formulary exclusion", "step therapy", "prior authorization", "quantity limit"],
    correctIndex: 0,
  },
  {
    termId: "pbm-protected-classes",
    contextLabel: "p&t committee note",
    snippet:
      "we cannot drop the new antipsychotic\n" +
      "it sits in one of the ___\n" +
      "part d has to cover all or substantially all of them",
    options: ["six protected classes", "specialty tiers", "adherence measures", "mac lists"],
    correctIndex: 0,
  },
  {
    termId: "pbm-prior-authorization",
    contextLabel: "pharmacy counter chat",
    snippet:
      "tech: claim rejected for the glp-1\n" +
      "rph: reject says ___ required\n" +
      "rph: call the office for the diagnosis paperwork",
    options: ["prior authorization", "refill too soon", "step therapy", "dir fee"],
    correctIndex: 0,
  },
  {
    termId: "pbm-step-therapy",
    contextLabel: "formulary change notice",
    snippet:
      "the new diabetes drug pays only after a trial of metformin\n" +
      "this ___ edit checks claims history automatically",
    options: ["step therapy", "quantity limit", "specialty tier", "spread pricing"],
    correctIndex: 0,
  },
  {
    termId: "pbm-specialty-pharmacy",
    contextLabel: "care team thread",
    snippet:
      "ivy: the biologic needs cold shipping and injection training\n" +
      "max: the plan routes it to its ___\n" +
      "ivy: ok, i'll send the script there",
    options: ["specialty pharmacy", "retail pharmacy", "mail-order generic pharmacy", "clinic stockroom"],
    correctIndex: 0,
  },
  {
    termId: "pbm-ira-part-d-redesign",
    contextLabel: "strategy offsite notes",
    snippet:
      "since the ___ our share above the cap is 60 percent\n" +
      "high-cost specialty management matters more than ever",
    options: ["ira part d redesign", "dir reform", "mlr rule", "340b expansion"],
    correctIndex: 0,
  },
  {
    termId: "pbm-prescription-payment-plan",
    contextLabel: "member services chat",
    snippet:
      "member: i can't pay 2,000 dollars on one fill\n" +
      "rep: you can join the ___\n" +
      "rep: you pay nothing at the counter and get monthly bills",
    options: ["medicare prescription payment plan", "copay card", "extra help", "step therapy"],
    correctIndex: 0,
  },
  {
    termId: "pbm-drug-price-negotiation",
    contextLabel: "rebate team email",
    snippet:
      "the maximum fair price on that brand started january 2026\n" +
      "after ___ our rebate on it is worth far less",
    options: ["drug price negotiation", "dir reform", "spread pricing", "step therapy"],
    correctIndex: 0,
  },
  {
    termId: "pbm-ncpdp-telecom",
    contextLabel: "claims design meeting",
    snippet:
      "dev: what does the pharmacy actually send us?\n" +
      "ops: a claim in the ___ format\n" +
      "ops: we answer paid or rejected with a reject code",
    options: ["ncpdp telecommunication", "ncpdp script", "x12 837", "hl7 fhir"],
    correctIndex: 0,
  },
  {
    termId: "pbm-bin-pcn",
    contextLabel: "pharmacy counter chat",
    snippet:
      "tech: keeps going to the wrong processor\n" +
      "rph: did you enter the ___ from the back of the card?\n" +
      "tech: no, that fixed it",
    options: ["bin and pcn", "npi", "ndc", "dea number"],
    correctIndex: 0,
  },
  {
    termId: "pbm-340b",
    contextLabel: "health center board update",
    snippet:
      "our ___ savings fund the sliding-fee pharmacy\n" +
      "we dispense through two contract pharmacies\n" +
      "we check every claim for duplicate medicaid discounts",
    options: ["340b", "mlr", "dir", "mac"],
    correctIndex: 0,
  },

  // ─── Pharma trade and channel ───
  // Generic first names only. Every blank has exactly one right option.
  {
    termId: "phc-wac",
    contextLabel: "brand team email",
    snippet:
      "pricing committee approved the launch ___ at 600 a month\n" +
      "that is the list price before any rebates or discounts\n" +
      "it loads to compendia on approval day",
    options: ["wac", "amp", "best price", "net price"],
    correctIndex: 0,
  },
  {
    termId: "phc-amp",
    contextLabel: "government pricing team chat",
    snippet:
      "lee: quarterly medicaid rebate is figured off ___\n" +
      "lee: 23.1 percent or the best price gap, whichever is bigger\n" +
      "dev: plus inflation since our increase",
    options: ["amp", "wac", "asp", "awp"],
    correctIndex: 0,
  },
  {
    termId: "phc-best-price",
    contextLabel: "contract review thread",
    snippet:
      "ana: the account wants 60 percent off for one health system\n" +
      "raj: that could reset medicaid ___\n" +
      "raj: model it before we answer",
    options: ["best price", "wac", "amp", "mac"],
    correctIndex: 0,
  },
  {
    termId: "phc-gross-to-net",
    contextLabel: "quarterly business review notes",
    snippet:
      "gross sales up 10 percent\n" +
      "net flat because ___ widened\n" +
      "rebates and copay support grew faster than volume",
    options: ["gross-to-net", "wac", "chargeback", "best price"],
    correctIndex: 0,
  },
  {
    termId: "phc-chargeback",
    contextLabel: "trade operations chat",
    snippet:
      "kim: wholesaler sold to the hospital at contract price\n" +
      "lou: so they'll file a ___ for the gap to wac\n" +
      "kim: matching it against the 867 now",
    options: ["chargeback", "rebate", "copay card", "service fee"],
    correctIndex: 0,
  },
  {
    termId: "phc-wholesalers",
    contextLabel: "launch readiness checklist",
    snippet:
      "distribution agreements signed with mckesson, cencora and cardinal health\n" +
      "the ___ have stock in every region before day one",
    options: ["big three wholesalers", "big three pbms", "specialty pharmacies", "gpos"],
    correctIndex: 0,
  },
  {
    termId: "phc-edi-852",
    contextLabel: "trade team thread",
    snippet:
      "mo: one dc is down to four days on hand\n" +
      "zoe: saw it in the ___ feed this morning\n" +
      "mo: let's ship extra before the weekend",
    options: ["852", "867", "ncpdp", "x12 837"],
    correctIndex: 0,
  },
  {
    termId: "phc-edi-867",
    contextLabel: "launch week update",
    snippet:
      "the ___ data shows which pharmacies bought us in week one\n" +
      "we also use it to validate chargebacks against contract prices",
    options: ["867", "852", "pde", "star"],
    correctIndex: 0,
  },
  {
    termId: "phc-bona-fide-service-fee",
    contextLabel: "legal review email",
    snippet:
      "the pharmacy data agreement passes as a ___\n" +
      "fair market value, itemized reports, nothing passed on to customers\n" +
      "so it is not a price concession",
    options: ["bona fide service fee", "chargeback", "rebate", "copay subsidy"],
    correctIndex: 0,
  },
  {
    termId: "phc-specialty-distribution",
    contextLabel: "channel strategy meeting",
    snippet:
      "pia: tablet goes open retail through the wholesalers\n" +
      "nat: and the injectable?\n" +
      "pia: cold chain plus training, so it follows ___",
    options: ["specialty distribution", "retail distribution", "mail order", "direct to consumer"],
    correctIndex: 0,
  },
  {
    termId: "phc-limited-distribution",
    contextLabel: "rare disease launch plan",
    snippet:
      "rems requires certified pharmacies only\n" +
      "we will run a ___ with two specialty pharmacies\n" +
      "fewer access points but much richer data",
    options: ["limited distribution network", "open distribution", "pbm mail order", "retail network"],
    correctIndex: 0,
  },
  {
    termId: "phc-copay-card",
    contextLabel: "patient services update",
    snippet:
      "commercial patients were walking away at a 150 dollar copay\n" +
      "with the ___ most now pay 25\n" +
      "it runs as a secondary claim at the counter",
    options: ["copay card", "chargeback", "prior authorization", "hub referral"],
    correctIndex: 0,
  },
  {
    termId: "phc-federal-program-exclusion",
    contextLabel: "pharmacy call center script",
    snippet:
      "caller has medicare part d\n" +
      "the offer terms carry a ___ for medicare, medicaid and other government plans\n" +
      "refer them to the independent charity list instead",
    options: ["federal program exclusion", "formulary exclusion", "best price exclusion", "rems restriction"],
    correctIndex: 0,
  },
  {
    termId: "phc-hub-services",
    contextLabel: "field team email",
    snippet:
      "offices can refer new patients to ___\n" +
      "they verify benefits, help with the prior authorization and set up the copay program\n" +
      "they do not promote the drug",
    options: ["hub services", "the wholesaler", "the pbm", "the p&t committee"],
    correctIndex: 0,
  },
  {
    termId: "phc-anti-kickback-statute",
    contextLabel: "compliance training thread",
    snippet:
      "eli: what if we pay pharmacies per new medicare script?\n" +
      "ann: that is exactly what the ___ forbids\n" +
      "ann: paying to induce federally paid business",
    options: ["anti-kickback statute", "phrma code", "rems", "sunshine act"],
    correctIndex: 0,
  },
  {
    termId: "phc-safe-harbor",
    contextLabel: "legal review email",
    snippet:
      "the data agreement fits the personal services ___\n" +
      "written contract, at least a year, fee method set in advance at fair market value",
    options: ["safe harbor", "best price", "rems", "cut point"],
    correctIndex: 0,
  },
  {
    termId: "phc-phrma-code",
    contextLabel: "field team chat",
    snippet:
      "sam: can we take the pharmacy team to a game?\n" +
      "kia: no, the ___ bars entertainment for hcps\n" +
      "kia: a short educational session is fine",
    options: ["phrma code", "x12 standard", "medicaid rule", "rems"],
    correctIndex: 0,
  },
  {
    termId: "phc-launch-readiness",
    contextLabel: "launch war room notes",
    snippet:
      "approval in 30 days\n" +
      "stock is in, but wac is not in compendia and the hub vendor is not signed\n" +
      "___ is red until both are done",
    options: ["launch readiness", "lifecycle management", "gross-to-net", "best price"],
    correctIndex: 0,
  },
  {
    termId: "phc-lifecycle-management",
    contextLabel: "brand strategy offsite",
    snippet:
      "year three plan: once-daily form plus a new indication\n" +
      "that is our ___ path\n" +
      "the new studies may also earn three years of exclusivity",
    options: ["lifecycle management", "launch readiness", "channel data", "gross-to-net"],
    correctIndex: 0,
  },
  {
    termId: "phc-brand-plan",
    contextLabel: "budget review email",
    snippet:
      "the pharmacy program ties to the new patient starts goal in the ___\n" +
      "finance funded it in the aop for next year",
    options: ["brand plan", "p&t note", "rems", "label"],
    correctIndex: 0,
  },
  {
    termId: "phc-market-access-vs-account-management",
    contextLabel: "org chart walkthrough",
    snippet:
      "access won the pbm formulary deal\n" +
      "the pharmacy chains sit with the account team\n" +
      "knowing the split between ___ tells you who to call",
    options: ["market access and account management", "medical and legal", "sales and marketing", "fda and cms"],
    correctIndex: 0,
  },
  {
    termId: "phc-pharmacy-kpi-review",
    contextLabel: "account manager agenda",
    snippet:
      "q3 ___ with the chain\n" +
      "abandonment, time to fill and refill adherence versus targets\n" +
      "then compare to last quarter",
    options: ["kpi review", "p&t review", "pbm audit", "board inspection"],
    correctIndex: 0,
  },
  {
    termId: "phc-acip",
    contextLabel: "vaccine team thread",
    snippet:
      "max: uptake jumps once the ___ is adopted by cdc\n" +
      "ivy: then most plans have to cover it at no cost\n" +
      "max: and part d too",
    options: ["acip recommendation", "fda approval", "wac change", "rems"],
    correctIndex: 0,
  },
  {
    termId: "phc-pharmacist-immunization-authority",
    contextLabel: "state rollout planning",
    snippet:
      "in state a pharmacists vaccinate adults under protocol\n" +
      "in state b kids need a prescription\n" +
      "___ is set state by state",
    options: ["pharmacist immunization authority", "acip", "part d coverage", "rems"],
    correctIndex: 0,
  },
  {
    termId: "phc-vaccines-part-b-vs-part-d",
    contextLabel: "pharmacy billing question",
    snippet:
      "tech: flu and shingles for the same medicare patient?\n" +
      "rph: flu bills to part b\n" +
      "rph: shingles bills to ___",
    options: ["part d", "part b", "part a", "medicaid"],
    correctIndex: 0,
  },

  // ─── PMP exam drill ───
  // Each snippet follows the term row in 20261208220000_add_pmp_drill.sql,
  // which names the public source for every term.
  {
    termId: "pmp-servant-leadership",
    contextLabel: "pmp study group",
    snippet:
      "ana: question 12 says the team is blocked by a tooling problem\n" +
      "raj: pick the answer where the pm clears the blocker\n" +
      "ana: right, ___ over command and control",
    options: ["servant leadership", "transactional leadership", "laissez faire", "micromanagement"],
    correctIndex: 0,
  },
  {
    termId: "pmp-team-charter",
    contextLabel: "district project channel",
    snippet:
      "pm: we keep fighting about meeting times and who decides\n" +
      "lead: let's write our ground rules down together\n" +
      "pm: good, that goes in the ___",
    options: ["team charter", "project charter", "risk register", "issue log"],
    correctIndex: 0,
  },
  {
    termId: "pmp-stakeholder-register",
    contextLabel: "rollout planning",
    snippet:
      "kim: facilities says nobody told them about the installs\n" +
      "pm: they were never listed with their interests or how to reach them\n" +
      "pm: adding them to the ___ today",
    options: ["stakeholder register", "issue log", "work breakdown structure", "product backlog"],
    correctIndex: 0,
  },
  {
    termId: "pmp-power-interest-grid",
    contextLabel: "pmp study group",
    snippet:
      "sam: high power, low interest goes where?\n" +
      "lee: keep satisfied\n" +
      "sam: and the store teams are high interest, low power on the ___",
    options: ["power interest grid", "raci chart", "risk matrix", "burndown chart"],
    correctIndex: 0,
  },
  {
    termId: "pmp-raci-chart",
    contextLabel: "vendor approval thread",
    snippet:
      "ops: three of us thought someone else was signing\n" +
      "pm: let's mark who does it, who owns it, who weighs in and who just hears\n" +
      "pm: one a per row on the ___",
    options: ["raci chart", "gantt chart", "power interest grid", "control chart"],
    correctIndex: 0,
  },
  {
    termId: "pmp-wbs",
    contextLabel: "remodel planning",
    snippet:
      "lead: fixtures, technology, signage, staffing\n" +
      "lead: then each of those down to work packages\n" +
      "pm: perfect, that is our ___",
    options: ["work breakdown structure", "product backlog", "risk register", "network diagram"],
    correctIndex: 0,
  },
  {
    termId: "pmp-critical-path",
    contextLabel: "go-live status",
    snippet:
      "pm: signage is late but it has ten days of float\n" +
      "pm: the install slip is the real problem\n" +
      "pm: install is on the ___",
    options: ["critical path", "product backlog", "issue log", "scope baseline"],
    correctIndex: 0,
  },
  {
    termId: "pmp-total-float",
    contextLabel: "schedule review",
    snippet:
      "sched: early start day 10, late start day 16\n" +
      "pm: so a four day slip does not touch the finish\n" +
      "sched: right, six days of ___",
    options: ["total float", "lag", "lead time", "velocity"],
    correctIndex: 0,
  },
  {
    termId: "pmp-schedule-compression",
    contextLabel: "steering call notes",
    snippet:
      "sponsor: two weeks earlier, same scope\n" +
      "pm: we can overlap training with install and pay for a second crew\n" +
      "pm: that is ___, with more cost and more risk",
    options: ["schedule compression", "scope creep", "resource leveling", "rolling wave planning"],
    correctIndex: 0,
  },
  {
    termId: "pmp-management-reserve",
    contextLabel: "budget thread",
    snippet:
      "pm: the warehouse flood was never on our risk list\n" +
      "pm: so contingency does not cover it\n" +
      "pm: asking the sponsor to release ___",
    options: ["management reserve", "planned value", "earned value", "sprint budget"],
    correctIndex: 0,
  },
  {
    termId: "pmp-planned-value",
    contextLabel: "month two status",
    snippet:
      "fin: baseline says ten conversions done by now at 10k each\n" +
      "fin: so ___ is 100k\n" +
      "pm: and we finished eight",
    options: ["planned value", "earned value", "actual cost", "budget at completion"],
    correctIndex: 0,
  },
  {
    termId: "pmp-earned-value",
    contextLabel: "month two status",
    snippet:
      "fin: eight conversions finished, budgeted at 10k each\n" +
      "fin: ___ is 80k no matter what we spent\n" +
      "pm: and actual cost is 100k",
    options: ["earned value", "planned value", "actual cost", "estimate at completion"],
    correctIndex: 0,
  },
  {
    termId: "pmp-cpi",
    contextLabel: "pmp study group",
    snippet:
      "ana: ev 80k, ac 100k\n" +
      "raj: ev over ac is 0.8\n" +
      "ana: so ___ is 0.8, over budget",
    options: ["cpi", "spi", "tcpi", "eac"],
    correctIndex: 0,
  },
  {
    termId: "pmp-spi",
    contextLabel: "pmp study group",
    snippet:
      "ana: ev 80k, pv 100k\n" +
      "raj: ev over pv is 0.8\n" +
      "ana: so ___ is 0.8, behind plan",
    options: ["spi", "cpi", "bac", "vac"],
    correctIndex: 0,
  },
  {
    termId: "pmp-eac",
    contextLabel: "forecast email",
    snippet:
      "fin: budget at completion is 190k and the index is 0.8\n" +
      "fin: if the overrun keeps going, 190 divided by 0.8\n" +
      "fin: ___ is 237.5k",
    options: ["eac", "bac", "pv", "etc"],
    correctIndex: 0,
  },
  {
    termId: "pmp-product-owner",
    contextLabel: "dashboard team chat",
    snippet:
      "dev: two store leaders want their feature first\n" +
      "sm: not our call\n" +
      "sm: the ___ orders the backlog",
    options: ["product owner", "scrum master", "sponsor", "project coordinator"],
    correctIndex: 0,
  },
  {
    termId: "pmp-product-backlog",
    contextLabel: "dashboard team chat",
    snippet:
      "dev: a store leader just emailed a new chart idea\n" +
      "sm: don't pull it into this sprint\n" +
      "sm: add it to the ___ and the po will order it",
    options: ["product backlog", "issue log", "change log", "sprint review"],
    correctIndex: 0,
  },
  {
    termId: "pmp-sprint",
    contextLabel: "dashboard team chat",
    snippet:
      "po: the refill report is the goal for this one\n" +
      "dev: two weeks, demo on friday\n" +
      "po: anything new waits for the next ___",
    options: ["sprint", "phase gate", "milestone", "release train"],
    correctIndex: 0,
  },
  {
    termId: "pmp-velocity",
    contextLabel: "forecast thread",
    snippet:
      "sm: we finished 28, 31 and 30 points the last three sprints\n" +
      "sm: 120 points left in the backlog\n" +
      "sm: at this ___ that is about four sprints",
    options: ["velocity", "burn rate", "cycle time", "lead time"],
    correctIndex: 0,
  },
  {
    termId: "pmp-hybrid-approach",
    contextLabel: "kickoff notes",
    snippet:
      "pm: installs run on a fixed plan with dates\n" +
      "pm: the dashboard runs in two week sprints\n" +
      "pm: so this is a ___",
    options: ["hybrid approach", "waterfall approach", "kanban approach", "phase gate approach"],
    correctIndex: 0,
  },
  {
    termId: "pmp-change-control-board",
    contextLabel: "change request thread",
    snippet:
      "sponsor: can we add one more store to the rollout?\n" +
      "pm: writing up the cost and schedule impact now\n" +
      "pm: the ___ reviews it thursday",
    options: ["change control board", "scrum team", "product owner", "pmo audit"],
    correctIndex: 0,
  },
  {
    termId: "pmp-risk-register",
    contextLabel: "vendor thread",
    snippet:
      "vendor: shipping might run late next month\n" +
      "pm: nothing has slipped yet\n" +
      "pm: adding it to the ___ with an owner and a backup supplier",
    options: ["risk register", "issue log", "change log", "lessons learned register"],
    correctIndex: 0,
  },
  {
    termId: "pmp-threat-responses",
    contextLabel: "pmp study group",
    snippet:
      "lee: avoid, transfer, mitigate, accept\n" +
      "sam: plus escalate when it is above the project\n" +
      "lee: those are the ___",
    options: ["threat responses", "opportunity responses", "conflict modes", "quality tools"],
    correctIndex: 0,
  },
  {
    termId: "pmp-opportunity-responses",
    contextLabel: "pmp study group",
    snippet:
      "lee: exploit, enhance, share, accept\n" +
      "sam: each mirrors one on the threat side\n" +
      "lee: those are the ___",
    options: ["opportunity responses", "threat responses", "contract types", "estimating methods"],
    correctIndex: 0,
  },
  {
    termId: "pmp-issue-log",
    contextLabel: "install day",
    snippet:
      "lead: the truck did not show\n" +
      "pm: that risk just happened, running the backup plan\n" +
      "pm: moving it to the ___ with an owner and a date",
    options: ["issue log", "risk register", "product backlog", "stakeholder register"],
    correctIndex: 0,
  },
];

// ─── lookup helpers ──────────────────────────────────────────────────────────
//
// Index built once at module load. Mirrors the `xworld.ts` / `spotted-matcher`
// pattern — pure module-level state, no React, callable from anywhere.

// Shown without em dashes or semicolons (Kevin, 2026-11-03). Chat snippets
// keep their lowercase voice, so nothing is capitalized.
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
