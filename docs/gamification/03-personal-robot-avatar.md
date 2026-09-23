# Personal robot avatar: design and implementation proposal

## Confirmed direction and status

Idea **3 of 7** in the desktop web gamification initiative. The product owner requested:

> A personal robot avatar that the user can name, choose its appearance and upgrades, that evolves through the adventure and develops new abilities as the user grows.

This PR adds a design and build proposal, not application code. Its branch starts directly from `main` and contains only this document. It can be reviewed and merged independently of the [adventure-map proposal, PR #17](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/17) and [interactive-challenges proposal, PR #18](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/18).

Specific part counts, names, evolution thresholds, and reward rules below are proposed defaults. The confirmed requirements are personalization, learner choice over upgrades, visible evolution through the adventure, and abilities linked to learning.

## Purpose

Give learners a recognizable companion that carries their personal identity and reflects their growing capabilities. Returning to the curriculum should feel like returning to a robot they have built over time. A new milestone should produce a meaningful, visible addition and explain the skill behind it.

The companion is a browser-rendered character and learning interface. Its abilities are authored visualizations and bounded interactions tied to course concepts. Claims about executing real tasks require a separately implemented capability; a newly equipped memory module must not imply the robot has gained access to the learner's files or an actual AI memory service.

## Current implementation context

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`.

- Every lesson has validated `capabilities_unlocked` metadata in `lib/content/schema.ts` and `lib/content/types.ts`. Examples include `runs-terminal-agent`, `persists-project-facts`, `scopes-agent-permissions`, and `routes-work-to-handler`.
- Stable lesson IDs and published paths come from `lib/content/registry.ts`. The four stages are Orientation, AI User, AI Operator, and Agentic System Design.
- `components/layout/SiteHeader.tsx` provides shared navigation, search, and theme controls. An unobtrusive robot entry can be added here, with the larger customization experience on its own route.
- Lessons are statically exported MDX with client components for interactive labs. There is no avatar catalog, robot profile, user account, or backend service.
- Existing documentation describes browser-local lesson progress, but current application code has no lesson completion store. PR #17 proposes Explore progress and PR #18 proposes challenge evidence. Their planning documents do not mean these stores are implemented.
- The main reading context is a 700–900px browser window beside a terminal. Robot interactions must fit that workflow.

## Core experience

### 1. Create your robot

Offer an optional **Create your robot** entry from the learning page and shared robot button. A learner can skip it, read any lesson, and customize later.

Use a short setup flow with a large live preview:

1. **Name:** choose a display name or accept a default such as “Byte.” Allow renaming later. Proposed validation: trim surrounding whitespace, accept Unicode names, and limit to 24 visible characters with a clear counter. Render the name as text.
2. **Shape:** choose a starter chassis, face, and antenna.
3. **Color:** select an authored body palette and accent; preview in the current site theme.
4. **Meet your robot:** confirm the preview and enter the curriculum with one clear next action.

Starting catalog proposal: 3 compatible chassis, 4 face displays, 3 antennas, and 6 palettes. All starter choices are available immediately. No choice changes lesson access, difficulty, or the ability to learn another specialization.

### 2. Visit the robot workshop

Add a statically exported `/robot` page with three sections: **Appearance**, **Upgrades**, and **Abilities**. A live preview stays visible while editing. Use Apply and Cancel so learners can compare alternatives without losing their equipped setup.

Show owned, equipped, and earnable parts with text labels. Selecting an earnable part reveals its preview, required learning milestone, and a link to the relevant lesson or challenge. A preview never silently equips an unearned part.

Renaming and cosmetic swaps remain available after evolution. Include a clear way to restore the last saved appearance. Appearance changes must not reset course progress or earned abilities.

### 3. Grow through the adventure

As a learner explores lessons, their robot's journey log records the corresponding capabilities as **Discovered**. Challenge results can mark those capabilities **Practiced**, preserving whether the work was guided. Future assessments can add **Demonstrated** evidence when their rules are implemented.

At a milestone, present a small inline reward card: what was earned, what learning activity earned it, and **Choose an upgrade** or **Later**. The robot keeps its name and personality while acquiring new visual detail.

If several rewards arrive together, collect them in one workshop notification. Do not interrupt reading with consecutive modal dialogs. Dismissed notifications remain available in the workshop.

### 4. Use new abilities

An ability card explains the learned concept, the evidence behind its state, and a useful action: revisit the source lesson, resume an exercise, open a bounded demonstration, or access its reusable asset.

These actions work independently of which cosmetic module is visible. A learner who prefers a simple chassis keeps all learned capabilities.

## Evolution and upgrade rules

### Proposed four stages

| Stage | Visual development | Suggested milestone |
| --- | --- | --- |
| Scout — Orientation | A compact starter robot with an illuminated core and customizable terminal badge. | All currently published Orientation lessons marked explored. |
| Navigator — AI User | Optional sensor visor, signal patterns, and a context display. | All currently published AI User lessons marked explored. |
| Operator — AI Operator | Optional memory pack, tool arm, and protective shell details. | All currently published AI Operator lessons marked explored. |
| Architect — Agentic System Design | Optional planning projector and a visible network of connected modules. | All currently published Agentic System Design lessons marked explored. |

Evolution is a journey reward for explicit reading milestones, not a certification of competence. Practice and demonstrated evidence are shown separately. Stage names describe the robot's form; mastery rank design remains a separate proposal.

Paths remain freely accessible. When a learner earns a later region's milestone first, award its evolution/part choices without requiring earlier regions or granting their unearned rewards. Let the learner equip any earned form. Evolution must not force replacement of their preferred appearance.

### Meaningful upgrade choice

- At each earned region milestone, offer a choice among three themed upgrades, such as a sensor visor, signal antenna, or animated face variant.
- Treat this as a choice of appearance: completing the milestone unlocks the small regional set, and the learner chooses which item to equip first. Switching among earned items stays free and reversible.
- Capability-linked modules offer an additional layer: a memory module reflects learning about project memory, and a routing projector reflects learning about routing. Their catalog entries specify a named, verifiable progress rule.
- Discovery can unlock the base module; passing a mapped challenge can add a practiced visual detail. Never require a challenge that has not been authored or shipped.
- Rewards are issued once per versioned milestone rule. Retaking a challenge, switching tracks, renaming the robot, or refreshing the page does not duplicate rewards.
- A learner's collection does not decay with inactivity. Earned appearance choices remain owned if a lesson is later revised or exploration is undone; the current evidence panel must still reflect the latest progress truth.
- Current missing or stale evidence is shown honestly. Keeping a cosmetic reward is not evidence of a current assessment pass.

The first version uses earned parts directly. It does not need a currency economy, randomized rewards, purchases, or fixed XP thresholds. Those are separate product choices rather than hidden prerequisites for personalization.

## Example abilities grounded in existing content

| Robot module / ability | Source capability | Learner-facing behavior |
| --- | --- | --- |
| Terminal core | `runs-terminal-agent` | Shows the setup milestone and links back to the installation checklist. |
| Memory pack | `persists-project-facts` | Opens an authored fact-versus-rule example and the project-memory lesson/asset. |
| Permission shield | `scopes-agent-permissions` | Links to the permission configuration exercise when available; otherwise opens the lesson. Practiced detail requires the exercise pass. |
| Routing projector | `routes-work-to-handler` | Shows a small deterministic routing demonstration or opens the routing puzzle when shipped. |
| Planning module | `plans-before-executing` | Opens the lesson's planning template and an explanation of when to use it. |
| Evaluation lens | `builds-eval-harness` | Opens the evaluation lesson and its reusable asset; demonstrated state requires a future assessment. |

The catalog must map only to published lessons and real capabilities. Metadata describes what a lesson teaches; it does not by itself mean a learner has earned the ability. Apply explicit progress rules before changing learner state.

## Visual design

- Use a friendly, modular 2D robot with a coherent silhouette, expressive face display, and restrained mechanical detail. Design compatible head, body, antenna, accessory, and palette slots on a shared coordinate grid.
- Use layered SVG assets or an equivalent lightweight composition so every combination can render without generating a new image. Authored art should use stable attachment points and consistent perspective.
- The adventure map shows a small robot marker near the selected/current lesson. The workshop shows a larger portrait and optional turn/pose variations drawn from the same catalog.
- Keep recognizable elements across forms: name, face style, and chosen colors survive evolution unless the learner changes them.
- Wide desktop: preview beside the customization catalog. At 700–900px: preview above the tabs and choices. The shared header shows only a compact avatar button; avoid a floating character covering lesson text, code, or controls.
- Equipped items get an explicit marker. Earnable items show the requirement; use a visible preview rather than an unreadable silhouette. Differentiate stage, ownership, and evidence status rather than combining them into a single ambiguous progress ring.
- Optional micro-animations include blinking, a brief greeting, and a one-time upgrade reveal. No autoplay audio. Respect reduced motion and allow decorative animation to be disabled without hiding the robot.
- Support both themes, keyboard-operated tabs and option grids, named palette choices, visible focus, and descriptive text for the resulting avatar. Color alone must not identify progression state.
- Extend `DESIGN.md` with robot art conventions, slot dimensions, tokens, contrast requirements, and motion guidance. Keep lesson reading styles coherent with the wider site.

## Technical plan

### Catalog and profile

Proposed modules:

- `lib/robot/catalog.ts`: typed parts, palettes, stages, compatibility rules, and display labels.
- `lib/robot/rules.ts`: pure eligibility/evolution calculations over a normalized learning-progress snapshot.
- `lib/robot/profile.ts`: schema validation, browser storage, migration, and profile updates.
- `components/robot/RobotAvatar.tsx`: shared layered renderer for header, map, and workshop sizes.
- `components/robot/RobotWorkshop.tsx`: naming, preview, equipment selection, and abilities interface.
- `app/robot/page.tsx`: static page entry, with interactive behavior isolated in client components.

Persist a versioned profile, for example under `learn-ai:robot:v1`, containing a display name, equipped part IDs, palette ID, selected earned form, cosmetic unlock records, dismissed reward IDs, and profile preferences. Store timestamps and rule versions where necessary to explain an unlock. Persist independent profile fields safely across tabs so changing a name cannot overwrite an earned part.

Keep learning evidence in its canonical progress source. The robot consumes a narrow adapter for exploration and challenge results instead of maintaining a second completion store. Do not import the server filesystem/MDX registry into a client bundle; pass serialized public catalog and lesson metadata from the server route.

### Independence and integration

The planning PR has no branch dependency. The feature can be implemented in stages:

1. Naming, starter customization, live preview, local saving, and the workshop work directly on current `main`.
2. Evolution and capability progression require actual persisted lesson evidence. If the map progress module is already implemented, consume it. Otherwise implement/extract the minimum shared lesson-progress contract described in PR #17 rather than inventing robot-only lesson completion.
3. Practice details consume the challenge adapter only when those exercises exist. Absence of a challenge is an unavailable evidence source, not a failed attempt.
4. Map markers and milestone notifications integrate when the map exists. All customization remains reachable through `/robot` and the shared header.

The complete evolving-robot feature is not finished at stage 1. Its final acceptance requires working milestones from real learning progress, including a tested transition that unlocks an upgrade. Standalone planning branches do not eliminate runtime integration requirements.

### Storage, revisions, and failure behavior

- Validate saved names, IDs, shapes, and schema versions. Unknown/retired part IDs fall back to compatible starter items without discarding valid profile fields or owned rewards.
- Load storage after hydration without overwriting an existing profile with initial defaults. If storage is blocked, allow session-only customization and state that it will not persist.
- Preserve previously earned cosmetics as a collection history. Recompute current ability evidence when content/progress revisions change and label stale evidence.
- Derive milestone requirements from published content and versioned reward rules. A new lesson should not silently revoke an owned form. The progress view can show the updated path's remaining work separately.
- Apply multiple new unlocks idempotently and merge them across tabs. Use stable reward IDs, never timestamps alone as reward identity.
- Offer reset appearance separately from deleting the robot profile; deleting a profile must not erase lesson or challenge progress. Explain the effect before a destructive profile reset.
- State that the profile is saved in this browser. Cross-device synchronization is not part of the current account-free architecture.

## Suggested build sequence

1. Define the robot catalog, capability mapping, reward eligibility rules, and evidence adapter; validate all referenced lesson and capability IDs.
2. Author and inspect the starter parts and four regional upgrade sets on a shared grid, including dark-theme and reduced-motion variants where needed.
3. Implement the avatar renderer and a documented matrix of compatible combinations and sizes.
4. Build naming/setup, the workshop, Apply/Cancel behavior, owned-item selection, and persistence.
5. Implement exploration milestone evaluation against real shared progress, then add optional challenge evidence and ability actions.
6. Add one-time milestone notifications, earned upgrade choices, evolution selection, and canonical lesson links.
7. Add the header entry and optional map marker without reducing lesson readability or keyboard access.
8. Update product, design, and authoring documentation to describe cosmetic evolution, evidence states, storage limits, and adding catalog items.

## Acceptance criteria

- [ ] A learner can name/rename the robot, choose starter appearance and colors, preview edits, apply or cancel them, and return later to the saved result.
- [ ] Onboarding can be skipped and resumed without blocking any lesson.
- [ ] Starter parts and regional upgrades compose without clipping or incompatible attachment positions at header, map, and workshop sizes.
- [ ] Each of the four curriculum stages has an authored evolution treatment and a visible milestone requirement.
- [ ] Real saved learning progress produces a milestone reward exactly once; at least one complete journey from lesson milestone to upgrade choice is verified end to end.
- [ ] Learners choose among earned upgrades, can swap freely, and keep access to earned forms and abilities regardless of equipped cosmetics.
- [ ] Each ability points to a real published capability, explains its learning evidence, and opens a working lesson, asset, demonstration, or shipped challenge.
- [ ] Discovered, practiced/guided, and demonstrated states remain distinct. Viewing content does not falsely claim mastery or grant an unimplemented assessment result.
- [ ] Advancing in a later region does not lock earlier content, require prior region completion, or grant unearned rewards from other regions.
- [ ] Replays, reloads, track changes, simultaneous tabs, and renamed profiles do not duplicate rewards or lose unrelated saved fields.
- [ ] New/removed content, invalid part IDs, corrupt/blocked storage, and revised challenge evidence have defined usable outcomes.
- [ ] The workshop works at 800px and 1440px and remains usable in narrower windows, with both themes and reduced motion.
- [ ] Naming, tabs, item selection, previews, and reward choice work with keyboard and assistive technology; animation never blocks a task.
- [ ] The application remains a static export with no account or live-model dependency for this feature.
- [ ] Documentation matches actual implementation and accurately distinguishes robot abilities from external AI execution.

## Validation plan

When implementing, test the pure reward/evolution rules with incomplete paths, skipped regions, duplicate events, changed content, and guided versus independent challenge evidence. Test profile validation, migrations, catalog compatibility, field-level cross-tab merging, and idempotent unlocks.

DOM tests cover naming, Apply/Cancel, keyboard selection, invalid names, unlock preview versus equip, and fallback storage. Browser checks cover a complete create → explore milestone → choose upgrade → reload flow at desktop and split-screen widths, including themes and reduced motion. Visually inspect the part matrix for clipping and illegible faces.

Run relevant Vitest tests, content validation, and static production build during implementation. This documentation-only PR needs document and diff checks; it changes no running application behavior.

## Relationship to remaining ideas

Chapter boss missions can later award special parts from actual assessment outcomes. Personal inventory should distinguish robot equipment from reusable learning assets while linking both to their source lessons. Weekly quests may point to eligible learning milestones without being the only route to core upgrades. Mastery ranks define stronger evidence and rank thresholds independently of cosmetic robot evolution.
