# Adventure map: design and implementation proposal

## Outcome

Turn `/learn` into a playful adventure map where learners can see their journey, choose their next lesson, and return to their current work. The four existing curriculum paths become four illustrated regions connected by a trail. Learning remains centered on practical work in the learner's editor and terminal.

This is idea **1 of 7** in the desktop web gamification initiative. This PR adds a design and implementation proposal, not application code. It is based directly on `main` and can be reviewed and merged independently. Supersedes the planning artifact in [issue #16](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/issues/16); merging this document does not mean the feature is implemented. The remaining ideas will be specified individually: interactive challenges, an evolving agent companion, chapter boss missions, a personal inventory, weekly quests, and mastery ranks.

## Confirmed direction and proposed details

- The product owner chose **“Adventure map: four illustrated regions with a more playful game feel.”**
- Platform: desktop web, including the existing 700–900px browser window used beside a terminal.
- Region names, scenery, exact component boundaries, and progression rules below are implementation proposals. They are not additional owner decisions already made.
- Success means learners can identify their next useful action and recognize their progress. The map must not imply that opening a lesson proves competence.

## Current repository context

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`.

- `app/learn/page.tsx` renders four path lists through `components/curriculum/CurriculumPath.tsx`.
- The published curriculum has 38 lessons: Orientation (5), AI User (8), AI Operator (13), and Agentic System Design (12). Counts and ordering must come from the registry at build time rather than hardcoded display values.
- `lib/content/registry.ts`, `lib/content/graph.ts`, and lesson frontmatter already supply stable lesson IDs, path order, prerequisites, duration, capabilities, summaries, and reusable asset types.
- The site uses Next.js static export, React, TypeScript, MDX, and client-side interactivity. There are no user accounts or backend service.
- `README.md` and `PRODUCT.md` describe `learn-ai:progress:v1`; the older design spec defines its shape. No lesson completion persistence implementation was found in current application code. `ReadingProgress.tsx` measures scroll position only. This proposal must implement actual progress storage rather than assume it exists.
- Prerequisites are advisory. Every lesson remains accessible, including lessons in later regions.

## Experience and user flow

1. On `/learn`, show the world overview, four named regions, a concise progress summary, and a prominent **Start your journey** or **Continue learning** action.
2. Selecting a region reveals its connected lesson trail. Selecting a lesson opens a mission details panel with the real lesson title, outcome/summary, estimated time, recommended prerequisites, reusable asset type, and progress state.
3. **Start lesson / Continue lesson / Revisit lesson** opens the existing canonical lesson URL. Selection and navigation are separate actions; preserve an ordinary link for opening a lesson in a new tab.
4. The lesson page provides **Mark as explored** and an undo action. This is a self-reported reading milestone. Opening, scrolling, or spending time on a page does not automatically complete it.
5. Returning to the map restores the selected region and lesson and reflects the saved milestone. A brief node animation and inline message acknowledge newly explored lessons.
6. Continue learning resumes the last visited unexplored lesson when one exists; otherwise recommends the earliest unexplored lesson in registry order. Once every lesson is explored, offer review rather than an empty or broken next action.

Include a **Map / List** view switch. The list provides quick scanning and the same progress and navigation options; it is also a useful fallback if artwork or enhanced map interaction cannot load.

## Visual design

### Proposed world

| Existing path | Proposed region | Visual metaphor |
| --- | --- | --- |
| Orientation | Basecamp | Arrival point, terminal station, tents, and a trailhead: prepare and ship a first change. |
| AI User | Observatory | Lenses, signal paths, and a telescope: understand models, context, and verification. |
| AI Operator | Workshop | Workbenches, memory drawers, and tool stations: configure a dependable agent workspace. |
| Agentic System Design | Systems Citadel | Connected towers, bridges, and routing paths: compose and evaluate larger systems. |

Keep the original path names visible beneath the optional world names. Lesson titles stay literal and recognizable. Use cohesive, stylized 2D illustrations with consistent perspective, lighting, and detail. Favor clear silhouettes and restrained environmental detail around the lesson nodes.

### Layout and interaction

- Full desktop: map occupies the main area; a roughly 320–360px mission panel sits alongside it when space permits.
- At 700–900px: show one region at a time with a region switcher; place mission details below the selected trail. Avoid shrinking text or requiring two-dimensional panning.
- Narrower windows: use a vertical trail or the equivalent list. Desktop is the priority, but routes remain usable at smaller widths.
- Show lesson numbers and readable titles beside nodes. Differentiate unvisited, in progress, and explored states using shape/icon plus text, not color alone. Selection is a separate visual state.
- Connect nodes in actual curriculum order. Decorative branching must not imply curriculum choices that do not exist.
- Later regions remain visible and selectable. Do not use padlocks or inaccessible fog to imply a learning gate.
- Small animations may trace a newly completed trail segment or settle a marker. No perpetual camera movement, required drag gestures, or autoplay audio. Reduced motion replaces movement with a static state change.
- Provide light and dark artwork treatments. Keep text and controls on surfaces with dependable contrast.

`DESIGN.md` currently specifies a nearly monochrome reading surface and tightly restricted motion. Extend it with an explicit adventure-map treatment, including illustration colors, state tokens, focus styles, and reduced-motion rules. Document the owner's selected playful direction so implementation is not constrained by the older map-incompatible rules. Retain readable lesson typography and the existing tool tracks.

## Progress model and integration boundaries

Implement a small shared progress module consumed by the map and lesson controls. Use stable `lesson_id` values, not URLs or display names, as keys.

Proposed persisted fields: schema version; per-lesson `startedAt`, `lastVisitedAt`, and `exploredAt`; last visited lesson; selected map region and view preference. Keep reading milestones distinct from later challenge results.

- Marking explored is repeat-safe and reversible. Progress counts are derived from currently published lessons.
- Use a new versioned key such as `learn-ai:progress:v2`. Validate saved values before use.
- Support the documented v1 shape `{ version: 1, lessons: { [lessonId]: { status: "complete", completedAt: string } } }` if found. Preserve the original key and migrate valid entries as explored only; do not grant mastery.
- Tolerate malformed data, removed lesson IDs, unavailable storage, and storage quota errors. Keep the experience usable in memory and tell the learner when progress cannot be saved.
- Read browser storage after hydration and avoid briefly claiming that an existing learner has zero progress while it loads. Keep static lesson links usable before hydration.
- Synchronize updates between tabs without losing unrelated lesson milestones.
- Explain once, near progress settings or its help text, that progress is saved in this browser and clearing site data removes it.

The longer-term journey is **Explore → Practice → Prove**. This proposal ships Explore. Practice and Prove appear only when a real challenge or assessment exists; do not display unavailable buttons or grant these milestones from reading activity. Future challenge and mastery proposals will define their own evidence and scoring rules and integrate through this module.

## Suggested build approach

1. Derive a serializable map data model from the existing server-side registry. Include only required metadata and canonical links; do not import filesystem loaders or MDX bodies into client components.
2. Add presentation metadata for the four regions separately from curriculum content, for example `lib/adventure-map.ts`. Actual lessons and order remain registry-driven.
3. Add focused components under `components/curriculum/` for the adventure map, region trail, lesson node, mission panel, and map/list switch. Use semantic DOM links/buttons and decorative SVG paths or illustration assets; a canvas or game engine is unnecessary for this scope.
4. Add the validated browser progress store and a shared hook/provider. Add lesson milestone controls to `app/learn/[path]/[lesson]/page.tsx` through a client component.
5. Integrate the map into `/learn` and preserve the existing `#path-*` section anchors and canonical lesson routes. Reuse or adapt `CurriculumPath` for the list view.
6. Add optimized region assets, scope styles to the curriculum surface, reserve image dimensions, and defer loading inactive region artwork. Artwork failure must not remove navigation.
7. Update `PRODUCT.md`, `DESIGN.md`, and `README.md` to accurately describe the new experience and implemented persistence. Preserve the static export and existing markdown/MCP curriculum representations.

## Acceptance criteria

- [ ] `/learn` presents four illustrated regions and all published lessons, with order and counts derived from the content registry.
- [ ] A learner can select any region, inspect a lesson, open it, and return to its map position.
- [ ] Map and list views expose equivalent lesson access and progress information; existing lesson URLs and path anchors work.
- [ ] Fresh, returning, partially explored, and fully explored states all have a useful next action.
- [ ] Explore milestones are explicit, reversible, persisted across reloads, and never described as proof of mastery.
- [ ] Legacy progress migration, malformed storage, blocked storage, removed lessons, and concurrent tabs behave as specified.
- [ ] The interface works beside a terminal at 700–900px and on wider desktop screens without overlapping labels or required horizontal scrolling.
- [ ] Every interaction works with a keyboard. Selection does not unexpectedly move focus; assistive technology can read lesson names, state, progress, and available actions.
- [ ] Normal text contrast meets WCAG 2.2 AA, controls have visible focus, state is not color-only, and reduced-motion preferences are respected.
- [ ] Both themes remain readable and lesson navigation works if artwork or enhanced JavaScript fails.
- [ ] No accounts, paid API calls, code execution, or game engine are required.
- [ ] Documentation reflects the implemented progress store and adventure-map design rules.

## Validation plan

- Unit tests for progress transitions, recommendation order, validated reads, migration, and merging independent tab updates.
- DOM tests for node selection, mission panel actions, map/list parity, mark/undo behavior, and keyboard/focus behavior.
- Browser review at 800px and 1440px, plus a narrow-window smoke check; inspect both themes and reduced motion using realistic lesson titles and mixed progress states.
- Run the repository's content validation, relevant Vitest tests, and static production build. Check direct lesson URLs, `/learn#path-*` links, and generated curriculum content after the change.

## Relationship to the remaining ideas

Interactive challenges supply Practice evidence; mastery assessments supply Prove evidence. The companion can later reflect learned capabilities. Boss missions can become region landmarks once authored. Inventory and weekly quests can link to lessons using stable IDs. Their visuals and rules will be specified in separate standalone planning PRs after individual product-owner questions; they do not block delivery of this map.
