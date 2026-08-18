# Learning Platform — System Design

**Status:** Approved design, pending implementation plan
**Date:** 2026-08-18
**Relationship to `project.md`:** complementary. `project.md` specifies the instruction-file system that governs authoring; this document specifies the platform that renders and delivers the content.

---

## 1. What This System Is

An AI education platform that teaches practical agentic system design. It moves a
learner from operating AI through a chat box to designing, securing, and evaluating
agentic systems they build themselves.

The product is a website with two content surfaces:

- **Lessons** — a linear, progressive curriculum organized into paths and levels.
- **Patterns** — a non-linear reference library of architectural solutions.

Every lesson teaches one capability, carries a working implementation for both Claude
and Codex, addresses what could go wrong with that capability, and sends the learner
away with a reusable artifact — a template, a config file, a checklist, a rubric.

Success is measured by what a learner can build, not by how many lessons they finish.

### Who it serves

Developers and technical operators who already use AI assistants and want to build
systems with them. Basic programming competency is assumed. The platform does not
teach machine learning theory, model training, or general programming.

### Relationship to `project.md`

`project.md` is a 2,000-line specification of the *instruction-file system* that governs
how content gets authored — `AGENTS.md`, `.claude/MAIN.md`, and five specialized
governance documents defining lesson structure, pattern structure, curriculum integrity,
and security requirements.

This document specifies the *platform*. A central decision here is that the contracts
`project.md` describes in prose become executable schemas, enforced at build time.

---

## 2. Locked Decisions

Each decision below was made deliberately, with its trade-off accepted. They are recorded
as settled, not as open questions.

| Decision | Choice | Why |
|---|---|---|
| Runtime | Next.js + Tailwind only | One runtime, one deploy, one dependency tree for a solo operator |
| Python | Deferred entirely | No job for it in an MVP that ships static content; it returns as a separate service when LLM-backed work arrives |
| Content store | MDX files in the repository | Version control, review, audit trail, and rollback come free from git — all four are required by `project.md` |
| Accounts | None at MVP | Progress lives in `localStorage`. Zero auth surface, zero PII, fully static deploy |
| Platform coverage | Claude **and** Codex tracks in every lesson and pattern | Genuine tool neutrality is the positioning. Cost — roughly double authoring and double drift risk — is accepted |
| Launch volume | Paths 0–2: ~25 lessons, 12 patterns | Through the AI Operator level, which is a coherent standalone product: the learner ends able to configure a working agent workspace |
| Content architecture | Build-time content layer over MDX | Makes the lesson and pattern contracts enforceable rather than aspirational |
| Visual direction | Apple HIG structure, warm accent | HIG spacing, type scale, and deference to content; one warm accent instead of system blue, so the interface reads as its own rather than as a system settings panel |
| Interactive rail | Scripted terminal replay, optional per lesson | Frontend only. No execution, no backend, no security surface |

### Explicitly out of scope for MVP

Diagnostic assessment, builder tools (AGENTS.md generator, skill composer, MCP
configurator, workflow canvas, security checklist), capstone workspace, evaluation
tools, community features, Paths 3–4, real code execution, and user accounts.

All remain in the long-term product described by `project.md`. None ship at launch.

---

## 3. Features

### Lesson delivery

A lesson page is a three-column layout: a collapsible module rail on the left, prose in
the center, and a sticky platform rail on the right.

The header renders directly from frontmatter — breadcrumb, level badge, title, one-line
summary, difficulty, and duration. The footer carries previous/next navigation derived
from the prerequisite graph, and a "report an issue with this lesson" link, which gives
content quality assurance a feedback loop at no infrastructure cost.

The **platform rail** is the central interface decision. Rather than interleaving Claude
and Codex instructions inside the prose, the reader selects a tool once and the rail
follows them through every lesson. Prose stays tool-neutral; the rail carries
implementation steps, copyable configuration, and — where authored — a terminal replay.
The doubling stays in authoring, where it is unavoidable, rather than in reading, where
it would halve comprehension.

### Pattern library

Pattern cards follow the 18-section structure from `project.md`, including the two
sections most reference libraries omit and this one requires: **when not to use this
pattern**, and **failure modes**. Both are required non-empty by schema.

The library is filterable by category, complexity, and curriculum level, and every card
cross-links to the lessons that introduce it and the patterns it combines with or
replaces.

### Progress

Lesson completion is tracked client-side and surfaced on the curriculum map. There is no
gating: prerequisites are advisory and all content remains reachable at all times, as
`project.md` specifies.

### Search

A command palette over lesson and pattern titles, summaries, and headings.

---

## 4. High-Level Architecture

### Pipeline

```
content/*.mdx  →  schema  →  graph  →  registry  →  static pages
                  (gate)     (gate)
```

Five stages. Two of them are gates that fail the build.

1. **Author.** MDX files with YAML frontmatter in `content/lessons/` and
   `content/patterns/`. Git is the content management system.
2. **Schema** (`lib/content/schema.ts`). Zod parses frontmatter and walks the MDX AST
   for required sections. Fails on a missing Codex track, a missing security note, or a
   missing reusable asset.
