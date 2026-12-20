# jargon: speak the room

Jargon is a spaced-repetition app for people who want to understand the technical vocabulary they hear at work.

It combines plain-language lessons, quizzes and scheduled review. The experimental personalization pipeline checks generated explanations and falls back to the standard lesson when a rewrite is held or fails. Learning benefit has not been measured.

## How it works

This repository holds the app people use: the lessons, quizzes, review schedule, Concept Atlas and the screens around them. Everything that calls an AI model runs on a private backend. That backend writes the personalized explanations and checks them, grades written sentences, answers lesson questions and proposes new terms. Its prompts, database schema and evaluation sets are kept in a private repository, so this copy shows how the product looks and behaves without publishing the parts that make it work.

## Try it

[Try a lesson](https://jargon.kvmadden.com/demo) without an account. Compare a retry with a separate request, then decide whether an order was credited twice. You can also explore [AIGP precision and recall](https://jargon.kvmadden.com/demo?study=learn-aigp), [CPHQ control limits](https://jargon.kvmadden.com/demo?study=cphq), [PMP earned value](https://jargon.kvmadden.com/demo?study=learn-pmp) or [CSPO product decisions](https://jargon.kvmadden.com/demo?study=learn-cspo).

Each sample explains your choices and lets you revisit missed or flagged cases. These examples run in your browser without model calls. Leaving the sample clears its progress. The [Concept Atlas](https://jargon.kvmadden.com/atlas) is also public. An invitation opens the full study workspace.

The [case study](https://kvmadden.com/projects/jargon/#try) shows recorded examples of how the checker performed.

To run locally, use Node 24, copy `.env.example` to `.env.local` and set a Supabase URL and anon key. Without the private backend, a local run includes the guest lessons and the Concept Atlas.

```sh
npm ci
npm run dev
```

Open the address Vite prints. The AI features need the private backend. They are not needed for the checks below.

## How it was tested

Unit and component tests cover learning behavior and failure handling, and CI also checks the build. The backend's type checks, database migration tests and access rules run in the private repository. The saved personalization evaluation exposed errors the verifier accepted. Replaying those outputs tests later safeguards on development data, not unseen examples. There is no measured learning benefit or new blind accuracy result.

```sh
npm test
npm run build
```

See the [evaluation method](docs/evaluation.md) for the limitations and the evidence still needed.

<details>
<summary>Features, technical guide and historical evaluation</summary>

## The problem

Software and AI vocabulary moves faster than anyone can look it up. People in adjacent roles (product, operations, clinical, finance) sit in rooms where "RAG", "webhook", "RLS" and "eval" fly past. They hold back questions, lose the thread, and make weaker decisions. Glossaries are static, generic, and forgotten by the next meeting. Fluency comes from repeated, relevant exposure, which a glossary does not give you.

## What it does

- **Learn and quiz.** Short lessons and quiz cards over 600+ curated terms across coding, AI, and enterprise tooling (Git, APIs, cloud, data, security, LLMs, agents, Microsoft 365 and Power Platform, and more).
- **Spaced repetition.** An SRS and mastery engine schedules reviews, tracks streaks and XP, and shows progress per learning path. `src/lib/fsrs-calibration.ts` also provides pure zero-dependency FSRS-5 power-law forgetting-curve math ($R(t, S) = (1 + \frac{19}{81}\frac{t}{S})^{-0.5}$, exact target-retention interval inversion $I(r, S)$, and 19-parameter stability and difficulty updates) alongside Rogan-Gladen imperfect-verifier prevalence calibration ($\hat{\theta} = \text{clamp}_{[0,1]}((\hat{p}_{\text{obs}} + q_0 - 1)/(q_1 + q_0 - 1))$ with delta-method standard errors and confidence intervals against human expert audit strata).
- **Say it in your own words.** Sentence-writing cards are graded on whether you used the term correctly, with feedback instead of a bare right/wrong.
- **Personalized explanations.** A short profile (job, interests, background) drives a rewrite of each term's definition, "why it matters", and example sentence, using analogies from your world.
- **Concept atlas.** A public, source-backed reference map of AI and engineering concepts, with review dates so stale entries are visible.
- **Spotted in the wild.** Paste a meeting transcript and see which known terms appeared.
- **Gift mode.** An invited user can set up a pre-filled profile for someone else and send a magic-link invite.
- **Guided programs.** A multi-module course (currently an eight-module agentic-era track) layered on the same term engine.
- **Feedback loop.** Learners can report a bad analogy or ask a question inside a lesson, and reports are stored for review.

## How the AI parts work

All model calls run server-side in Supabase Edge Functions, which live in the private repository. The browser never holds an API key. Every function checks the caller's Supabase JWT and an `allowed_users` table before it spends anything. Monthly per-user and global spend caps are checked against logged costs, priced at list price from one table. `personalize-term` also refuses a request whose own worst case could cross a cap. Requests running at the same time are not reserved against each other, so a burst can still overrun a cap. An atomic reservation in Postgres is still open. When a cap is hit or a call fails, the app returns the canonical text instead of an error, and a sentence the grader could not grade is recorded as ungraded, not as a grade.

- **`personalize-term`** writes a personalized version of a term for one user (prompt version 11). It runs only when the learner's profile matches a supported field (nurse, pharmacist, pharmacy technician or teacher) and a person has vetted a comparison for that term and field. Otherwise the learner gets the standard lesson and the page says why. Every bank entry is still a draft, so no personalized lesson is offered until someone reviews them. The rewrite must use the vetted comparison word for word. Pass 1 generates a candidate with Claude from the canonical entry plus the user's profile, sent as a JSON data block. Pass 2 is a verifier call that grades 8 criteria and lists any claim about the learner's own field it cannot support, and any canonical statement it doubts. The accept decision is computed in code from the criteria, not taken from the model's own summary. A deterministic claim gate then reads every sentence and fails closed. A sentence about the learner's field is held unless the verifier quotes it as supported. An analogy into the field, or a restriction about it (only, only if, never, restricted to, unless, locked out and similar) that no canonical sentence states, is held even when the verifier vouches for it. A claim the verifier marked unsupported is held. A held or failed rewrite gets one regeneration with the objections, and otherwise the learner sees the canonical text and the log row is marked `needs_review`. Accepted results are cached per user and term. A stale or reported rendering is never shown. See `docs/verification.md`.
- **`grade-sentence`** grades a learner's sentence as pass, partial, or fail with feedback. A timeout, an error, the spend cap, an unreadable reply or a tier that disagrees with its score returns `ungraded`, which writes no progress and earns no XP.
- **`ingest-terms`** is a weekly cron-triggered pipeline that proposes new terms. Claude Sonnet drafts candidates weighted toward under-covered paths. Claude Opus verifies accuracy, then relevance to the domain goals. Claude Haiku independently rewrites the one-line definition with no context, and an OpenAI embedding similarity screen (cosine at or above 0.85, one-line definitions only) compares the two. Every gate fails closed, each cycle has its own budget, and learners do not see a generated term until a person reviews it.
- **`generate-term-etymology`** writes the "why it's called that" note with the same generate, verify, retry-once pattern.
- **`compose-gift-profile`** turns a free-text description of a person into a draft profile with a self-check pass. The sender reviews and edits everything.
- **`generate-job-followup`** asks one clarifying question with a few chip options after a user types their job.
- **`answer-lesson-question`** answers questions asked during a lesson.
- **`pick-lived-icons`** and **`generate-lived-icon-image`** choose motifs from a profile and generate a badge image (Claude for motifs, Gemini for the image), capped per user per day.
- **`report-analogy-issue`** stores a learner's complaint about an analogy, with the reported text, and deletes the cached rendering so it is never shown again.

Two design rules recur: bounded retries (at most one regeneration, each call wrapped in an `AbortController` timeout), and degrade-to-canonical on any failure. For `personalize-term` the prompts and the pass sequence live in their own modules. The Edge Function and the offline eval both run that pipeline, so the eval measures the same pass sequence, verifier parsing and gate. It does not run the cache, the backoff, the spend check or the SDK transport.

The `personalize-term` pipeline:

```mermaid
flowchart TD
    A["POST termId"] --> B{"JWT valid and<br/>user allowlisted?"}
    B -- no --> X["401 / 403"]
    B -- yes --> C["Load canonical term, profile,<br/>learned vocabulary"]
    C --> D{"Profile on and<br/>under spend cap?"}
    D -- no --> F["Return canonical text"]
    D -- yes --> P1["Pass 1: generate candidate"]
    P1 --> V1{"Pass 2: verifier,<br/>8 criteria + claim lists"}
    V1 --> G1{"Claim gate:<br/>every sentence"}
    G1 -- pass --> S["Cache per user and term,<br/>return personalized text"]
    V1 -- any criterion fails --> P3["Pass 3: regenerate with<br/>the objections"]
    G1 -- hold or revise --> P3
    P3 --> V2{"Pass 2 again,<br/>then the gate"}
    V2 -- pass --> S
    V2 -- fail --> F
    V2 -- hold --> H["Canonical text,<br/>row marked needs_review"]
    P1 -. "error, timeout,<br/>unparseable" .-> F
    V1 -.-> F
    P3 -.-> F
    S --> L[("personalize_log row")]
    F --> L
    H --> L
```

## Lesson style

The logo and term names stay lowercase. Section headings ("What it means", "In the wild", "Why it matters") use sentence case, with a soft divider between sections. Lesson sentences display in sentence case with full punctuation, a definition reads as one lead sentence plus bullets, and seven terms get a small diagram drawn in code (`src/lib/lesson-text.ts`, `src/components/lesson-body.tsx`, `src/components/concept-illustration.tsx`). The stored canonical text is not rewritten. It is formatted for display, and the prompts ask the model to write the same way.

Lesson text never shows an em dash or a semicolon, the canonical content and model output included. `plainPunctuation` turns a dash into a comma, a colon or a sentence break, and a semicolon into a sentence break, on the way to the screen. A test runs every seed lesson field and every curated scenario, transcript and conversation guide through it. No text on the lesson screens is smaller than 14px.

A diagram pill always has room around its text, and a flow sits on one line when it fits, centered in its box. When it does not fit, the flow becomes a centered vertical stack with down arrows instead of wrapping partway. A browser test checks every diagram at five screen sizes (`tests/e2e/lesson-layout.spec.ts`).

When a term is an abbreviation, an initialism, an acronym or a clipped word, the line right under its title says what it stands for, before the definition: "RLS stands for Row-Level Security", with the letters marked, or "Short for repository". The expansions are data on each term (`supabase/term-expansions.json`, loaded by a migration), so lessons written by the model show the same line. Kevin confirmed all 147 entries on 2026-11-03.

On a laptop or desktop the term page is a reading column of about 65 characters beside a quiet side panel with the diagram, the note about your field, the next step and related terms. Phones keep one column. At every size, search and feedback sit in an app bar at the top of the page, so nothing floats over the content. The speaker button sits on the title's line. The accent is the violet, and the term name is set in a mono face.

## Evaluation

The evaluation data, results and tools named in this section are kept in the private repository.

**Honest headline.** One development run on 2026-10-30 covered 79 of 120 planned items: 27 of 40 terms, no hard term, and 3 profiles written by the author, all with an empty learned vocabulary. The same model family generated and verified, and the verifier accepted 78 of 79. Of the 4 errors the rewrites introduced, the verifier caught **0 of 4** (95% CI 0-49%), and all 4 sat in outputs that used an analogy. Counting errors copied from wrong canonical entries, at least **9 of 78** accepted outputs (12%, 95% CI 6-20%) showed a learner a claim judged wrong. Only 5 of those 9 were confirmed by a person, after an AI screen flagged them, and 73 of the 78 accepted outputs never had an expert read. There was no baseline. There is no measured learning benefit.

The published figure "5 of 78 wrong (6.4%)" counted the 5 expert-confirmed outputs only. One of those 5 copied its error from the canonical text, and 4 more inherited errors were left out. The run cost **$2.92** at list price, about $0.037 per item. It logged $8.77 because the pricing constants were three times list price, and the budget guard stopped the run at 79 items on that inflated figure. All 120 items would have cost about $4.44.

| Set | Status | Used for |
| --- | --- | --- |
| `eval/results/2026-10-30.jsonl` (79 items) | Development data | The numbers above. The claim gate, the labels and the dev cases were all written after reading it. |
| `eval/data/dev-cases-v1.json` (25 cases) | Development data | Gate tests: each of the four failure kinds, a reworded version of each, false-hold guards and two documented gaps. |
| A blind, locked test set | Not built yet | The only set a headline can come from. `docs/evaluation.md` says what it needs. |

**What changed since that run.** The claim gate was built from those 4 introduced errors and then rebuilt after an outside review (round 2) showed that small rewordings passed it. It now holds any sentence about the learner's field the verifier does not quote as supported. Replayed over the saved outputs, it holds all 4 introduced errors either way, which is expected from a gate built from them. The 2026-10-30 verifier listed no claims, so the replay shows two bounds. With nothing vouched for, the gate holds 76 of 78 accepted outputs, including all 9 that the AI read-through judged correct. With every sentence vouched for, it holds 25 of 78, including 3 of those 9. A held rewrite shows the learner the canonical text, so the cost of a false hold is lost personalization. These are development results. The three wrong canonical entries are corrected (`docs/canonical-review.md`), and that correction still needs a person's review. How the new pipeline does on outputs it has never seen is unmeasured.

The full corrected report, generated from the saved rows, is `eval/results/2026-10-30-report.md`. The published summary, `eval/results/2026-10-30-summary.md`, stays as it was written, with its inflated costs, and `eval/frozen-artifacts.json` pins it and the run's inputs.

**What a fair evaluation needs** (details in `docs/evaluation.md`):

- A blind test set written by people or models that did not see this run, locked by hash before any scoring, and scored once.
- A baseline: the canonical text alone, and a plain rewrite with no personalization, judged the same way.
- A verifier from a different model family than the generator, compared against the current one.
- Expert review of a random sample of accepted outputs, not only the ones an AI screen flagged, done blind to the verifier's verdict.
- Hard terms, more profiles than the author's three, and learners with real learned vocabulary.

The offline tools that reproduce these numbers (the gate replay, the corrected report and the canonical audit) make no model calls and run in the private repository. A new run makes paid model calls and needs an explicit budget.

## Data handling

- **Sent to Anthropic:** the learner profile (job, education, interests, background, goals and where they meet the vocabulary), the term, sentences written for grading, questions asked in a lesson, and gift descriptions of another person. **Sent to OpenAI:** the one-line definitions of generated terms (ingest only). **Sent to Gemini:** badge image prompts built from profile motifs.
- **Stored in Supabase:** profiles, progress and cached renderings, `personalize_log` (every candidate, verdict and gate result, so text derived from the profile is in it), `analogy_reports` (the reported text and the complaint) and `compose_gift_log` (the recipient's name). The grade and lesson-question logs keep the term, score and status, not the learner's text.
- No retention period is set for these tables, and this repository documents no data terms with the model providers.
- Nothing in the app detects or removes patient, customer or other personal details. Learners should not type them into sentences, questions or profiles.

## What real-world use would need

- The blind evaluation in `docs/evaluation.md`, with a baseline and expert review of accepted outputs.
- A person working the `needs_review` queue and the canonical audit, with each decision recorded.
- A retention policy and provider data terms for the tables above.
- A boundary for lesson questions asked in clinical settings. The question function answers any question about a term and has no rule against clinical advice.
- Monthly cost at real usage. Personalizing the whole 646-term corpus once costs roughly $24 per learner at the 2026-10-30 list-price rate of about $0.037 per item, more than the default $5 per-user monthly cap, so a full corpus would personalize over several months.

## Stack

- React 18, TypeScript, Vite, React Router, Zustand, Tailwind CSS
- Supabase: Postgres with row-level security, Auth (magic link, optional Google), Edge Functions (Deno), Storage
- Anthropic Claude (Opus, Sonnet, Haiku), OpenAI embeddings, Gemini image generation
- Vitest and Testing Library for unit and component tests, Playwright for end-to-end, and SQL tests against the real migrations on PostgreSQL 17 in the private repository
- Vercel hosting and a weekly cron route (`api/cron/ingest-terms.ts`)
- PWA manifest and service worker, with optional Sentry

## Run it locally

Requirements: Node 24, which CI uses.

```sh
npm ci
cp .env.example .env.local      # then fill in values
npm run dev                     # prints a local address, which the dev CORS origins allow
npm test                        # unit and component tests
npm run build                   # type-check and production build
npm run lint                    # type check (no ESLint is configured)
```

CI (`.github/workflows/ci.yml`) uses a locked install and runs the unit and component tests and the production build. No step calls a model or needs a secret.

The backend (Edge Functions, migrations and evaluation) is not in this repository, so a local backend cannot be built from it. Every client variable is documented in `.env.example`. No secrets are committed.

## Content

The term corpus is generic. It covers public software, AI, and enterprise-tooling vocabulary, written for a general working audience. It contains no proprietary material. Example sentences use made-up people and scenarios.

## Project notes

- Sign-in is invite-only by design (an allowlist plus magic-link auth), so a public deployment shows the landing page and the concept atlas to visitors without an invite.
- Some comments reference earlier internal stage names (for example "Stage B+1"). They are release labels from the project's history.

## Development history

Built May to October 2026 over 296 commits in a private repository. The full history includes personal notes and private configuration, so this repository is a cleaned public snapshot. The evaluation and the changes described above were added for this release in October and November 2026. In December 2026 the backend, its schema and the evaluation files moved back to the private repository.

## Author

Built by Kevin Madden as a side project. Copyright Kevin Madden. All rights reserved. Shared for viewing as portfolio work. No license is granted to use, copy or modify.

</details>
