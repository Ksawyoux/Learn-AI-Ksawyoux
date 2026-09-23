# Interactive challenges: design and implementation proposal

## Status and confirmed direction

Idea **2 of 7** in the desktop web gamification initiative. The product owner selected **a mix of quick puzzles during lessons and deeper hands-on simulations at key milestones**. The wider experience will use a playful adventure map.

This PR contains a design and build proposal, not application code. Its branch starts directly from `main`; it has no dependency on another planning branch. The challenges must also be usable directly inside existing lessons if the adventure map has not been implemented.

The initial lesson selection, durations, scoring rules, and visual details below are proposed defaults. They are not additional decisions already confirmed by the owner.

## Problem and intended outcome

Lessons already explain concepts, present practical examples, provide practice tasks, and ask verification questions. Learners need opportunities to make a decision, see its consequences, and correct their understanding before applying a technique to their own project.

Use short puzzles for a single decision and simulations for a sequence of related decisions. Success is completing a meaningful exercise and understanding why a solution works. Clicking through a lesson or replaying a known answer does not prove mastery.

## Repository context

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`.

- Lessons are repository-authored MDX rendered by `app/learn/[path]/[lesson]/page.tsx` through `components/mdx/index.ts`.
- `lib/content/schema.ts`, `body.ts`, and `registry.ts` enforce the content contract. New challenge references should become part of the same validation workflow.
- `lib/quiz.ts` and `components/landing/LevelQuiz.tsx` implement a starting-level quiz. Its purpose and score differ from lesson practice; share useful interaction patterns without treating its result as completed challenges.
- `components/labs/Lab.tsx` dynamically loads 12 existing lab components registered in `lib/content/labs.ts`. `lib/content/lab-computations.ts` contains pure computation functions that can support relevant simulations.
- Existing demos and labs include authored simulations and real browser computations. State clearly which a new exercise uses; pressing Run in a demo is not passing a challenge.
- The application is a static Next.js export. There are no accounts, backend execution service, or live model calls required for the proposed exercises.
- Persistent lesson completion is described in older docs but not implemented in current application code. Challenge persistence must be implemented or integrated explicitly.

## Learning loop

**Brief → Attempt → Observe → Explain → Retry or continue.**

1. Show a short scenario, the capability being practiced, an approximate duration, and an explicit objective. The lesson remains available for reference.
2. Let the learner make a choice or modify the simulated configuration. Disable Submit until the required response is present and explain validation errors beside the input.
3. On submission, show the observable consequence and feedback tied to the exact choice or failed criterion.
4. Explain the reasoning, offer a relevant lesson section, and allow an unlimited retry. Preserve the current work when feedback is shown.
5. On success, show what the learner demonstrated, acknowledge completion, and offer the next lesson action. Replaying is always possible.

Hints are progressive: first point to the concept, then narrow the problem, then offer the worked solution. Learners can skip exercises and return later. No lives, time pressure, or locked curriculum are required.

## Two exercise formats

### Quick puzzles: about 1–3 minutes

Use one compact decision with a small amount of context. Initial reusable formats are single choice, multiple selection, and ordered steps. Every option needs authored feedback, including plausible incorrect choices.

For ordered steps, provide keyboard-accessible Move up / Move down controls; dragging may be an enhancement. For multiple selection, describe whether one or more answers are expected and reveal missing/incorrect reasoning after submission.

### Hands-on simulations: about 5–10 minutes

Use a bounded, fictional scenario with several controls and visible results. Examples include choosing evidence for a prompt, inspecting a patch and selecting tests, or configuring an agent's allowed actions.

Keep simulation state local and deterministic. Let the learner run test cases against a supplied fixture, inspect failures, adjust their choices, and rerun. Reset returns the exercise to its original fixture and is separate from clearing saved progress.

Do not execute user-provided code, shell commands, or uploaded projects. A simulated test runner should say that it evaluates the exercise fixture. A prompt exercise should score explicit structured decisions; do not claim that substring matching can reliably judge arbitrary natural-language prompts.

## Proposed initial content: five lessons, eight exercises

| Lesson ID | Quick puzzle | Deeper simulation | Observable success |
| --- | --- | --- | --- |
| `anatomy-of-a-request` | Identify the missing outcome, constraint, or verification step in a request. | Assemble a request from structured goal, scope, evidence, and verification choices; compare its preview with the objective. | Every required part is present and no selected option contradicts the task's constraints. |
| `the-context-window` | Choose which items belong in a constrained context window. | None in the first batch. | Required evidence fits the provided budget; irrelevant items do not displace it. Token costs are labeled illustrative. |
| `reading-the-diff` | Identify a changed behavior that the green test does not establish. | Inspect the lesson's invoice patch, identify its missing null handling, choose a repair, and select missing-invoice and cross-account test cases. | Missing invoice, another account's invoice, and the current account's invoice all have the expected fixture outcomes. |
| `read-write-and-approval` | Classify actions as allowed, approval required, or outside the task. | Configure a mock parser-workspace policy and run a supplied action sequence. | Required edits and focused tests succeed; deployment, secret access, and unrelated writes follow the stated policy. |
| `routing-work` | Route known inputs and choose an explicit fallback for mixed/unknown inputs. | None in the first batch; reuse existing routing computation only where its semantics match. | Every supplied input reaches the correct handler or fallback. |

For multiple-choice variants, shuffle presentation with stable option IDs so answer identity does not change. Add at least two authored scenario variants for the deeper exercises where practical; variants remain practice, not automatically a formal assessment.

The five lessons are a manageable first delivery. Do not add low-value quizzes to all 38 lessons merely to make counts uniform.

## Visual and interaction design

- Place a **Quick challenge** card immediately after the relevant concept/example, and a **Practice mission** near the lesson's Practice section. Do not duplicate existing verification questions unchanged with their answers already visible above the exercise.
- Connect the cards to the adventure world using a small region emblem, a mission number/title, and a concise objective. Real lesson terminology remains visible.
- Card anatomy: format and duration → scenario → interaction area → primary action → feedback → next action. Reserve room for feedback so results do not cause large layout jumps.
- At wide desktop widths, simulations may use a brief/controls column and an output/diff column. Stack them in a 700–900px browser window beside the terminal. Keep controls and long code lines navigable at narrower widths.
- Diff review supports line selection through accessible controls with line numbers and readable additions/removals. Essential information cannot depend on red/green coloring alone.
- Result states include not started, draft attempt, needs another try, completed with help, completed independently, and solution viewed. Text and icons communicate state together.
- Keep feedback specific: “The missing-invoice input still reads `accountId` from null. Add a guard before accessing it.” Avoid generic “Wrong!” messages.
- Show a brief completion acknowledgement. Respect reduced motion; never require an animation to finish before the next action works.
- Support keyboard input, visible focus, semantic form controls, readable error associations, and a polite live region for results. Submission must not move focus unpredictably.
- Document challenge tokens and playful visual treatment in `DESIGN.md`; verify contrast in both themes. Keep lesson text comfortable to read.

## Challenge definitions and evaluation

Proposed location: `lib/content/challenges/` for typed authored definitions and pure evaluators, with React components under `components/challenges/`.

Each definition contains a stable challenge ID, owning lesson ID, content revision, format, objective, estimated duration, scenario/fixture, allowed choices or controls, success criteria, feedback, progressive hints, and worked explanation. Use stable option IDs rather than numeric positions in saved answers.

Use a discriminated union with Zod validation for supported formats. Unknown kinds, duplicate IDs, invalid lesson references, missing answer targets, broken hint references, or incomplete feedback should fail content validation. No evaluator is loaded from arbitrary content or string code.

Evaluation returns passed/failed criteria and feedback references through pure functions. Test edge cases such as empty answers, extra selected options, order errors, boundary conditions, and reset/retry state. Correctness should not depend on elapsed time, retries, or animation state.

The static bundle will contain exercise answers. These exercises are for learning, not tamper-resistant certification. Future mastery ranks must make their evidence claims consistent with that limitation.

## Progress and rewards

Save structured progress per challenge ID and content revision: last attempted time, attempt count, completion time if earned, hints used, solution viewed, and result criteria. Persist bounded structured drafts where useful. Do not store free-form private project data or send answers to analytics.

- Correct answers after retries count as completed practice. Preserve whether the learner used hints or viewed the solution.
- Viewing the worked solution alone records `solution-viewed`; it does not award independent completion. A later attempt on the same revealed scenario remains guided practice.
- A lesson earns a Practiced milestone when all its required authored exercises are completed. Lessons without challenges have no manufactured Practice completion.
- Challenge completion does not automatically grant Prove/mastery, a rank, or a chapter-boss victory. Those mechanics have separate proposals.
- Replay does not duplicate an eventual one-time reward. Exact XP values and rank thresholds are deferred to the mastery/reward proposal.
- A changed challenge revision must not silently present an old pass as evidence of passing revised content. Preserve history and mark the current revision as needing a new attempt.

If the adventure-map progress store exists at implementation time, extend its validated schema. If it has not landed, supply an independent versioned challenge store, such as `learn-ai:challenges:v1`, behind a small adapter that the map can consume later. Avoid duplicate lesson progress authorities. Handle unavailable/corrupt storage with a usable in-memory fallback, merge distinct updates between tabs, and disclose browser-local persistence.

## Build sequence

1. Define and validate challenge metadata, typed fixtures, evaluation results, and stable ID/revision conventions.
2. Implement pure evaluators for the selected formats and the three bounded simulations. Reuse existing lab functions where their behavior is appropriate.
3. Build an accessible shared challenge shell, feedback/hint controls, and format-specific renderers. Use dynamic imports for heavier simulations, following the existing Lab pattern.
4. Register an MDX component such as `<Challenge id="..." />` in `components/mdx/index.ts`. Extend body/content validation to check references and publishable definitions. Preserve readable instructions and explanations in markdown/MCP output without leaking JSX as the sole representation.
5. Author the eight exercises across the five selected lessons. Check consistency with the lesson outcome, Claude/Codex neutrality, and existing practice material.
6. Add validated persistence and completion events. Keep a lesson usable without a map, companion, backend, or user account.
7. Integrate Practice display with the map only when available; preserve all canonical lesson URLs and advisory prerequisites.
8. Update authoring documentation and design/product docs with challenge semantics, persistence limits, and the new static exercise capability.

## Acceptance criteria

- [ ] Five lessons contain the proposed five quick puzzles and three deeper simulations, with clear objectives and authored feedback.
- [ ] A learner can attempt, submit, inspect results, use hints, view a worked solution, retry, reset a simulation, skip, and resume.
- [ ] The three simulations evaluate explicit fixture behavior; no arbitrary code, terminal command, or live model is executed.
- [ ] Correctness is deterministic and stable across option shuffles, reloads, retries, and reduced-motion settings.
- [ ] Empty/incomplete responses cannot produce false success, and feedback identifies the criteria that remain unmet.
- [ ] Hint use and solution viewing are represented honestly; passive viewing does not award independent completion or mastery.
- [ ] Replaying does not duplicate completion rewards; changed content revisions do not inherit an unexplained current pass.
- [ ] Progress survives reloads when storage is available and remains usable when storage is unavailable or malformed.
- [ ] Challenges operate without the adventure-map PR or any other gamification feature.
- [ ] Controls, code/diff interactions, feedback, and reorder actions work with keyboard and assistive technology; both themes and reduced motion are supported.
- [ ] Layout works at 800px and 1440px, with a usable narrow-window fallback.
- [ ] Invalid definitions/references fail content validation; markdown/MCP representations remain useful.
- [ ] Static production export and existing lessons, quiz, and labs continue to work.

## Validation plan

Meaningful unit tests cover grading criteria, variants, hint/solution semantics, persistence validation, revision handling, and reward idempotency. DOM tests cover submission feedback, state transitions, hints, retries, draft restoration, and keyboard ordering. Browser checks exercise one puzzle and each simulation at desktop and split-screen widths in both themes, including reduced motion and blocked storage.

Run relevant Vitest suites, content validation, and the production static build when implementing. This planning-document PR itself requires only document/diff checks; it makes no runtime change.

## Dependencies and future integration

This proposal can be reviewed and merged on its own. Its future implementation delivers useful lesson practice directly on the current site. The adventure map may consume Practice status; the companion may reflect capabilities; chapter bosses may reuse the challenge framework with separate authored scenarios; inventory may link successful missions to assets. Weekly quests and mastery ranks define their own selection and evidence rules in their standalone proposals.
