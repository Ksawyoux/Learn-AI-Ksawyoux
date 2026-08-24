# Agentic System Design Path — Implementation Plan

**Goal:** Ship the first four lessons of a new Level-3 lesson path, `agentic-system-design`, integrated into the running site: new path in the content layer, new reusable-asset types, a versioned diagram-asset layer, and the MDX components the lessons need.

**Scope of this plan:** lessons 1–4 of 12. The remaining eight (tool use and MCP, planning, approval gates, multi-agent topologies, memory architecture, knowledge retrieval, guardrails, evaluation) follow the same contract and land later.

**Source material:** Antonio Gulli, *Agentic Design Patterns*, chapters 1–4. The patterns and their failure modes come from the book; the terminal-agent implementation, the security treatment, and the reusable assets are this platform's own.

**Reference implementation:** `docs/previews/knowledge-retrieval-lesson.html` — the published preview of lesson 10, which establishes the visual and interaction language these lessons render into.

**Spec:** `docs/superpowers/specs/2026-08-18-learning-platform-design.md`

---

## Spec Deltas

Three changes to the shipped contract. Each is additive; no existing lesson or pattern changes meaning.

1. **`LESSON_PATHS` gains `agentic-system-design`.** The spec lists Paths 3–4 as out of MVP scope. That is now reversed for this path. `PRODUCT.md` and `docs/curriculum.md` are updated to match rather than left contradicting the shipped content.

2. **`REUSABLE_ASSET_TYPES` gains four Level-3/4 kinds:** `architecture`, `threat-model`, `eval-harness`, `decision-record`. The existing eight cover standing something up; these cover designing and evaluating it.

3. **Diagrams become versioned content, not markup.** A new `content/assets/diagrams/*.json` tree holds diagram specs validated at build time, rendered by a `<Diagram id="…" />` component. A lesson referencing an unknown id fails the build, and a diagram no reference points at fails the build too. This makes a diagram reviewable in a diff and reusable across lessons.

## Global Constraints

- TypeScript `strict: true`. No `any` in `lib/content/`.
- Validation **aggregates** issues; never throw on the first bad file.
- Every content error names the file and, where applicable, the field.
- Tokens only. `app/components.css` introduces no raw colour, no off-ramp font size, no radius outside 6 / 10 / 14. The design hook enforces this.
- Animate `transform` and `opacity` only. Never `width`, `height`, `padding`, or `margin`.
- Every interactive control is keyboard operable and respects `prefers-reduced-motion`.
- Commit per task. Never push to `main`.

---

## Part A — Content layer (delegated to Codex, lane `execute`)

### Task A1: Path and asset types

**Files:** `lib/content/types.ts`, `app/page.tsx`, `app/learn/page.tsx`, `app/learn/[path]/[lesson]/page.tsx`, `components/layout/SiteHeader.tsx`, `tests/scaffold.test.ts`, `tests/content/schema.test.ts`

Add `"agentic-system-design"` to `LESSON_PATHS` and the four asset types to `REUSABLE_ASSET_TYPES`. Four `Record<LessonPath, …>` maps and one `Record<string, string>` of asset labels must be extended — the typed ones fail compilation until they are, which is the intended enforcement.

Path copy for the curriculum and landing pages:

> **Agentic System Design** — Compose the patterns into systems: chain, route, parallelise, and critique work an agent does on your behalf.

Asset labels: Architecture, Threat model, Eval harness, Decision record.

### Task A2: Diagram asset layer

**Files:** new `lib/content/assets.ts`, plus `lib/content/{body,loader,registry,types}.ts`

A diagram spec is a JSON file under `content/assets/diagrams/`:

```json
{
  "id": "chain-vs-monolith",
  "title": "One prompt against four, on the same task",
  "description": "Long-form alt text. Required.",
  "viewBox": [0, 0, 640, 320],
  "bands": [{ "label": "MONOLITHIC", "y": 18 }],
  "nodes": [
    { "id": "n1", "x": 12, "y": 42, "w": 146, "h": 46,
      "title": "Summarise", "sub": "market report", "tone": "default" }
  ],
  "edges": [{ "d": "M85 88 V 108", "tone": "default", "label": "structured output" }]
}
```

