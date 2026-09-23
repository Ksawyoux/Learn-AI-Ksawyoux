# Overall mastery rank and skill badges: design and implementation proposal

## Confirmed direction and status

Idea **7 of 7** in the desktop web gamification initiative. The product owner chose **both an overall rank and separate skill badges** so learners can see their broad progression and specific strengths.

This PR adds a design and build proposal, not application code. Its branch starts directly from `main`, contains only this document, and can be reviewed and merged independently. Related standalone proposals are the [adventure map #17](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/17), [interactive challenges #18](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/18), [robot avatar #19](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/19), [chapter missions #20](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/20), [automatic inventory #22](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/22), and [weekly quests #23](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/23).

Rank names, criteria mappings, XP amounts, and badge designs below are proposed defaults. The overall-plus-specific progression model is confirmed.

## Purpose and current context

Show learners what they have encountered, practiced, and demonstrated, with a clear next step toward a meaningful rank. A learner who is strong at reviewing AI output but still learning workspace configuration should be able to see that distinction even before their overall rank changes.

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`:

- `lib/content/types.ts`, `schema.ts`, and the content registry provide stable lesson IDs, paths, and validated `capabilities_unlocked` values. Those describe taught capabilities, not evidence that a learner possesses them.
- Existing paths are Orientation, AI User, AI Operator, and Agentic System Design. Their final lessons provide the context for the chapter mission proposal.
- The current site has no canonical learner evidence store, rank catalog, XP ledger, or badge system. The starting-level quiz recommends a starting point and must not be interpreted as an earned mastery rank.
- The application uses static export with browser-side interactivity, without accounts or a trusted remote assessment service. Ranks are personal course milestones based on recorded browser exercises; they are not externally verified credentials.

## Progression model

Display three related but separately labeled elements:

1. **Overall rank:** a milestone earned by demonstrating the required breadth through course assessments.
2. **Skill badges:** category-specific states supported by named lessons, challenges, and assessment criteria.
3. **Journey XP:** an optional activity score acknowledging learning actions. XP alone cannot substitute for missing rank evidence.

Robot forms and cosmetics remain learner choices. A learner can equip an earned Scout form while holding a higher rank; their appearance does not determine or obscure their skill record.

### Proposed overall ranks

| Rank | Proposed requirement | What it communicates |
| --- | --- | --- |
| Explorer | Starting state; no assessment claim. | The learner has begun the journey. |
| Agent Apprentice | Independent pass on the Orientation browser boss, including all its essential criteria. | Demonstrated a bounded request, review, and verification sequence in the supplied scenario. |
| AI Practitioner | Agent Apprentice requirements plus independent pass on the AI User browser boss. | Demonstrated source checking and supported decision-making in the supplied scenario. |
| Agent Operator | AI Practitioner requirements plus independent pass on the AI Operator browser boss. | Demonstrated workspace configuration and permission boundaries in the supplied scenario. |
| Systems Architect | Agent Operator requirements plus independent pass on the System Design browser boss. | Demonstrated workflow design and evaluation decisions in the supplied scenario. |

All essential criteria must pass. A high aggregate score cannot compensate for a missed permission boundary or an unsupported decision-critical claim. The actual required assessment IDs, revisions, and criterion IDs live in an explicit versioned rank catalog; titles alone must not drive eligibility.

Ranks are cumulative, but lesson access is not. An experienced learner may attempt any available boss directly. Passing a later boss first records that achievement and the applicable skill evidence immediately; the overall rank waits for its remaining breadth requirements. Show the exact missing requirements and direct assessment links, without forcing every lesson to be read first.

Independent means the attempt used no explicit exercise hints or exposed worked solution for that variant. Reading the curriculum is allowed. Guided passes remain visible accomplishments and support Practiced badges, but do not satisfy independent rank requirements. Project extensions remain optional and self-reported; no rank requires an unverified external-project claim.

### Proposed skill families

| Skill badge | Example existing capabilities | Evidence to author/map |
| --- | --- | --- |
| Requests and Context | `structures-agent-request`, `manages-context-budget`, `distinguishes-prompt-from-context` | Prompt/context practice plus independently assessed scoping and evidence-selection criteria in the Orientation/AI User bosses. |
| Verification and Judgment | `reviews-agent-diff`, `verifies-model-output`, `runs-verified-research` | Diff-review practice plus independent patch/test and claim/source verification criteria. |
| Workspace and Control | `configures-agent-workspace`, `persists-project-facts`, `scopes-agent-permissions`, `authors-skill` | Permission/workspace practice plus independent instruction, memory, skill, and boundary criteria in the Operator boss. |
| Systems and Evaluation | `routes-work-to-handler`, `decomposes-task-into-chain`, `places-approval-gates`, `builds-eval-harness` | Routing/workflow practice plus independent routing, failure handling, approval, and evaluation criteria in the System Design boss. |

The table describes representative capabilities, not an implicit mapping of every lesson. Define the assessed coverage precisely when authoring badge rules. A badge does not certify all neighboring skills merely because they share a path.

### Badge states and requirements

- **Not started:** no qualifying recorded evidence. Do not label missing data as a failed skill.
- **Explored:** an explicit Explore milestone exists for at least one mapped lesson. The badge shows which concepts were explored; it makes no assessment claim.
- **Practiced:** at least one mapped authored exercise or relevant guided boss criterion is completed. Show the specific scope and whether help was used.
- **Demonstrated:** every essential criterion listed in that badge's versioned assessment rule has an independent current/equivalent-revision pass. This can combine eligible criteria from multiple assessments and does not require the learner to pass unrelated criteria to receive narrow skill credit.

The detail view shows the complete required criterion list and evidence for each. Do not replace essential coverage with a generic count such as “any three quizzes.” Require the assessment manifest to declare which capability each criterion actually tests. Do not infer coverage from lesson tags alone.

Skill evidence may advance ahead of overall rank. A higher-level badge may be earned directly without clicking through earlier reading/practice states; display the actual evidence, rather than fabricating those missing milestones.

## Learner experience

1. Add a **Progress** page, proposed as `/progress`, with the overall rank, next-rank checklist, skill badges, and recent earned milestones. Expose it from the learning page and a concise navigation entry.
2. Show the next concrete requirement, such as “Complete the Observatory mission independently,” with a working destination and the reason it matters. If several requirements are missing, let the learner choose which to work on.
3. Selecting a badge opens its coverage, criterion-level results, evidence source, revision, assistance state, and relevant lesson/practice links.
4. After an eligible result, update badge and rank states in one evaluation pass. A concise celebration names what was earned and why; consolidate multiple upgrades into a single summary.
5. The robot profile can display the selected overall title and up to three earned skill badges. Hiding a title or badge affects presentation only.
6. Weekly quests can recommend a specific missing practice/assessment requirement with an explanation. The learner still chooses the quest, and repeating it does not replace an independent assessment requirement.

Include useful first-visit, partial-progress, all-current-ranks-earned, historical-evidence, and unavailable-assessment states. If a required assessment has not shipped, label its availability honestly and omit its Start action. Do not ship a newly advertised attainable rank with missing required assessments.

## XP and rewards proposal

Journey XP recognizes activity while rank criteria recognize demonstrated course skills. Label them separately in the interface and explain this relationship beside the next-rank requirements.

Proposed initial values for tuning:

| Event | XP | Deduplication identity |
| --- | --- | --- |
| First explicit Explore for a lesson | 10 | Stable lesson ID. |
| First completed ordinary challenge, with or without guidance | 20 | Stable challenge ID; boss substeps do not count again as ordinary challenges. |
| First completed browser boss, guided or independent | 50 | Stable mission ID. |
| First independent pass on a previously guided browser boss | Additional 25 | Stable mission ID plus independent-pass bonus. An initial independent pass earns 75 in total. |
| Complete a nonempty selected weekly plan | 10 | Pinned local week ID, with the plan-edit protections from #23. |
| Copy/download an asset, equip a part, open a page, or self-report a project | 0 | These actions retain their own semantics and any specified cosmetic entitlement. |

These values are design defaults, not measured motivational outcomes. No spendable currency or XP threshold is needed for rank promotion. Replaying content, switching platform, undoing/re-completing a lesson, or adding a content revision must not create repeated base XP for the same activity. A substantially new exercise can use a deliberately new stable ID; ordinary revisions cannot.

Self-reported project completion still earns its special robot cosmetic promised in #20. Guided learning still earns practice acknowledgement. Neither needs to be represented as an independent skill assessment to feel rewarding.

The proposed recurring weekly cosmetic from #23 can use a visible initial milestone of four distinct completed weekly plans, with no requirement that they be consecutive. Award a one-time decorative robot antenna variant, and continue dated weekly stamps afterwards. This milestone is independent of mastery and may include clearly labeled self-reported weekly work. Require an authored catalog item or show the stamp alone; never promise unavailable equipment.

Rank promotions can earn optional title plates or badge mounts for the robot. Appearance choices remain reversible and do not confer assessment credit. All cosmetic entitlements use stable rule-versioned reward IDs and can be claimed once a robot exists.

## Evidence integrity, revisions, and history

Use the canonical progress/assessment records as the source of truth. A normalized evidence projection should include source ID and kind, attempt/variant IDs, content revision, criterion outcomes, assistance disclosures, completion timestamp, and the relevant capability IDs from an authored assessment manifest.

- Lesson-reading records, inventory ownership, XP totals, robot stage, and weekly achievement flags cannot be upgraded into independent assessment evidence.
- A failed retry does not erase a previous valid pass. Dismissed celebrations and hidden badges do not change eligibility.
- Seeing a variant's hints or solution cannot be reset away to create a new independent result on the same exposed variant. Consume the attempt system's persistent exposure record.
- Store rank/badge awards with the rule version and evidence references that justified them. A later content revision preserves the historical award and earned cosmetics, while the progress page separately shows whether evidence is current or needs a refresh.
- Define explicit equivalence when a content change is only editorial. A substantively changed essential criterion needs new evidence. No blanket migration should claim that an old pass proves a changed skill.
- Invalid or inconsistent imported/local records should be excluded from current eligibility, with a recoverable explanation, rather than granting ranks from arbitrary fields. Local data remains editable by the device owner; this is not a secure certification system.
- No automatic time decay is required. Updated content can motivate a refresh without silently removing earned appearance choices or rewriting past achievements.

If a rank has historical but outdated support, display “Earned under curriculum vN — updated assessment available” near its title rather than presenting it as newly demonstrated under the current rules.

## Visual design

- Lead with a readable rank emblem and the learner's robot portrait when available. Keep the rank name, evidence scope, and next requirement more prominent than the XP number.
- Use four skill cards with distinctive icons and explicit Explored/Practiced/Demonstrated labels. A criterion checklist or segmented coverage indicator is easier to interpret than a radar chart suggesting numerical precision that the evidence does not support.
- Give the overall emblem a consistent silhouette that gains detail across ranks; each skill badge retains its icon while its border/inscription changes by state. Do not rely on color alone.
- Badge details show criterion → outcome → source → attempt/revision. Keep technical IDs out of the normal summary; use friendly mission and skill names with a details disclosure for provenance.
- At wide desktop widths, place rank/next actions alongside the skill grid. At 700–900px, stack the rank summary, next action, and skill cards so it remains useful beside the learner's terminal.
- A promotion animation is brief, dismissible, and has an equivalent static acknowledgement for reduced motion. Do not automatically navigate away from the lesson or assessment result.
- Support both themes, semantic progress labels, keyboard access, focus restoration, and polite result announcements. Do not use a percentage for a rank unless it transparently represents completed required criteria rather than estimated competence.
- Extend `DESIGN.md` with emblem/icon states, token usage, current/historical evidence labels, and animation behavior.

## Suggested implementation

1. Add a typed versioned rank/badge catalog, proposed under `lib/progression/catalog.ts`, with rank order, exact requirements, skill-family coverage, display metadata, XP rules, and cosmetic reward mappings.
2. Add an assessment coverage manifest mapping implemented challenge/boss criterion IDs to taught capabilities. Validate references, essential coverage, assistance semantics, supported revisions, and advertised attainability at build time. Add any missing assessment content explicitly; do not grant coverage by inference.
3. Implement pure evidence normalization and eligibility functions in `lib/progression/evaluate.ts`. Return earned/current/historical outcomes plus exact missing requirements and evidence references. Separate overall-rank evaluation from skill-badge evaluation and XP accounting.
4. Integrate canonical Explore, challenge, and mission stores through adapters. Implement a compact versioned award ledger, for example `learn-ai:progression:v1`, containing award/evidence references, stable XP event identities, cosmetics, and acknowledgement state. Recompute totals from validated ledger entries rather than trusting an editable total field.
5. Add a static `app/progress/page.tsx` and client components for rank summary, skill cards, evidence details, next requirements, and promotion acknowledgement. Keep content-registry filesystem access on the server and serialize only required public metadata.
6. Connect assessment result events to recomputation and reconciliation on load. Record qualifying evidence before issuing derived rewards; interrupted writes must be recoverable without double awards. Merge distinct awards across tabs by stable IDs.
7. Add optional robot title/badge displays, map progress links, and missing-requirement data for weekly recommendations. Preserve each system's separate ownership and evidence semantics.
8. Document the authored coverage rules, revision policy, local-only nature, and testing requirements in product/design/authoring docs. Surface only ranks/badge levels whose assessment evidence sources actually exist.

The planning PR has no branch dependency. Runtime mastery requires implemented challenge/boss evidence. A cosmetic progress page on current `main` would not finish this feature. If assessment infrastructure has not landed, deliver that shared contract and the required criterion coverage as explicit implementation prerequisites. Avoid a parallel quiz engine or a third learner-completion store.

## Persistence and failure behavior

Validate ledger versions, stable event IDs, requirement references, and structured evidence on load. Preserve valid entries if one record is malformed. Use consistent rule-version migration and retain deduplication identities even if display history is shortened.

Load browser state after hydration without overwriting it with default Explorer status. While loading, avoid flashing a false demotion. If storage is blocked, compute from available session evidence and clearly state that new awards will not persist. Missing evidence after cleared site data must not be inferred from the robot's appearance or an asset download.

Where timestamps are absent in valid legacy completion records, show an unknown date rather than inventing one. Legacy complete flags can support Explore XP, but cannot become challenge or boss passes. Reward availability can be reconstructed from valid evidence and a stable rule even if the notification was lost.

Reset/clear controls must explain whether they erase learning evidence, derived awards, or just presentation preferences. Cross-device syncing and public leaderboards are outside the current architecture; do not expose a locally edited score as a verified competitive ranking.

## Acceptance criteria

- [ ] The learner has one overall course rank and four independently progressing skill badges, with exact visible requirements.
- [ ] Each noninitial rank requires its authored essential independent assessment evidence; XP and self-reported work cannot substitute.
- [ ] Skill badges advance from their actual mapped evidence, including narrow criterion-level credit before an overall boss/rank pass.
- [ ] Experienced learners can attempt later assessments directly, receive earned skill credit, and see the specific missing overall-rank requirements without locked lessons.
- [ ] Guided practice, independent passes, reading milestones, historical evidence, and self-reported projects remain distinct throughout the UI and storage.
- [ ] Hint/solution exposure cannot be reset away to falsely grant independent assessment credit.
- [ ] XP and cosmetics follow explicit visible rules with idempotent awards across replay, revision, undo/re-complete, reload, plan edits, and simultaneous tabs.
- [ ] Every promoted title, badge, or cosmetic can be traced to its rule and source evidence. The example guided-to-independent boss transition totals 75 XP, not repeated base awards.
- [ ] Updated essential criteria trigger an honest current-versus-historical distinction while preserving earned cosmetic ownership and past achievements.
- [ ] Unknown, corrupt, missing, or unavailable evidence does not fabricate proficiency; blocked storage and hydration have usable outcomes.
- [ ] The progress page and badge details work at 800px and 1440px, with a narrow-window fallback, both themes, full keyboard access, and reduced motion.
- [ ] All advertised rank criteria map to real implemented assessment content and working next-action links.
- [ ] Static export, content validation, existing quiz/labs, and canonical lesson links continue to work.
- [ ] Product and design docs describe personal course milestones accurately and do not claim independent professional certification.

## Validation plan

For implementation, table-test every rank threshold and each skill badge with complete, partial, guided, exposed-solution, unrelated, missing, and historical evidence. Include a later boss passed before earlier bosses, a single essential criterion missed, a failed retry after a valid pass, and an old complete flag that must not become mastery.

Test XP event deduplication, guided-to-independent bonuses, weekly-plan edits, content revisions, interrupted writes, cross-tab merge, unknown timestamps, and retained deduplication keys after history trimming. Validate assessment coverage references and ensure newly advertised ranks are attainable from shipped content.

DOM/browser checks cover assessment pass → badge/rank update → evidence detail → robot reward → reload, plus an updated assessment, blocked storage, and direct later-rank attempts. Inspect the split-screen layout, keyboard navigation, themes, and reduced motion. Run relevant Vitest suites, content validation, and the static production build when implementing.

This documentation-only PR requires document and diff checks and changes no runtime behavior.

## Integration across the seven proposals

The adventure map records Explore progress; interactive challenges record Practice evidence; boss missions supply scoped assessment results; the robot expresses identity and earned cosmetics; the inventory collects useful lesson assets; weekly quests help learners choose consistent activity; ranks summarize the actual skill evidence.

Implement shared identity, revision, progress, and evidence contracts once, then connect each feature through small adapters. Independent planning PRs remain independently reviewable, while their implementation sequence must account for these explicit runtime dependencies.
