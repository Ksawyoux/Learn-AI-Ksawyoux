# Personal inventory: design and implementation proposal

## Confirmed direction and status

Idea **5 of 7** in the desktop web gamification initiative. The product owner chose **automatic collection**: completing a lesson adds its reusable asset to the learner's inventory. There is no separate Save or Collect action.

This PR contains a design and build proposal, not application code. Its branch starts directly from `main`, contains only this document, and can be reviewed and merged independently of the other proposals: [adventure map #17](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/17), [interactive challenges #18](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/18), [robot avatar #19](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/19), and [chapter missions #20](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/20).

Layout, naming, persistence details, and completion semantics below are proposed defaults. Automatic collection is the confirmed requirement.

## Purpose and repository context

Make the learner's accumulated templates, configurations, checklists, skills, and decision aids easy to find and use in real work. Each completed lesson should leave a visible, useful addition to the collection, reinforcing the site's existing promise that every lesson produces something reusable.

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`:

- `lib/content/loader.ts` validates exactly one `<ReusableAsset>` per published lesson and checks that its type matches `reusable_asset_type`.
- `lib/content/body.ts` extracts the authored asset source, and `lib/content/registry.ts` exposes it as `LessonDoc.reusableAssetSource` alongside lesson IDs, titles, paths, and summaries.
- `components/mdx/ReusableAsset.tsx` renders the asset; `AssetActions.tsx` provides copy/download buttons. Downloads currently use type-only filenames such as `template.md`.
- The extracted source includes the `<ReusableAsset>` wrapper, as confirmed by existing content/component tests. A useful inventory export needs an intentional readable representation rather than assuming the current string is plain Markdown.
- `app/patterns/page.tsx` is already titled “The toolkit” and displays the plugin/skill catalog from `lib/toolkit.ts`. The new personal collection should have its own **Inventory** label and `/inventory` route so users can distinguish saved learning artifacts from that reference catalog.
- The site is a static Next.js export. There are no accounts or backend service. Persistent lesson completion is proposed in #17 but is not implemented in current application code.

## Collection rules

1. Use the explicit **Mark as explored** milestone proposed in #17 as the initial lesson-completion trigger. This records reading completion and does not imply challenge success or mastery. Do not collect automatically from opening a page, scrolling, elapsed time, or copying an asset.
2. When that milestone is saved, add the lesson's asset once and show a small **Added to your inventory** acknowledgement with a View action. No second confirmation or collection button is needed.
3. Learners with existing valid completion records receive their assets through a reconciliation pass on first use. Backfill from the shared progress data, not browser history. Batch the acknowledgement rather than producing one notification per historical lesson.
4. Every collected item has a stable ID based on its source lesson and asset slot, such as `lesson:<lesson_id>:reusable`. Use the same identity across platform switches, asset content revisions, and repeated completions.
5. Undoing Explore or replaying a lesson does not remove an already collected item. Its detail page links to the lesson's current progress state, and ownership does not claim current mastery. Collection is a durable record that the milestone occurred.
6. An uncompleted lesson's asset remains freely accessible on its original page. The inventory organizes earned items; it does not paywall or lock the source material.
7. Copying and downloading are explicit user actions. Automatic collection saves metadata in the browser; it does not automatically download files to the learner's computer.

If shared progress has not been implemented, the inventory feature must first provide or integrate the minimum canonical Explore milestone and its persistence. An empty collection page without a working completion-to-collection path does not satisfy this proposal.

## Learner experience

### After completing a lesson

The completion control confirms the saved milestone and the added item together, for example: **Lesson explored · Behavioral Diff Review Checklist added to your inventory.** The item can be opened immediately or found later. If storage is unavailable, describe the session-only result accurately.

An already collected asset shows **In your inventory** beside its existing lesson copy/download actions. Repeating completion does not repeat a reward or inflate the collection count.

### Inventory page

Use a clear heading, collected count, search field, filters, and item list/grid. Start with recently collected items. Provide filters for the existing reusable asset types and curriculum region, plus sorting by recently collected, title, or curriculum order.

Each card includes a recognizable type icon, useful asset title, asset type, source lesson, region, and collection status. A small region emblem connects it to the adventure. The optional robot can appear as a compact portrait, but the collection works before a robot is created.

Selecting a card opens its detail route, proposed as `/inventory/[lesson]`. Detail content includes the readable asset, how to use it, any customization instructions supplied by the lesson, source lesson link, available platform variants, and **Copy** / **Download** actions. Only show platform selection where the asset actually contains variants; many shared assets are platform-neutral even though lessons have both tool tracks.

The collection does not need a second asset editor. Learners download or copy a template and customize it in their own project. The site must not imply that it can observe or overwrite those external copies.

### Empty and recovery states

- **No completed lessons:** explain automatic collection and link to the learner's next lesson. A preview may show examples with source lesson links, but must not count them as collected.
- **No filter matches:** show the active filters and a clear Reset filters action.
- **Backfilled items:** show one summary such as “Your completed lessons added 8 assets.” Do not mark migration time as the original completion date.
- **Storage unavailable:** keep the current-session collection usable and explain that it cannot be saved across visits.
- **Retired source:** preserve an unavailable-item entry with its saved title/type and explain that the published source has been removed. Do not fabricate a download or silently count it as currently available.

The summary distinguishes available items from retired records when necessary, for example “12 available · 1 retired.”

## Visual design

- Give the inventory the feel of a robot's organized equipment case: small region emblems, consistent artifact icons, tidy cards, and a clear preview surface. Prioritize finding and using the artifact over decorative rarity labels.
- At wide desktop widths, use a compact filter column with a two- or three-column card grid. At 700–900px, use filters above a one- or two-column layout, with readable titles and no compressed controls.
- The detail page uses a comfortable reading width and provides a clear Back to inventory action that restores filters and position. A wide-screen preview panel is an optional enhancement, not required for navigation.
- Show collection status and content revision/update labels independently. Neither should resemble an assessment score.
- A newly added item can receive a brief highlight. Respect reduced motion, avoid repeated collection animations on reload, and allow the learner to continue immediately.
- Support both themes, full keyboard operation, semantic links and filter controls, visible focus, and a polite live region for collection/copy results. Give icons text labels where needed; state must not rely on color alone.
- Preserve the distinction between **Inventory** (learning assets), **Toolkit** (reference plugins), and **Robot workshop** (avatar parts). They may link to one another without combining their ownership or installation semantics.

## Asset catalog and export design

Derive an inventory catalog at build time from published lessons. Do not hand-maintain a second list of artifacts or duplicate lesson bodies in browser storage.

Each catalog entry includes stable asset ID, lesson ID and canonical URL, asset title, type, path, summary, available representations, current revision/hash, and any platform-variant metadata. Extract a meaningful title from the asset's authored heading where possible, with a documented fallback such as `<lesson title> — <asset type>`. Only introduce an explicit author override if extraction cannot produce a good title.

Build a readable Markdown/text representation through the existing parsed content pipeline. Remove presentation-only wrappers structurally, preserve code fences, headings, links, and authored instructions, and label both platform variants where included. Referenced diagrams need a readable description and a link to a static rendered representation rather than a raw JSX tag. Unsupported custom markup must trigger content validation or a deliberate fallback, never silently drop instructions.

Use a stable filename such as `<lesson-id>-<asset-type>.md` for the first export format. The Markdown can contain configuration/code blocks without pretending it is an immediately executable `.json`, `.yaml`, or `.sh` file. Additional native formats require explicit authored export metadata and validation.

Inventory and source-lesson copy/download actions should consume the same normalized representation. Update the existing `AssetActions` boundary as needed so copied content matches downloaded content, clipboard rejection produces a useful fallback, and successful clipboard messages are only shown after a successful operation. Browser download initiation must not be described as proof that a file finished saving.

Do not require live model generation, a remote document service, or a plugin installation to view or export an item.

## Persistence, revisions, and reconciliation

Use a validated versioned inventory metadata store, for example `learn-ai:inventory:v1`, behind a small adapter to canonical lesson progress. Store asset ID, source lesson ID, earned/collected timestamp, last-seen content revision, and enough title/type metadata to display retired records. Store only bounded metadata; the current public asset content comes from the static build.

- Collection writes are idempotent by asset ID. Reconciliation ensures that if lesson completion succeeds but inventory persistence is interrupted, the asset is added on the next load.
- Preserve the earliest known valid earned timestamp. For legacy records without a reliable date, show “Collected from previous progress” instead of inventing an acquisition time.
- Merge earned item IDs across tabs without losing records. Storage listeners and same-tab progress updates should refresh counts without a page reload.
- Load storage after hydration; avoid overwriting existing metadata with default empty state. Tolerate malformed entries, unknown schema versions, unavailable storage, and unknown lesson IDs.
- The collection points to the latest published version of an asset. A content revision shows **Updated since your last visit**; inspecting it can advance the last-seen revision. Downloaded copies in the learner's project remain outside the site's control.
- Removing or drafting a source lesson preserves its collection record as unavailable; restoring the same stable ID reconnects it. A type or title change does not create a duplicate item.
- Resetting lesson progress and erasing collection history are distinct effects that must be explicit in any future reset UI. The first version need not add a per-item Delete action that would immediately conflict with automatic reconciliation.
- State once in the inventory help text that collection progress is saved in this browser and clearing site data removes it. An asset download preserves that file, not the inventory state or cross-device synchronization.

## Suggested build approach

1. Define catalog types and build the asset projection from `getRegistry()`, reusing the existing body parser and source metadata. Add catalog/reference/title/export validation to the content-validation workflow.
2. Implement normalized export generation and stable filenames; share it with lesson-level `ReusableAsset`/`AssetActions` so there is one source for copied and downloaded content.
3. Implement inventory metadata validation, idempotent collection, reconciliation against canonical Explore progress, and cross-tab updates. Integrate existing progress if present; otherwise implement the shared minimum contract rather than a separate inventory-specific completion model.
4. Add a static `app/inventory/page.tsx` and generated item routes, plus client components such as `InventoryCollection`, `InventoryFilters`, and `CollectionNotice`. Keep filesystem registry access server-side and send only serialized public metadata to client components.
5. Generate asset detail pages and download files at build time. Load only the content needed for the selected asset instead of compiling all lesson MDX in a client grid. Scope collection counts to the valid catalog plus separately labeled retired records.
6. Add completion acknowledgements, the source-asset “In your inventory” state, and a navigation entry. Preserve existing `/patterns` links and canonical lesson URLs.
7. Extend `DESIGN.md`, `PRODUCT.md`, and authoring documentation with collection semantics, asset title/export conventions, update behavior, and persistence limits. Preserve existing full-lesson Markdown and MCP representations while adding inventory exports.

Existing relevant files include `lib/content/body.ts`, `loader.ts`, `registry.ts`, `markdown.ts`, `components/mdx/ReusableAsset.tsx`, `AssetActions.tsx`, and `components/layout/SiteHeader.tsx`. New inventory modules should be kept separate from `lib/toolkit.ts`, whose records describe installed/reference plugins.

## Acceptance criteria

- [ ] Explicitly completing a lesson automatically adds exactly one matching reusable asset, with no manual Save/Collect action.
- [ ] Existing valid completion records backfill correctly; interrupted collection writes recover through reconciliation.
- [ ] Visiting, scrolling, copying, downloading, switching platforms, and repeated completion do not generate false or duplicate collection events.
- [ ] Undoing Explore preserves the collected item without claiming current lesson mastery.
- [ ] Inventory cards expose useful titles, types, source lessons, and regions; search, filters, sorting, empty states, and available/retired counts behave consistently.
- [ ] Selecting an item opens readable content, usage guidance, applicable platform variants, a working source link, and functional Copy/Download actions.
- [ ] Exports have descriptive filenames and preserve required content without leaking presentation-only JSX or pretending Markdown is executable config.
- [ ] Source-lesson and inventory actions use the same export representation and show honest success/failure states.
- [ ] Published asset updates, removed sources, changed titles/types, invalid saved records, blocked storage, and multi-tab updates have the specified outcomes.
- [ ] No application code or UI implies that collection observes, edits, or syncs copies saved in external projects.
- [ ] Inventory, plugin Toolkit, and robot equipment have distinct labels and ownership semantics.
- [ ] The experience works at 800px and 1440px, with usable narrow layouts, both themes, keyboard operation, accessible result announcements, and reduced motion.
- [ ] The feature works without a robot, map renderer, boss mission, or challenge system, but includes a working canonical lesson-completion trigger.
- [ ] Content validation, relevant component/content tests, and the static production build pass; existing lesson routes and Markdown/MCP outputs remain valid.

## Validation plan

At implementation time, test collection/reconciliation against fresh, previously completed, repeated, undone, and removed lessons; partial writes; legacy timestamps; corrupt storage; and merged tab updates. Test export normalization against each existing asset type, code fences, custom markup, diagrams, and any actual platform variants. Verify generated filenames and that copy/download content matches.

DOM tests cover completion acknowledgement, filtering, sorting, item status, and failed clipboard operations. Browser checks cover complete lesson → automatic addition → open inventory → copy/download → reload, plus saved-state migration, storage failures, updates, and keyboard navigation at desktop/split-screen widths. Inspect the real downloaded file rather than relying only on a toast.

Run relevant Vitest suites, content validation, and a static production build when implementing. This documentation-only PR requires document/diff checks and changes no runtime behavior.

## Future integration boundaries

Chapter missions can later contribute separately identified briefs or artifacts through explicit reward mappings; avoid collecting duplicates of the same lesson asset under new names. Robot parts remain in the workshop, with an optional link from inventory to equipment. Weekly quests can encourage applying a collected checklist or config. Mastery ranks can display evidence separately without treating possession of an asset as proof of skill.