3. **Graph** (`lib/content/graph.ts`). Builds the prerequisite DAG and resolves every
   cross-reference. Fails on a dangling prerequisite, a cycle, an unreachable lesson, or
   a broken lesson-to-pattern link.
4. **Registry** (`lib/content/registry.ts`). Compiles a typed index: navigation tree,
   path ordering, cross-links, and the search index.
5. **Render.** App Router prerenders every page from the registry. Progress and platform
   selection are read on the client.

### Repository structure

```
learn-AI-Ksawyoux/
├── content/
│   ├── lessons/          <path>/<lesson-id>.mdx  (+ optional .replay.json)
│   └── patterns/         <pattern-id>.mdx
├── lib/content/
│   ├── schema.ts         Zod schemas for lesson and pattern frontmatter + body
│   ├── graph.ts          prerequisite DAG, cross-link resolution, validation
│   └── registry.ts       compiled typed index consumed by routes
├── app/                  App Router pages
├── components/
│   ├── mdx/              PlatformTabs, TerminalReplay, ReusableAsset, SecurityNote…
│   └── ui/               design system primitives
├── docs/                 this spec, reference material
└── .claude/              instruction files per project.md
```

### Deployment

Vercel, statically generated. Deliberately not `output: 'export'` — the static result is
identical today, but route handlers remain available for when the deferred Python service
arrives, at no present cost.

---

## 5. Design

### Lesson frontmatter

```yaml
lesson_id: string                 # unique, kebab-case, must match filename
title: string
level: 0 | 1 | 2 | 3 | 4          # 0 = orientation. 3 and 4 are reserved for
                                  # post-MVP paths; no launch content uses them
path: "orientation" | "ai-user" | "ai-operator"   # MVP paths only; the enum
                                  # widens when Paths 3–4 land
duration_minutes: number          # 1–90
prerequisites: string[]           # must resolve to existing lesson_ids
capabilities_unlocked: string[]   # minimum 1
reusable_asset_type: "template" | "config" | "skill" | "snippet"
                   | "diagram" | "checklist" | "rubric" | "framework"
status: "draft" | "published"     # draft relaxes section requirements
                                  # and is excluded from production builds
```

### Lesson body — enforced structure

The twelve-part lesson structure from `project.md` becomes required MDX sections. Three
are enforced by schema because they encode decisions that would otherwise erode:

- **`<PlatformTabs>` must contain both a `claude` and a `codex` child.** One track
  present is a build error. This is where full dual-track parity stops being a policy
  and becomes a property of the system.
- **`<SecurityNote>` is required in every lesson.** `project.md` states that security is
  non-negotiable at every level; the schema is where that sentence acquires teeth. It
  sits inline wherever the risk actually is, not as a numbered section.
- **`<ReusableAsset>` is required, and its `type` must match frontmatter.** Every lesson
  ships a takeaway or it does not ship.

The `status: draft` escape hatch exists because a strict schema would otherwise make it
impossible to write a lesson in pieces. Drafts relax section requirements and are
excluded from production builds.

**Accepted trade-off:** this schema makes authoring a lesson meaningfully harder than
writing markdown. That is deliberate. Across 25 lessons in two tracks plus 12 patterns in
two tracks, structural drift is the default outcome, and a compiler is the only mechanism
that reliably prevents it.

### Pattern frontmatter

```yaml
pattern_id: string
name: string
category: "reasoning" | "coordination" | "knowledge" | "safety" | "workflow"
complexity: "beginner" | "intermediate" | "advanced"
related_level: 1 | 2 | 3 | 4       # 3 and 4 reserved for post-MVP paths;
                                  # no launch content uses them
combines_with: string[]           # must resolve
alternatives: string[]            # must resolve
status: "draft" | "published"
```

### Pattern body — enforced structure

All eighteen sections from `project.md` are schema-required, on the same terms as the
lesson structure. Three deserve naming because they are the ones that erode first:

- **Both platform implementation notes.** A pattern card carrying only Claude guidance
  is a build error, exactly as a lesson missing its Codex track is. Dual-track parity is
  a locked decision and it applies to patterns, not only to lessons.
- **Security considerations.** Attack surface, isolation boundaries, and what to monitor.
- **When *not* to use this pattern, and failure modes.** The two sections most reference
  libraries omit, and the two that prevent pattern overuse.

Pattern enforcement is deliberately as strict as lesson enforcement. A loose pattern gate
beside a strict lesson gate would let parity decay in the library while appearing intact
in the curriculum.

### Routes

| Route | Contents |
|---|---|
| `/` | Landing |
| `/learn` | Curriculum map — paths, levels, progress |
| `/learn/[path]/[lesson]` | Lesson page |
| `/patterns` | Library with category, complexity, and level filters |
| `/patterns/[pattern]` | Pattern card |

### Platform rail

Selection persists at `learn-ai:platform:v1` and applies across every lesson.

An inline blocking script in `<head>` reads the stored platform and dark-mode preference
and stamps `data-platform` and `data-theme` on `<html>` before first paint. Without it,
every lesson briefly renders the wrong track on load.