- `tone` is one of `default | accent | sunken` for nodes, `default | accent | dashed` for edges. No colours in the file — tone maps to the design tokens in CSS.
- Zod-validated. Unknown keys rejected. `description` required and non-empty: it becomes the SVG `<desc>`, so an undescribed diagram cannot ship.
- Loader collects `<Diagram id="…" />` references from every lesson body (extend `analyzeBody`, following how `<Track>` and `<ReusableAsset>` are already detected). Two new validations: every referenced id resolves, and every spec file is referenced at least once.

### Task A3: Components

**Files:** `components/mdx/{Diagram,Figure,Collapse,AssetActions}.tsx`, `components/mdx/{ReusableAsset,index}.tsx`, `app/components.css`

- **`Figure`** (server) — the frame: label, monospace id, caption, action slot. Wraps `Diagram`.
- **`Diagram`** (server) — renders a spec to SVG. `role="img"`, `<title>` and `<desc>` wired by `aria-labelledby`. Classes only; every colour resolves from a token.
- **`Zoom`** (client, used by `Figure`) — expand to a focus-trapped dialog with pointer and keyboard pan/zoom; `Esc` closes and returns focus to the opener.
- **`Collapse`** (server) — `<details>`-based aside. No height animation.
- **`AssetActions`** (client) — copy and download the reusable asset. The asset's raw MDX source is extracted at build time from the mdast node positions of the `<ReusableAsset>` element and carried on the registry, so copy yields real markdown rather than DOM text.
- `ReusableAsset` gains an optional collapse toggle, default expanded.

### Task A4: Tests

**Files:** `tests/content/assets.test.ts`, `tests/content/{body,loader,graph}.test.ts`, `tests/components/*.dom.test.tsx`

- Schema: valid spec parses; missing `description` fails; unknown `tone` fails; unknown key fails.
- Loader: unknown `<Diagram id>` produces an issue naming file and id; an unreferenced spec file produces an issue.
- Graph: lessons in the new path order by prerequisite; prev/next resolve.
- DOM: `Collapse` toggles; `Zoom` opens, closes on `Esc`, restores focus; `AssetActions` copy writes the markdown source.

---

## Part B — Lessons (authored here, not delegated)

All four are `path: agentic-system-design`, `level: 3`, `status: published`, `related_patterns: []` (the pattern library is empty and the graph rejects unresolved references). The chain runs `your-agent-workspace` → 1 → 2 → 3 → 4.

Every lesson carries the eleven required sections, both platform tracks, at least one `<SecurityNote>`, and exactly one `<ReusableAsset>` matching its frontmatter.

### B1 — `chaining-steps` · 30 min · asset `template` · unlocks `decomposes-task-into-chain`

**Pattern:** decomposition into a sequence where each step's output is the next step's input.

**The failure it prevents:** a single prompt carrying four jobs. The book's list of what goes wrong is the spine of *Why It Matters* — instruction neglect, contextual drift, error propagation, and hallucination rising with cognitive load. The worked example is the book's: analyse a market report, summarise it, extract trends with supporting data, draft an email. It summarises well and quietly drops the extraction.

**Terminal translation:** a chain between agent invocations needs a contract at each seam. Three carriers, in increasing durability: a structured message, a plan file on disk, a committed intermediate artifact. Structured output (JSON with a named schema) is what makes a seam checkable instead of hopeful — the book's point about parse ambiguity, applied to handoffs between sessions.

**Diagram:** `chain-vs-monolith` — one prompt with four jobs above, four prompts with one job each below, with the seam contract labelled between each pair.

**Security:** every seam is an injection point. Step 2 consumes step 1's output as instructions; if step 1 read untrusted input, step 2 is executing it. Validate structured output against its schema, never `eval` it, and keep write capability out of every step that does not need it.

**Asset — Chain Spec (template):** per step, the single job, the role, the input contract, the output schema, the validation that must pass before the next step runs, and what happens when it does not.

### B2 — `routing-work` · 30 min · asset `framework` · unlocks `routes-work-to-handler`

**Pattern:** conditional dispatch — evaluate the input, select the handler.

**The four mechanisms, from the book, with the trade-off each buys:** rule-based (fastest, fully deterministic, brittle on novel input), embedding-based (semantic, needs an index, opaque when wrong), LLM-based (most flexible, a model call of latency and cost per decision, non-deterministic), and a fine-tuned classifier (fast and accurate in-domain, needs labelled data and a training loop).

