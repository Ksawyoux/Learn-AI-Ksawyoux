# Chapter boss missions: design and implementation proposal

## Confirmed direction and status

Idea **4 of 7** in the desktop web gamification initiative. The product owner chose **both** formats: a browser mission plus an optional challenge in the learner's own editor and terminal, with a special robot upgrade for completing the project challenge.

This PR contains a design and build proposal, not application code. Its branch starts directly from `main`, contains only this document, and can be reviewed and merged independently. Related planning proposals are the [adventure map (#17)](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/17), [interactive challenges (#18)](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/18), and [personal robot (#19)](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/19).

Mission names, scenarios, durations, reward art, grading details, and technical boundaries below are proposed defaults. The selected two-format experience is confirmed.

## Purpose and current context

Give each curriculum region a culminating mission that combines several skills in a fresh scenario. The browser mission lets a learner demonstrate decisions inside a controlled exercise. The project extension helps them apply those decisions to work they own.

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`:

- The four existing paths end with `your-first-real-task`, `research-and-verify`, `your-agent-workspace`, and `evaluating-agentic-systems`. Their practice tasks and reusable assets provide the foundation for four boss missions.
- `lib/content/registry.ts` supplies published lessons, order, canonical links, and capability metadata. Mission references should be validated against it.
- `components/labs/Lab.tsx` loads interactive labs, and `lib/content/lab-computations.ts` provides reusable pure calculations. The starting-level quiz in `lib/quiz.ts` serves a different purpose and must not become a boss score.
- The application is a static Next.js export with no account system, backend runner, or current lesson-completion store. Earlier gamification PRs are proposals, not deployed infrastructure.
- The typical browser is 700–900px wide alongside a terminal. Prerequisites are advisory and every lesson remains accessible.

## Learner journey

1. Each region has a distinctive final landmark labeled **Chapter mission**. A mission card shows the actual skills assessed, estimated time, recommended preparation, and browser/project options. Also expose missions from a plain `/missions` index and the relevant final lesson so the map is not required.
2. The briefing introduces a concrete problem and its success criteria. Browser and project progress are separate. Either option may be started first; the browser mission is the recommended starting point.
3. In the browser, the learner works through a multi-step scenario: inspect evidence, make decisions, run supplied cases, then review the result. Save between steps and allow pause/resume.
4. The result screen shows each criterion, its evidence, and targeted links to relevant lessons. Learners can retry freely, use guided support, or attempt a fresh variant.
5. Offer **Apply this to your project** with a downloadable brief and rubric. The learner does the work locally, runs their own checks, then returns to record completion against the rubric.
6. Show the earned milestone and optional robot reward, with **Equip now** or **Later** when robot customization is available. Both mission formats remain replayable.

Later regions and ordinary lessons never require a boss pass. “Recommended preparation” is not an access gate. Learning remains available after unsuccessful attempts.

## Proposed four missions

| Region | Browser mission | Optional project extension | Reward concept |
| --- | --- | --- | --- |
| Orientation / Basecamp | **Repair the launch sequence:** scope a small agent change, inspect a supplied patch with an unrelated edit, choose meaningful verification, and decide whether to accept it. | Make one bounded change in a chosen project, inspect the diff yourself, run the focused check, and explain the resulting behavior. | Browser: Launch emblem. Project: Builder tool-arm variant. |
| AI User / Observatory | **Restore the signal:** evaluate a supplied research brief containing current, outdated, contradictory, and unsupported claims; select evidence and form a supported decision. | Research one real project decision, open its critical sources, classify claims, and write a decision with a revisit condition. | Browser: Signal emblem. Project: Research visor variant. |
| AI Operator / Workshop | **Bring the workshop online:** configure a fictional workspace's instructions, memory, reusable skill, and permissions; test allowed work and denied actions in a scripted session. | Configure the corresponding pieces in a real workspace, start a fresh agent session, complete a small scoped task, and write a verification handoff. | Browser: Operator emblem. Project: Workshop backpack variant. |
| Agentic System Design / Systems Citadel | **Stabilize the citadel:** configure a bounded workflow, diagnose a supplied regression, and evaluate retrieval, tool trajectory, output, and refusal behavior separately. | Build or adapt one small workflow, record reference cases, run an evaluation harness, and explain what the result can and cannot establish. | Browser: Systems emblem. Project: Architect projector variant. |

Initial duration estimates: browser missions approximately 15–20, 20–25, 25–35, and 35–45 minutes respectively; project extensions approximately 30–45, 30–60, 45–90, and 90–180 minutes. These are author estimates to refine during content review, not measured completion times. Allow multiple sessions throughout.

### Concrete browser success criteria

- **Orientation:** scope excludes unrelated files; chosen repair satisfies the brief; verification covers the changed behavior and one relevant boundary; acceptance follows the supplied evidence. Terminal output is a fixture, not a command run on the learner's computer.
- **AI User:** each decision-critical claim maps to the correct supplied source and date/version; obsolete or contradicted claims cannot support the recommendation; unknowns remain explicit. Use authored source snapshots inside the exercise so evaluation is deterministic and does not rely on changing live pages.
- **AI Operator:** durable rules, changing facts, and repeatable skill are placed correctly; required edits and checks are allowed; secret reads, unrelated writes, and deployment are denied or gated according to the mission brief. Test both successful work and boundary violations.
- **System Design:** the supplied workflow routes supported inputs correctly, handles a failed branch deliberately, and applies its approval/refusal boundaries. Score retrieval, trajectory recall, trajectory precision, and output as distinct results; surface output-pass/trajectory-fail cases. Identify whether the supplied sample supports only a smoke check or a stronger regression claim. Reuse the existing sample-size calculation where appropriate.

Each browser mission should contain at least three decisions that depend on the same scenario. It should combine chapter knowledge rather than repeat an existing quick puzzle with different decoration. Author at least two equivalent variants per mission for meaningful replay.

## Project extension and evidence

Every extension includes a goal, prerequisites, scope, expected artifact, Claude/Codex-neutral workflow with platform-specific notes when necessary, a local verification checklist, and a review rubric. Reference the existing capstone lesson assets instead of creating contradictory versions.

Allow a learner to use a real project or a small repository-authored starter kit with fictitious data and documented setup. The website does not run their commands or upload their files. Provide a static Markdown brief they can keep beside the project.

The return form records a checklist of observable results and an explicit **I completed and checked these steps** confirmation. Learners may keep their detailed evidence in a local file using the downloadable template. Do not require repository access, artifact uploads, private code, or logs to claim the first-version reward.

Because the static site cannot inspect external work, display **Project completed — self-reported**. This can earn the promised cosmetic robot upgrade, but it must not be presented as independently verified mastery or a certificate. The saved record includes the rubric version and completed criteria, not the project contents.

For the System Design extension, a learner with an existing workflow may use their own real requests as in the current lesson; a newcomer can use an explicitly labeled supplied fixture dataset. Neither a small sample nor a synthetic fixture is represented as production reliability evidence.

Project instructions must preserve the learner's existing work. Recommend a clean branch or worktree and scoped, inspectable changes. Do not carry forward blanket working-tree discard commands from older lesson examples into the new mission brief.

## Assessment and retry rules

- Publish required criteria before an attempt. Grade deterministic structured choices and authored fixtures through pure evaluator functions; do not pretend to assess unrestricted prose with keyword matching.
- Require every essential criterion to pass. Show criterion-level outcomes rather than averaging a missed boundary into a passing overall percentage.
- Keep **Guided completion**, **Independent scenario pass**, and **Self-reported project completion** distinct in storage and UI.
- Feedback explains the failed criterion without initially exposing the exact solution. Hints or worked solutions are available on request. A pass using that assistance is guided.
- Once hints or a solution are exposed for a variant, that variant cannot later yield an independent pass merely by resetting it. Offer a fresh unassisted variant if available; otherwise continue guided practice. A previous failed attempt alone does not invalidate an unassisted pass if no solution-revealing feedback was given.
- Existing success remains in history when replaying. Failed or abandoned replays do not erase it. New content revisions require current-revision evidence and may mark older results as historical.
- A browser pass establishes success on the named scenario and revision. It is not tamper-resistant proof of general competence: answer definitions are part of a static client bundle.
- No timer, lives, limited retries, or required daily attendance. Pausing and taking time to consult lesson material are normal parts of learning; explicit hints/solutions determine guided status.

Future mastery ranks can consume independent scenario passes as narrowly scoped evidence. The rank proposal must define its own thresholds rather than treating every boss reward as proof of mastery.

## Design and interaction

- Each boss is a problem at a region landmark: a launch station, signal observatory, workshop control room, or systems citadel. Use the robot as the learner's helper and a brief celebration after success.
- The mission detail page has a readable briefing, preparation links, **Browser mission / Your project** choices, duration estimate, and visible resume state for each format.
- Browser workspace: step navigator, scenario/evidence area, interaction panel, and results panel. At wide widths, evidence and controls can sit side by side. At 700–900px, stack them with a compact persistent step indicator; preserve entered work when changing tabs or inspecting evidence.
- Use a criteria checklist or completed-stage indicator to represent progress. If a boss illustration changes as criteria are satisfied, its state must match the text checklist exactly.
- The project view reads as a practical brief with expandable rubric sections, download action, checklist, and self-report completion action. Keep the evidence limitation close to that action and to the resulting badge.
- Wrong decisions produce an explanation and recovery action. Avoid punitive language, sudden full-screen failure overlays, or loss of earned cosmetics.
- Completion shows which evidence state was earned and why. Rewards can be previewed even if the robot feature has not shipped; only show Equip when it works.
- Ensure keyboard access, accessible step labels, focus restoration, non-color-only result states, WCAG 2.2 AA contrast, both themes, and reduced-motion alternatives. Animations never delay continued work.

## Build approach

1. Add a typed mission catalog, for example `lib/content/missions/`, keyed by stable mission IDs and curriculum path IDs. Each definition includes revision, source lesson/capability IDs, preparation links, estimated duration, browser variants and criteria, project brief/rubric, and reward IDs.
2. Extend existing content validation with Zod schemas and checks for published references, duplicate IDs, missing feedback, unreachable steps, and invalid variant/criterion/reward mappings. Keep mission metadata separate from existing lesson-order metadata.
3. Reuse or extract the challenge shell, hint semantics, pure evaluators, and versioned attempt storage proposed in #18 when implemented. If they are absent, build the shared primitives required by missions instead of introducing a competing grading engine. Existing labs supply calculations only when their semantics match the criterion.
4. Add static `/missions` and `/missions/[mission]` pages using `generateStaticParams`. Load interactive mission runners dynamically; pass serialized public metadata from server routes without bundling the filesystem registry.
5. Author all four missions, their two browser variants, project briefs, rubrics, and small starter fixtures. Keep fixture behavior explicit; no arbitrary user code or live model executes in the page.
6. Implement checkpoint saving, feedback, guided/independent classifications, project self-reporting, and resume/retry behavior. Add integration adapters for canonical learning progress and cosmetic reward claims.
7. Link missions from their terminal lessons and index. Add the map landmarks and robot Equip action when those features exist. Emit readable static mission briefs and ensure existing lesson markdown/MCP representations remain valid; extend their index deliberately if missions are exposed through MCP.
8. Update product, design, and content-authoring documentation for mission semantics, evidence limitations, and adding/revising missions.

### Persistence and reward contract

Use a validated versioned mission record, either integrated with the shared progress store or under a dedicated key such as `learn-ai:missions:v1` behind an adapter. Store mission/revision/variant IDs, current step and structured draft, criterion outcomes, revealed hints/solutions, attempt history or bounded summaries, and project rubric confirmation. Keep any result needed for current evidence or reward deduplication when bounding history.

Learning evidence belongs to the mission record. Cosmetic ownership belongs to the robot profile when implemented. Reward eligibility is derived from a stable mission outcome, and a reward claim is idempotent for its mission + reward-rule version + reward type. Claiming a reward must not invent a new assessment pass.

Maintain separate browser and project reward IDs. Both guided and independent browser completion may earn the base emblem, with their evidence status still visible. The optional project extension earns its special cosmetic on explicit rubric confirmation, labeled self-reported. Replaying either format cannot farm extra copies or XP. Exact XP values are deferred to the mastery/reward proposal.

Handle corrupt or blocked storage without crashing; keep a usable session-only attempt and explain save limitations. Do not overwrite saved drafts during initial hydration. Merge updates for different missions across tabs; for the same attempt, detect conflicting edits and ask which saved version to resume instead of silently combining incompatible decisions. Preserve prior history when definitions change, but start the current revision with compatible state only.

If the robot does not yet exist, persist the earned reward entitlement with the mission outcome. It can be claimed when the learner creates a robot later. Document that deleting browser data removes locally saved attempts and entitlements.

## Acceptance criteria

- [ ] Four authored chapter missions exist, each with a browser scenario, at least two equivalent variants, an optional project brief, and a rubric tied to real lesson outcomes.
- [ ] A learner can access any mission from the index and associated lesson, understand both formats, and start either without locking ordinary curriculum access.
- [ ] Browser attempts contain connected decisions with deterministic criterion-level evaluation; every essential criterion must pass.
- [ ] Learners can pause, resume, revisit evidence, receive targeted feedback, retry, use hints, and view a worked solution without losing unrelated progress.
- [ ] Revealed assistance cannot be reset away to claim independent success on the same variant.
- [ ] Browser success, guided completion, and self-reported project completion are distinct and accurately labeled.
- [ ] Project briefs work with a learner's project or supplied starter fixtures, support both tool tracks, and provide meaningful local checks without requiring uploads.
- [ ] A project completion confirmation produces the promised special cosmetic entitlement; the robot can claim/equip it when available, including completion before robot creation.
- [ ] Replays, repeated confirmation, refreshes, and multiple tabs do not duplicate rewards or silently corrupt attempts.
- [ ] Revised definitions, missing/blocked storage, invalid IDs, and conflicting same-attempt edits have defined recovery behavior.
- [ ] Mission workspaces are usable at 800px and 1440px, with a narrow-window fallback, both themes, full keyboard operation, and reduced motion.
- [ ] The four standalone mission routes work without the adventure map. The feature's full reward integration works once robot customization is present.
- [ ] Content validation and the static build pass, and canonical lesson links, existing labs/quiz, and markdown/MCP output remain valid.
- [ ] Documentation identifies which infrastructure is implemented and never treats an unmerged planning PR as a working dependency.

## Validation plan

For implementation, test criterion evaluation and every essential failure path, equivalent variants, hint/solution exposure, revision handling, checkpoint restoration, project confirmation, reward deduplication, and cross-tab conflicts. Test semantic controls, resume/retry flows, keyboard navigation, and feedback focus behavior with DOM tests.

Browser validation should complete one browser mission independently, another with guidance, and a project confirmation; reload midway; then claim an earned project reward after creating a robot. Inspect both themes, reduced motion, blocked storage, and the split-screen layout. Run relevant Vitest suites, content validation, and the static production build.

This documentation-only PR requires document and diff checks; no application tests are needed for the proposal itself.

## Relationship to remaining ideas

The personal inventory can collect mission briefs, reusable assets, and completion records while keeping robot equipment recognizable. Weekly quests may recommend revisiting a mission but should not force a long project into an unrealistic time limit. Mastery ranks can evaluate the available evidence types without conflating cosmetics or self-reported work with independently assessed proficiency.