### Terminal replay

`<TerminalReplay>` renders a canned frame sequence with a Run control — typed command,
output, pauses. There is no execution: frames are data.

Frames live in `content/lessons/<lesson-id>.replay.json`, keyed **per platform**, because
Claude and Codex run different commands. A lesson may carry a replay for one track, both,
or neither.

```ts
type Frame = {
  type: "input" | "output" | "pause"
  text?: string
  delayMs?: number
}

type ReplayFile = {
  claude?: Frame[]
  codex?: Frame[]
}
```

Malformed frames render the static track rather than crashing the page.

### Progress

```ts
type Progress = {
  version: 1
  lessons: Record<string, { status: "complete"; completedAt: string }>
}
```

Stored at `learn-ai:progress:v1`. The version prefix exists so that a future migration
into user accounts is a read of a known shape rather than archaeology.

### Search

The build emits a JSON index over titles, summaries, and headings. At roughly 37
documents, search runs client-side and in-memory behind a command palette. No search
service, no server component.

### Design system

```
font stack   -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif
mono stack   ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace
spacing      8pt grid — 4 8 12 16 24 32 48 64
radius       6 / 10 / 14
accent       one warm hue, defined as a light/dark pair
active state black on light, white on dark
```

SF Pro cannot be legally served over the web — Apple's license covers Apple-platform UI,
not `@font-face`. Leading with `-apple-system` gives visitors on Apple hardware the real
face at no cost, and Inter is the metric-compatible fallback everywhere else.

Light and dark are equal citizens, implemented as token swaps on `:root`. Neither is a
filter applied to the other.

Implementation loads the `impeccable`, `frontend-design`, and `ui-ux-pro-max` skills per
the global working agreement. They were deliberately not consulted during design, because
the brainstorming process forbids implementation skills before a plan exists.

### Error handling

| Failure | Behavior |
|---|---|
| Schema violation | Build fails; the message names the file and the field |
| Graph violation | Build fails — dangling prerequisite, cycle, unreachable lesson, or broken cross-link |
| Unknown route slug | `notFound()` |
| Broken internal link | Impossible at runtime: every internal link is generated from the registry, so breakage surfaces as a build error |
| `localStorage` unavailable | Progress degrades to in-memory for the session. No crash, no error banner |
| Malformed replay frames | Component renders the static track instead |

### Testing

- **Vitest — schema.** A valid fixture passes; each individual violation fails with the
  expected message.
- **Vitest — graph.** Cycle detection, dangling prerequisites, unreachable lessons.
- **Vitest — registry.** Shape and ordering.
- **Build test.** A fixture content directory must build clean.
- **Playwright smoke.** Lesson renders; platform toggle swaps the rail; progress survives
  reload; light and dark both render correctly.

Prose content is not tested. The schema is the content test.

---

## 6. Implementation Plan

| # | Milestone | Contents |
|---|---|---|
| 1 | Content layer | Schema, graph, registry, one fixture lesson rendering end to end |
| 2 | Lesson page | Design tokens, three-column layout, platform rail, dark mode |
| 3 | Pattern library | Cards, filters, cross-linking, search index and palette |
| 4 | Curriculum surface | Progress, curriculum map, landing page |
| 5 | Terminal replay | `<TerminalReplay>` component and replay file loading |
| 6 | Content authoring | 25 lessons × 2 tracks, 12 patterns × 2 tracks |

Milestones 1–5 are platform work — roughly three weeks. Milestone 6 is the project. The
platform exists to make milestone 6 survivable; it is not the hard part.

**Sequencing note:** author one complete lesson at full quality during milestone 1, not
milestone 6. It is the only way to learn the real cost per lesson while the schema can
still change cheaply.

Per the global working agreement, milestones 1–5 are planned at Opus 5 and delegated to
Codex `gpt-5.6-terra` at high effort, with review before anything lands.

---

## 7. Deferred, With Triggers

| Deferred | Returns when |
|---|---|
| Python service | LLM-backed grading, diagnostic scoring, or an evaluation harness is scoped |
| User accounts | Cross-device progress or completion analytics become necessary |
| Builder tools | Lessons and patterns are shipping and a tool has proven demand behind it |
| Paths 3–4 and capstone | Paths 0–2 have learners and feedback |
| Real execution sandbox | Not without a dedicated security design |

---

## 8. Open Questions

None blocking. The following are decisions for implementation time, not design time:

- The exact warm accent hue, chosen against the real interface rather than in the
  abstract.
- Whether the module rail groups by path or by level when Paths 3–4 eventually land.
- Whether pattern cards need their own replay support, or whether replays stay
  lesson-only.

---

## 9. Repository Notes

This directory is not yet a git repository. When it is initialized, `.gitignore` should
exclude `.superpowers/` and `.playwright-mcp/`, which hold brainstorming session state
and browser automation output respectively.

`.claude/settings.json` sets `worktree.bgIsolation` to `none`, because background-session
worktree isolation requires a git repository and this project does not have one yet.