**Terminal translation:** you already route — which model, which lane, which skill, which tool, and when to stop and ask a human. The lesson's argument is to route with rules until a rule cannot express the distinction, because a deterministic router is one you can test. `CLAUDE.md` task routing is a rule-based router written in prose.

**Diagram:** `routing-mechanisms` — one input, four router implementations side by side, each annotated with its cost and its failure mode.

**Security:** the router is a privilege boundary. Choosing the handler chooses the tool scope, so a mis-route is a capability grant. Routing on untrusted input means an attacker chooses the branch. Default the fallback route to the least-privileged handler, never the most capable one.

**Asset — Routing Table (framework):** signal, mechanism, destination, privilege granted, fallback, and how the route is tested.

### B3 — `running-in-parallel` · 30 min · asset `architecture` · unlocks `parallelizes-independent-work`

**Pattern:** run independent subtasks concurrently, then join.

**The shape:** the book's research example — searching two sources sequentially, versus searching both at once and synthesising after. Wall-clock is the slowest branch, not the sum. The gain is largest where work is latency-bound rather than compute-bound.

**Terminal translation:** the independence test is the whole lesson. Two tasks are parallelisable when neither reads what the other writes and neither's output is the other's input. Anything else is a race dressed as throughput. Where agents write files, isolation is a git worktree per agent; where they only read, no isolation is needed. The join is sequential by definition, and a failure policy is required: one branch failing must not silently produce a partial synthesis.

**Diagram:** `fanout-join` — sequential timeline against a fan-out timeline on the same five tasks, with the barrier and the join marked, plus the shared-state edge that makes one pair unsafe to split.

**Security:** parallelism multiplies blast radius. N agents with write access are N chances to write the wrong thing, concurrently, with interleaved logs that make attribution hard. Scope each branch's permissions to its own job, isolate writers, and require the join — not the branches — to be the thing that commits.

**Asset — Fan-out Spec (architecture):** the independence test applied per task pair, isolation per branch, the join rule, the failure policy, and the sequential fallback.

### B4 — `reflection-loops` · 30 min · asset `template` · unlocks `runs-critique-loop`

**Pattern:** execute, critique, refine, repeat under a stopping condition.

**Producer and Critic:** the book's central point, and the one most often skipped — separating the roles beats self-review, because an agent reviewing its own work carries the bias of having produced it. The Critic gets a distinct persona and explicit criteria; its output is structured feedback, not a rewrite.

**Terminal translation:** this is the delegation pipeline the reader may already be running. Never let the implementing session audit itself; a fresh session, ideally a different model, is the cheapest real critic. Ground the critique in objective signal — tests, types, a linter, a diff — because a critic with only opinions produces churn. Cap the iterations, and state what happens at the cap.

**Diagram:** `producer-critic` — the loop with its four stages, the criteria feeding the Critic, the stopping condition on the back edge, and the two roles held visibly apart.

**Security:** a critic that can also apply its own fixes is an unreviewed write path — the loop becomes an agent editing your repository against criteria it is also interpreting. Keep critique read-only, apply changes as a separate reviewed step, and never let the stopping condition be the critic's own satisfaction with an unbounded loop.

**Asset — Critic Brief (template):** the criteria, the objective signal each criterion is checked against, the evidence the critic must cite, the structured verdict format, the iteration cap, and the escalation when the cap is hit.

---

## Part C — Documentation

**Files:** `docs/curriculum.md`, `PRODUCT.md`, spec addendum

Add the path, its four shipped lessons, and the asset-type additions. `PRODUCT.md` currently states Paths 3–4 are out of scope; that line is corrected rather than left to contradict the site.

---

## Verification

- `npm run validate:content` passes; deliberately breaking a `<Diagram id>` produces a named error.
- `npm test` green, including the new asset, loader, and DOM tests.
- `npm run build` succeeds and statically generates the four new lesson routes.
- The four lessons render at 700–900px with no horizontal scroll, in both themes.
- Keyboard: tab to every control, `Esc` closes the zoom dialog and returns focus.
- The impeccable design hook reports no findings on the changed files.
