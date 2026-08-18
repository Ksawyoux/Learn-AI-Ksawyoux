# Content Layer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the build-time content layer that turns MDX lesson and pattern files into a validated, typed registry, and render one fixture lesson end to end from it.

**Architecture:** MDX files on disk are parsed for frontmatter (`gray-matter`) and body structure (`unified` + `remark-mdx` walking the mdast). Zod validates frontmatter; a body analyzer checks required sections and required MDX components. A graph module resolves the prerequisite DAG and every cross-reference. A registry module compiles the result into a typed index consumed by App Router pages. Validation failures aggregate rather than throwing on the first error, and any failure fails the build.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Zod, `gray-matter`, `unified`/`remark-parse`/`remark-mdx`/`unist-util-visit`, `next-mdx-remote`, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-08-18-learning-platform-design.md`

---

## Spec Deltas

Three additions this plan makes to the spec. They are consequences of the spec's own decisions rather than new choices, but they change the frontmatter contract and should be folded back into the spec after review.

1. **`summary: string` added to lesson and pattern frontmatter.** The spec's lesson header renders "a one-line summary" and the search index covers "titles, summaries, and headings", but no frontmatter field carried it. Required, 1–200 characters.

2. **`related_patterns: string[]` added to lesson frontmatter.** The spec requires lesson-to-pattern cross-links to resolve at build time. Nothing could resolve without a field naming them. Optional, defaults to `[]`.

3. **The twelve-part lesson structure compiles to eleven required headings.** Spec parts 5 (Claude implementation) and 6 (Codex implementation) merge into one `## Implementation` section containing `<PlatformTabs>`, because the platform rail decision moved both tracks into a single switchable component. Both tracks remain individually required — enforcement moved from "two sections exist" to "both `<Track>` children exist". Pattern cards collapse the same way: eighteen sections become sixteen required headings, since "Pattern Name" is frontmatter and the two platform-notes sections merge into `## Implementation Notes`.

## Global Constraints

- Node 24.x, npm 11.x. Verified present: Node v24.3.0, npm 11.6.0.
- TypeScript `strict: true`. No `any` in `lib/content/`.
- Validation **aggregates** issues. Never throw on the first bad file — an author fixing 25 lessons needs the whole list.
- Every content error message names the file and, where applicable, the field.
- `status: "draft"` relaxes body-section requirements and excludes the document from production builds. Frontmatter validation still applies in full to drafts.
- Font stack, verbatim: `-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif`. Mono: `ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace`.
- Spacing is an 8pt grid: 4 8 12 16 24 32 48 64. Radii: 6 / 10 / 14.
- Light and dark are token swaps on `:root`, defined as equal citizens. Milestone 1 ships tokens only; visual design is milestone 2.
- Commit after every task. Never push. Never commit to `main`.

## File Structure

| File | Responsibility |
|---|---|
| `lib/content/types.ts` | Shared types and constants. No logic, no imports from other content modules. |
| `lib/content/schema.ts` | Zod frontmatter schemas and their parse wrappers. |
| `lib/content/body.ts` | mdast analysis: heading extraction, MDX component detection, body rules. |
| `lib/content/loader.ts` | Filesystem walk, `gray-matter` split, orchestrates schema + body validation. |
| `lib/content/graph.ts` | Prerequisite DAG, cycle and reachability detection, cross-link resolution, ordering, prev/next. |
| `lib/content/registry.ts` | Compiles loader + graph output into the typed registry. Caches. Throws on issues. |
| `scripts/validate-content.ts` | CLI entry point for fast authoring feedback. |
| `app/learn/[path]/[lesson]/page.tsx` | Lesson route. Static params from registry. |
| `components/mdx/PlatformTabs.tsx` | Client component. Track switching, persisted selection. |
| `content/lessons/orientation/first-instruction-file.mdx` | Fixture lesson, complete and publishable. |

Files split by responsibility, not by layer. `types.ts` is dependency-free so every other module can import it without cycles.

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `lib/content/types.ts`, `tests/scaffold.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `Platform`, `ReusableAssetType`, `LessonPath`, `ContentIssue`, `REUSABLE_ASSET_TYPES`, `LESSON_PATHS`, `PLATFORMS` from `lib/content/types.ts`

- [ ] **Step 1: Initialize the project**

```bash
npm init -y
npm install next@15 react@19 react-dom@19 zod gray-matter unified remark-parse remark-mdx unist-util-visit next-mdx-remote
npm install -D typescript @types/node @types/react @types/react-dom tailwindcss @tailwindcss/postcss postcss vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom tsx
```

- [ ] **Step 2: Write the config files**

`package.json` scripts block — replace the generated `scripts` entirely:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest",
    "validate:content": "tsx scripts/validate-content.ts"
  }
}
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`next.config.ts`:

```ts
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx"],
}

export default nextConfig
```

`postcss.config.mjs`:

```js
export default {
  plugins: { "@tailwindcss/postcss": {} },
}
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
})
```

- [ ] **Step 3: Write the app shell and tokens**

`app/globals.css`:

```css
@import "tailwindcss";

@theme {
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
}

:root {
  --surface: #ffffff;
  --surface-sunken: #f7f7f8;
  --border: #ebebee;
  --text: #1d1d1f;
  --text-muted: #6e6e73;
  --accent: #c2410c;
  --accent-surface: #fdf0e9;
  --active: #1d1d1f;
  --active-text: #ffffff;
}

:root[data-theme="dark"] {
  --surface: #1d1d1f;
  --surface-sunken: #151517;
  --border: #313135;
  --text: #f5f5f7;
  --text-muted: #a1a1a6;
  --accent: #f0a882;
  --accent-surface: #3a2318;
  --active: #f5f5f7;
  --active-text: #1d1d1f;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --surface: #1d1d1f;
    --surface-sunken: #151517;
    --border: #313135;
    --text: #f5f5f7;
    --text-muted: #a1a1a6;
    --accent: #f0a882;
    --accent-surface: #3a2318;
    --active: #f5f5f7;
    --active-text: #1d1d1f;
  }
}

body {
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-sans);
}
```

`app/layout.tsx`:

```tsx
import type { ReactNode } from "react"
import "./globals.css"

export const metadata = {
  title: "Learn AI",
  description: "Practical agentic system design.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

`app/page.tsx`:

```tsx
export default function Home() {
  return <main>Learn AI</main>
}
```

- [ ] **Step 4: Write the shared types**

`lib/content/types.ts`:

```ts
export const PLATFORMS = ["claude", "codex"] as const
export type Platform = (typeof PLATFORMS)[number]

export const LESSON_PATHS = ["orientation", "ai-user", "ai-operator"] as const
export type LessonPath = (typeof LESSON_PATHS)[number]

export const REUSABLE_ASSET_TYPES = [
  "template",
  "config",
  "skill",
  "snippet",
  "diagram",
  "checklist",
  "rubric",
  "framework",
] as const
export type ReusableAssetType = (typeof REUSABLE_ASSET_TYPES)[number]

export const PATTERN_CATEGORIES = [
  "reasoning",
  "coordination",
  "knowledge",
  "safety",
  "workflow",
] as const
export type PatternCategory = (typeof PATTERN_CATEGORIES)[number]

export const COMPLEXITIES = ["beginner", "intermediate", "advanced"] as const
export type Complexity = (typeof COMPLEXITIES)[number]

export type ContentStatus = "draft" | "published"

/** One validation failure. Aggregated, never thrown individually. */
export type ContentIssue = {
  file: string
  field?: string
  message: string
}

export type LessonFrontmatter = {
  lesson_id: string
  title: string
  summary: string
  level: 0 | 1 | 2 | 3 | 4
  path: LessonPath
  duration_minutes: number
  prerequisites: string[]
  capabilities_unlocked: string[]
  related_patterns: string[]
  reusable_asset_type: ReusableAssetType
  status: ContentStatus
}

export type PatternFrontmatter = {
  pattern_id: string
  name: string
  summary: string
  category: PatternCategory
  complexity: Complexity
  related_level: 1 | 2 | 3 | 4
  combines_with: string[]
  alternatives: string[]
  status: ContentStatus
}

export type LessonDoc = {
  filePath: string
  frontmatter: LessonFrontmatter
  body: string
}

export type PatternDoc = {
  filePath: string
  frontmatter: PatternFrontmatter
  body: string
}
```

- [ ] **Step 5: Write the scaffold test**

`tests/scaffold.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import {
  LESSON_PATHS,
  PLATFORMS,
  REUSABLE_ASSET_TYPES,
} from "@/lib/content/types"

describe("content constants", () => {
  it("defines exactly the two supported platforms", () => {
    expect(PLATFORMS).toEqual(["claude", "codex"])
  })

  it("defines the MVP lesson paths only", () => {
    expect(LESSON_PATHS).toEqual(["orientation", "ai-user", "ai-operator"])
  })

  it("defines all eight reusable asset types", () => {
    expect(REUSABLE_ASSET_TYPES).toHaveLength(8)
  })
})
```

- [ ] **Step 6: Run the test**

Run: `npm test`
Expected: 3 tests PASS.

- [ ] **Step 7: Verify the app boots**

Run: `npm run build`
Expected: build succeeds, `/` prerendered as static.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js project with content types and design tokens"
```

---

## Task 2: Frontmatter Schemas

**Files:**
- Create: `lib/content/schema.ts`, `tests/content/schema.test.ts`

**Interfaces:**
- Consumes: all types and constants from `lib/content/types.ts`
- Produces:
  - `parseLessonFrontmatter(raw: unknown, file: string): { data: LessonFrontmatter | null; issues: ContentIssue[] }`
  - `parsePatternFrontmatter(raw: unknown, file: string): { data: PatternFrontmatter | null; issues: ContentIssue[] }`

- [ ] **Step 1: Write the failing tests**

`tests/content/schema.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import {
  parseLessonFrontmatter,
  parsePatternFrontmatter,
} from "@/lib/content/schema"

const validLesson = {
  lesson_id: "first-instruction-file",
  title: "Your First Instruction File",
  summary: "Write a project instruction file your agent actually follows.",
  level: 0,
  path: "orientation",
  duration_minutes: 25,
  prerequisites: [],
  capabilities_unlocked: ["authors-instruction-file"],
  related_patterns: [],
  reusable_asset_type: "template",
  status: "published",
}

const validPattern = {
  pattern_id: "human-in-the-loop",
  name: "Human-in-the-Loop Approval",
  summary: "Gate risky agent actions behind an explicit human decision.",
  category: "safety",
  complexity: "beginner",
  related_level: 2,
  combines_with: [],
  alternatives: [],
  status: "published",
}

describe("parseLessonFrontmatter", () => {
  it("accepts valid frontmatter", () => {
    const result = parseLessonFrontmatter(validLesson, "a.mdx")
    expect(result.issues).toEqual([])
    expect(result.data?.lesson_id).toBe("first-instruction-file")
  })

  it("defaults optional array fields to empty arrays", () => {
    const { related_patterns, prerequisites, ...rest } = validLesson
    const result = parseLessonFrontmatter(rest, "a.mdx")
    expect(result.issues).toEqual([])
    expect(result.data?.related_patterns).toEqual([])
    expect(result.data?.prerequisites).toEqual([])
  })

  it("rejects a non-kebab-case lesson_id and names the field", () => {
    const result = parseLessonFrontmatter(
      { ...validLesson, lesson_id: "Not Kebab" },
      "a.mdx",
    )
    expect(result.data).toBeNull()
    expect(result.issues[0].field).toBe("lesson_id")
    expect(result.issues[0].file).toBe("a.mdx")
  })

  it("rejects a path outside the MVP paths", () => {
    const result = parseLessonFrontmatter(
      { ...validLesson, path: "workflow-builder" },
      "a.mdx",
    )
    expect(result.issues.some((i) => i.field === "path")).toBe(true)
  })

  it("requires at least one unlocked capability", () => {
    const result = parseLessonFrontmatter(
      { ...validLesson, capabilities_unlocked: [] },
      "a.mdx",
    )
    expect(result.issues.some((i) => i.field === "capabilities_unlocked")).toBe(
      true,
    )
  })

  it("rejects a duration outside 1-90 minutes", () => {
    const result = parseLessonFrontmatter(
      { ...validLesson, duration_minutes: 200 },
      "a.mdx",
    )
    expect(result.issues.some((i) => i.field === "duration_minutes")).toBe(true)
  })

  it("reports every invalid field at once, not just the first", () => {
    const result = parseLessonFrontmatter(
      { ...validLesson, lesson_id: "Bad Id", duration_minutes: 999 },
      "a.mdx",
    )
    expect(result.issues.length).toBeGreaterThanOrEqual(2)
  })
})

describe("parsePatternFrontmatter", () => {
  it("accepts valid frontmatter", () => {
    const result = parsePatternFrontmatter(validPattern, "p.mdx")
    expect(result.issues).toEqual([])
    expect(result.data?.category).toBe("safety")
  })

  it("rejects an unknown category", () => {
    const result = parsePatternFrontmatter(
      { ...validPattern, category: "vibes" },
      "p.mdx",
    )
    expect(result.issues.some((i) => i.field === "category")).toBe(true)
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- schema`
Expected: FAIL — `Cannot find module '@/lib/content/schema'`.

- [ ] **Step 3: Write the implementation**

`lib/content/schema.ts`:

```ts
import { z } from "zod"
import {
  COMPLEXITIES,
  LESSON_PATHS,
  PATTERN_CATEGORIES,
  REUSABLE_ASSET_TYPES,
  type Complexity,
  type ContentIssue,
  type LessonFrontmatter,
  type LessonPath,
  type PatternCategory,
  type PatternFrontmatter,
  type ReusableAssetType,
} from "./types"

/**
 * The constants in types.ts are `as const`, so they are readonly tuples.
 * Zod 3's z.enum signature wants a mutable [string, ...string[]]. Spreading
 * into a fresh tuple satisfies both Zod 3 and Zod 4 without widening the type.
 */
const enumOf = <T extends string>(values: readonly T[]) =>
  z.enum([...values] as [T, ...T[]])

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const kebabId = z.string().regex(KEBAB, "must be kebab-case (lowercase, hyphens)")
const idList = z.array(kebabId).default([])
const status = z.enum(["draft", "published"]).default("draft")
const summary = z.string().min(1).max(200)

const lessonSchema = z.object({
  lesson_id: kebabId,
  title: z.string().min(1),
  summary,
  level: z.union([
    z.literal(0),
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
  ]),
  path: enumOf<LessonPath>(LESSON_PATHS),
  duration_minutes: z.number().int().min(1).max(90),
  prerequisites: idList,
  capabilities_unlocked: z
    .array(kebabId)
    .min(1, "a lesson must unlock at least one capability"),
  related_patterns: idList,
  reusable_asset_type: enumOf<ReusableAssetType>(REUSABLE_ASSET_TYPES),
  status,
})

const patternSchema = z.object({
  pattern_id: kebabId,
  name: z.string().min(1),
  summary,
  category: enumOf<PatternCategory>(PATTERN_CATEGORIES),
  complexity: enumOf<Complexity>(COMPLEXITIES),
  related_level: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
  ]),
  combines_with: idList,
  alternatives: idList,
  status,
})

/** Flattens a Zod error into one ContentIssue per invalid field. */
function toIssues(error: z.ZodError, file: string): ContentIssue[] {
  return error.issues.map((issue) => ({
    file,
    field: issue.path.length > 0 ? issue.path.join(".") : undefined,
    message: issue.message,
  }))
}

export function parseLessonFrontmatter(
  raw: unknown,
  file: string,
): { data: LessonFrontmatter | null; issues: ContentIssue[] } {
  const result = lessonSchema.safeParse(raw)
  if (!result.success) return { data: null, issues: toIssues(result.error, file) }
  return { data: result.data as LessonFrontmatter, issues: [] }
}

export function parsePatternFrontmatter(
  raw: unknown,
  file: string,
): { data: PatternFrontmatter | null; issues: ContentIssue[] } {
  const result = patternSchema.safeParse(raw)
  if (!result.success) return { data: null, issues: toIssues(result.error, file) }
  return { data: result.data as PatternFrontmatter, issues: [] }
}
```

- [ ] **Step 4: Run the tests**

Run: `npm test -- schema`
Expected: all 9 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/content/schema.ts tests/content/schema.test.ts
git commit -m "feat: add Zod frontmatter schemas for lessons and patterns"
```

---

## Task 3: MDX Body Analysis

Parses an MDX body into the facts the rules need: which `##` headings exist, which platform tracks are present, how many security notes there are, and which reusable asset types are declared.

**Files:**
- Create: `lib/content/body.ts`, `tests/content/body.test.ts`

**Interfaces:**
- Consumes: `Platform`, `PLATFORMS` from `types.ts`
- Produces:
  - `type BodyFacts = { headings: string[]; platformTracks: Platform[]; securityNoteCount: number; reusableAssetTypes: string[] }`
  - `analyzeBody(source: string): BodyFacts`
  - `LESSON_REQUIRED_SECTIONS: readonly string[]` (11 entries)
  - `PATTERN_REQUIRED_SECTIONS: readonly string[]` (16 entries)

- [ ] **Step 1: Write the failing tests**

`tests/content/body.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import {
  analyzeBody,
  LESSON_REQUIRED_SECTIONS,
  PATTERN_REQUIRED_SECTIONS,
} from "@/lib/content/body"

describe("analyzeBody", () => {
  it("collects level-2 headings in document order", () => {
    const facts = analyzeBody("## Outcome\ntext\n\n## Why It Matters\nmore")
    expect(facts.headings).toEqual(["Outcome", "Why It Matters"])
  })

  it("ignores headings that are not level 2", () => {
    const facts = analyzeBody("# Title\n### Deep\n## Outcome")
    expect(facts.headings).toEqual(["Outcome"])
  })

  it("detects both platform tracks", () => {
    const facts = analyzeBody(
      '<PlatformTabs>\n  <Track platform="claude">a</Track>\n  <Track platform="codex">b</Track>\n</PlatformTabs>',
    )
    expect(facts.platformTracks.sort()).toEqual(["claude", "codex"])
  })

  it("detects only the track that is present", () => {
    const facts = analyzeBody(
      '<PlatformTabs>\n  <Track platform="claude">a</Track>\n</PlatformTabs>',
    )
    expect(facts.platformTracks).toEqual(["claude"])
  })

  it("counts security notes", () => {
    const facts = analyzeBody(
      "<SecurityNote>one</SecurityNote>\n\n<SecurityNote>two</SecurityNote>",
    )
    expect(facts.securityNoteCount).toBe(2)
  })

  it("collects declared reusable asset types", () => {
    const facts = analyzeBody('<ReusableAsset type="template">x</ReusableAsset>')
    expect(facts.reusableAssetTypes).toEqual(["template"])
  })

  it("returns empty facts for an empty body", () => {
    const facts = analyzeBody("")
    expect(facts).toEqual({
      headings: [],
      platformTracks: [],
      securityNoteCount: 0,
      reusableAssetTypes: [],
    })
  })
})

describe("required section lists", () => {
  it("requires eleven lesson sections", () => {
    expect(LESSON_REQUIRED_SECTIONS).toHaveLength(11)
    expect(LESSON_REQUIRED_SECTIONS).toContain("Implementation")
    expect(LESSON_REQUIRED_SECTIONS).toContain("Your Reusable Asset")
  })

  it("requires sixteen pattern sections including the two most often omitted", () => {
    expect(PATTERN_REQUIRED_SECTIONS).toHaveLength(16)
    expect(PATTERN_REQUIRED_SECTIONS).toContain("When Not To Use")
    expect(PATTERN_REQUIRED_SECTIONS).toContain("Failure Modes")
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- body`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

`lib/content/body.ts`:

```ts
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { visit } from "unist-util-visit"
import { PLATFORMS, type Platform } from "./types"

/**
 * Spec parts 5 and 6 (Claude / Codex implementations) merge into one
 * "Implementation" section holding <PlatformTabs>. Both tracks stay
 * individually required — see validateLessonBody in loader.ts.
 */
export const LESSON_REQUIRED_SECTIONS = [
  "Outcome",
  "Why It Matters",
  "Mental Model",
  "How It Works",
  "Implementation",
  "Practical Example",
  "Common Failure Mode",
  "Practice",
  "Verification",
  "Key Takeaway",
  "Your Reusable Asset",
] as const

/**
 * Eighteen spec sections minus "Pattern Name" (which is frontmatter) and
 * minus one for merging the two platform-notes sections.
 */
export const PATTERN_REQUIRED_SECTIONS = [
  "Problem",
  "Context",
  "Solution Architecture",
  "When To Use",
  "When Not To Use",
  "Implementation Components",
  "Execution Flow",
  "Failure Modes",
  "Security Considerations",
  "Evaluation Method",
  "Minimal Implementation",
  "Implementation Notes",
  "Variations",
  "Related Patterns",
  "Real-World Examples",
  "References",
] as const

export type BodyFacts = {
  headings: string[]
  platformTracks: Platform[]
  securityNoteCount: number
  reusableAssetTypes: string[]
}

type JsxNode = {
  name: string | null
  attributes: Array<{
    type: string
    name?: string
    value?: unknown
  }>
}

/** Reads a string-valued JSX attribute, ignoring expression attributes. */
function stringAttribute(node: JsxNode, name: string): string | null {
  for (const attribute of node.attributes) {
    if (attribute.type !== "mdxJsxAttribute") continue
    if (attribute.name !== name) continue
    if (typeof attribute.value === "string") return attribute.value
  }
  return null
}

function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value)
}

export function analyzeBody(source: string): BodyFacts {
  const tree = unified().use(remarkParse).use(remarkMdx).parse(source)

  const headings: string[] = []
  const platformTracks: Platform[] = []
  const reusableAssetTypes: string[] = []
  let securityNoteCount = 0

  visit(tree, (node) => {
    if (node.type === "heading" && "depth" in node && node.depth === 2) {
      let text = ""
      visit(node, "text", (child) => {
        text += (child as { value: string }).value
      })
      headings.push(text.trim())
      return
    }

    if (node.type !== "mdxJsxFlowElement" && node.type !== "mdxJsxTextElement") {
      return
    }

    const jsx = node as unknown as JsxNode
    switch (jsx.name) {
      case "Track": {
        const platform = stringAttribute(jsx, "platform")
        if (platform && isPlatform(platform) && !platformTracks.includes(platform)) {
          platformTracks.push(platform)
        }
        break
      }
      case "SecurityNote":
        securityNoteCount += 1
        break
      case "ReusableAsset": {
        const type = stringAttribute(jsx, "type")
        if (type) reusableAssetTypes.push(type)
        break
      }
    }
  })

  return { headings, platformTracks, securityNoteCount, reusableAssetTypes }
}
```

- [ ] **Step 4: Run the tests**

Run: `npm test -- body`
Expected: all 9 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/content/body.ts tests/content/body.test.ts
git commit -m "feat: add MDX body analysis for required sections and components"
```

---

## Task 4: Document Validation and Loader

**Files:**
- Create: `lib/content/loader.ts`, `tests/content/loader.test.ts`, and fixtures under `tests/fixtures/content/`

**Interfaces:**
- Consumes: `parseLessonFrontmatter`, `parsePatternFrontmatter` (Task 2); `analyzeBody`, `LESSON_REQUIRED_SECTIONS`, `PATTERN_REQUIRED_SECTIONS` (Task 3)
- Produces:
  - `validateLessonBody(facts: BodyFacts, frontmatter: LessonFrontmatter, file: string): ContentIssue[]`
  - `validatePatternBody(facts: BodyFacts, frontmatter: PatternFrontmatter, file: string): ContentIssue[]`
  - `loadContent(contentRoot: string): { lessons: LessonDoc[]; patterns: PatternDoc[]; issues: ContentIssue[] }`

- [ ] **Step 1: Create the fixture content tree**

`tests/fixtures/content/lessons/orientation/valid-lesson.mdx`:

```mdx
---
lesson_id: valid-lesson
title: A Valid Lesson
summary: Demonstrates a lesson that satisfies every structural rule.
level: 0
path: orientation
duration_minutes: 20
prerequisites: []
capabilities_unlocked: [does-the-thing]
related_patterns: []
reusable_asset_type: template
status: published
---

## Outcome
By the end you can do the thing.

## Why It Matters
Because otherwise you repeat yourself.

## Mental Model
It is like a recipe card.

## How It Works
It works by reading a file.

## Implementation

<PlatformTabs>
  <Track platform="claude">Run `/init`.</Track>
  <Track platform="codex">Run `codex init`.</Track>
</PlatformTabs>

<SecurityNote>This operation is read-only and safe to execute.</SecurityNote>

## Practical Example
Here is the whole thing working.

## Common Failure Mode
People forget the file is read on every session.

## Practice
Write one yourself.

## Verification
Confirm the agent references your file.

## Key Takeaway
One file, applied everywhere.

## Your Reusable Asset

<ReusableAsset type="template">A starter instruction file.</ReusableAsset>
```

`tests/fixtures/content/lessons/orientation/missing-codex.mdx` — copy the file above, change `lesson_id` to `missing-codex`, and delete the `<Track platform="codex">` line.

`tests/fixtures/content/lessons/orientation/missing-sections.mdx` — copy the valid file, change `lesson_id` to `missing-sections`, and delete the `## Verification` and `## Key Takeaway` sections along with their paragraphs.

`tests/fixtures/content/lessons/orientation/draft-lesson.mdx`:

```mdx
---
lesson_id: draft-lesson
title: A Draft
summary: An unfinished lesson that should not be held to body rules.
level: 0
path: orientation
duration_minutes: 10
capabilities_unlocked: [pending]
reusable_asset_type: template
status: draft
---

## Outcome
Not finished yet.
```

`tests/fixtures/content/patterns/valid-pattern.mdx`:

```mdx
---
pattern_id: valid-pattern
name: A Valid Pattern
summary: Demonstrates a pattern card that satisfies every structural rule.
category: safety
complexity: beginner
related_level: 1
combines_with: []
alternatives: []
status: published
---

## Problem
You need a gate.

## Context
Arises when actions are irreversible.

## Solution Architecture
A checkpoint before execution.

## When To Use
When an action cannot be undone.

## When Not To Use
When the action is read-only.

## Implementation Components
Inputs, outputs, and a decision record.

## Execution Flow
Agent proposes, human approves, agent acts.

## Failure Modes
Approval fatigue causes rubber-stamping.

## Security Considerations
The gate is the audit boundary.

## Evaluation Method
Measure the rejection rate.

## Minimal Implementation
A confirm prompt with a recorded answer.

## Implementation Notes

<PlatformTabs>
  <Track platform="claude">Use a permission hook.</Track>
  <Track platform="codex">Use an approval policy.</Track>
</PlatformTabs>

## Variations
Batch approval versus per-action approval.

## Related Patterns
Guardrails, Audit Logging.

## Real-World Examples
Deployment gates and payment confirmations.

## References
See the security lessons in Path 2.
```

- [ ] **Step 2: Write the failing tests**

`tests/content/loader.test.ts`:

```ts
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { loadContent } from "@/lib/content/loader"

const FIXTURES = fileURLToPath(
  new URL("../fixtures/content", import.meta.url),
)

describe("loadContent", () => {
  const result = loadContent(FIXTURES)

  it("loads every lesson and pattern it finds", () => {
    expect(result.lessons.map((l) => l.frontmatter.lesson_id).sort()).toEqual([
      "draft-lesson",
      "missing-codex",
      "missing-sections",
      "valid-lesson",
    ])
    expect(result.patterns).toHaveLength(1)
  })

  it("reports a missing Codex track as an issue naming the file", () => {
    const issue = result.issues.find((i) => i.file.includes("missing-codex"))
    expect(issue).toBeDefined()
    expect(issue?.message).toMatch(/codex/i)
  })

  it("reports every missing required section", () => {
    const issues = result.issues.filter((i) =>
      i.file.includes("missing-sections"),
    )
    const text = issues.map((i) => i.message).join(" ")
    expect(text).toMatch(/Verification/)
    expect(text).toMatch(/Key Takeaway/)
  })

  it("exempts drafts from body rules", () => {
    const issues = result.issues.filter((i) => i.file.includes("draft-lesson"))
    expect(issues).toEqual([])
  })

  it("raises no issues for fully valid documents", () => {
    const issues = result.issues.filter(
      (i) => i.file.includes("valid-lesson") || i.file.includes("valid-pattern"),
    )
    expect(issues).toEqual([])
  })

  it("aggregates issues across files rather than stopping at the first", () => {
    const files = new Set(result.issues.map((i) => i.file))
    expect(files.size).toBeGreaterThanOrEqual(2)
  })
})
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test -- loader`
Expected: FAIL — module not found.

- [ ] **Step 4: Write the implementation**

`lib/content/loader.ts`:

```ts
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import matter from "gray-matter"
import {
  analyzeBody,
  LESSON_REQUIRED_SECTIONS,
  PATTERN_REQUIRED_SECTIONS,
  type BodyFacts,
} from "./body"
import { parseLessonFrontmatter, parsePatternFrontmatter } from "./schema"
import {
  PLATFORMS,
  type ContentIssue,
  type LessonDoc,
  type LessonFrontmatter,
  type PatternDoc,
  type PatternFrontmatter,
} from "./types"

function missingSections(
  facts: BodyFacts,
  required: readonly string[],
  file: string,
): ContentIssue[] {
  const present = new Set(facts.headings.map((h) => h.toLowerCase()))
  return required
    .filter((section) => !present.has(section.toLowerCase()))
    .map((section) => ({
      file,
      field: "body",
      message: `missing required section "## ${section}"`,
    }))
}

function missingTracks(facts: BodyFacts, file: string): ContentIssue[] {
  return PLATFORMS.filter(
    (platform) => !facts.platformTracks.includes(platform),
  ).map((platform) => ({
    file,
    field: "body",
    message: `missing <Track platform="${platform}"> — both platform tracks are required`,
  }))
}

export function validateLessonBody(
  facts: BodyFacts,
  frontmatter: LessonFrontmatter,
  file: string,
): ContentIssue[] {
  if (frontmatter.status === "draft") return []

  const issues: ContentIssue[] = [
    ...missingSections(facts, LESSON_REQUIRED_SECTIONS, file),
    ...missingTracks(facts, file),
  ]

  if (facts.securityNoteCount === 0) {
    issues.push({
      file,
      field: "body",
      message: "missing <SecurityNote> — every lesson must state what could go wrong",
    })
  }

  if (facts.reusableAssetTypes.length !== 1) {
    issues.push({
      file,
      field: "body",
      message: `expected exactly one <ReusableAsset>, found ${facts.reusableAssetTypes.length}`,
    })
  } else if (facts.reusableAssetTypes[0] !== frontmatter.reusable_asset_type) {
    issues.push({
      file,
      field: "body",
      message: `<ReusableAsset type="${facts.reusableAssetTypes[0]}"> does not match frontmatter reusable_asset_type "${frontmatter.reusable_asset_type}"`,
    })
  }

  return issues
}

export function validatePatternBody(
  facts: BodyFacts,
  frontmatter: PatternFrontmatter,
  file: string,
): ContentIssue[] {
  if (frontmatter.status === "draft") return []
  return [
    ...missingSections(facts, PATTERN_REQUIRED_SECTIONS, file),
    ...missingTracks(facts, file),
  ]
}

function mdxFilesIn(dir: string): string[] {
  let entries: string[]
  try {
    entries = readdirSync(dir)
  } catch {
    return []
  }

  const files: string[] = []
  for (const entry of entries) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      files.push(...mdxFilesIn(full))
    } else if (entry.endsWith(".mdx")) {
      files.push(full)
    }
  }
  return files.sort()
}

export function loadContent(contentRoot: string): {
  lessons: LessonDoc[]
  patterns: PatternDoc[]
  issues: ContentIssue[]
} {
  const lessons: LessonDoc[] = []
  const patterns: PatternDoc[] = []
  const issues: ContentIssue[] = []

  for (const filePath of mdxFilesIn(join(contentRoot, "lessons"))) {
    const rel = relative(contentRoot, filePath)
    const parsed = matter(readFileSync(filePath, "utf8"))
    const { data, issues: frontmatterIssues } = parseLessonFrontmatter(
      parsed.data,
      rel,
    )
    issues.push(...frontmatterIssues)
    if (!data) continue

    issues.push(...validateLessonBody(analyzeBody(parsed.content), data, rel))
    lessons.push({ filePath: rel, frontmatter: data, body: parsed.content })
  }

  for (const filePath of mdxFilesIn(join(contentRoot, "patterns"))) {
    const rel = relative(contentRoot, filePath)
    const parsed = matter(readFileSync(filePath, "utf8"))
    const { data, issues: frontmatterIssues } = parsePatternFrontmatter(
      parsed.data,
      rel,
    )
    issues.push(...frontmatterIssues)
    if (!data) continue

    issues.push(...validatePatternBody(analyzeBody(parsed.content), data, rel))
    patterns.push({ filePath: rel, frontmatter: data, body: parsed.content })
  }

  return { lessons, patterns, issues }
}
```

- [ ] **Step 5: Run the tests**

Run: `npm test -- loader`
Expected: all 6 tests PASS.

- [ ] **Step 6: Commit**

```bash
git add lib/content/loader.ts tests/content/loader.test.ts tests/fixtures
git commit -m "feat: add content loader with aggregated structural validation"
```

---

## Task 5: Prerequisite Graph

**Files:**
- Create: `lib/content/graph.ts`, `tests/content/graph.test.ts`

**Interfaces:**
- Consumes: `LessonDoc`, `PatternDoc`, `ContentIssue`, `LessonPath`, `LESSON_PATHS` from `types.ts`
- Produces:
  - `type PrevNext = { prev: string | null; next: string | null }`
  - `type Graph = { issues: ContentIssue[]; pathOrder: Record<LessonPath, string[]>; prevNext: Record<string, PrevNext> }`
  - `buildGraph(lessons: LessonDoc[], patterns: PatternDoc[]): Graph`

Ordering rule: topological sort over prerequisite edges, ties broken by `level` ascending then `lesson_id` alphabetically. Deterministic, so prev/next never shifts between builds for unchanged content.

- [ ] **Step 1: Write the failing tests**

`tests/content/graph.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import { buildGraph } from "@/lib/content/graph"
import type { LessonDoc, PatternDoc } from "@/lib/content/types"

function lesson(
  id: string,
  overrides: Partial<LessonDoc["frontmatter"]> = {},
): LessonDoc {
  return {
    filePath: `lessons/orientation/${id}.mdx`,
    body: "",
    frontmatter: {
      lesson_id: id,
      title: id,
      summary: "s",
      level: 0,
      path: "orientation",
      duration_minutes: 10,
      prerequisites: [],
      capabilities_unlocked: ["c"],
      related_patterns: [],
      reusable_asset_type: "template",
      status: "published",
      ...overrides,
    },
  }
}

function pattern(id: string, overrides = {}): PatternDoc {
  return {
    filePath: `patterns/${id}.mdx`,
    body: "",
    frontmatter: {
      pattern_id: id,
      name: id,
      summary: "s",
      category: "safety",
      complexity: "beginner",
      related_level: 1,
      combines_with: [],
      alternatives: [],
      status: "published",
      ...overrides,
    },
  }
}

describe("buildGraph", () => {
  it("orders a linear chain by prerequisite", () => {
    const graph = buildGraph(
      [lesson("c", { prerequisites: ["b"] }), lesson("b", { prerequisites: ["a"] }), lesson("a")],
      [],
    )
    expect(graph.issues).toEqual([])
    expect(graph.pathOrder.orientation).toEqual(["a", "b", "c"])
  })

  it("derives prev and next from the order", () => {
    const graph = buildGraph(
      [lesson("a"), lesson("b", { prerequisites: ["a"] })],
      [],
    )
    expect(graph.prevNext.a).toEqual({ prev: null, next: "b" })
    expect(graph.prevNext.b).toEqual({ prev: "a", next: null })
  })

  it("breaks ties deterministically by level then id", () => {
    const graph = buildGraph(
      [lesson("zebra", { level: 0 }), lesson("apple", { level: 1 })],
      [],
    )
    expect(graph.pathOrder.orientation).toEqual(["zebra", "apple"])
  })

  it("reports a dangling prerequisite", () => {
    const graph = buildGraph([lesson("a", { prerequisites: ["ghost"] })], [])
    expect(graph.issues[0].message).toMatch(/ghost/)
    expect(graph.issues[0].field).toBe("prerequisites")
  })

  it("reports a cycle", () => {
    const graph = buildGraph(
      [
        lesson("a", { prerequisites: ["b"] }),
        lesson("b", { prerequisites: ["a"] }),
      ],
      [],
    )
    expect(graph.issues.some((i) => /cycle/i.test(i.message))).toBe(true)
  })

  it("allows a prerequisite that crosses into another path", () => {
    const graph = buildGraph(
      [
        lesson("a"),
        lesson("b", { path: "ai-user", level: 1, prerequisites: ["a"] }),
      ],
      [],
    )
    expect(graph.issues).toEqual([])
    expect(graph.pathOrder["ai-user"]).toEqual(["b"])
  })

  it("reports an unresolvable related_patterns reference", () => {
    const graph = buildGraph(
      [lesson("a", { related_patterns: ["nope"] })],
      [pattern("real")],
    )
    expect(graph.issues.some((i) => i.field === "related_patterns")).toBe(true)
  })

  it("reports unresolvable combines_with and alternatives", () => {
    const graph = buildGraph(
      [],
      [pattern("a", { combines_with: ["ghost"], alternatives: ["phantom"] })],
    )
    const fields = graph.issues.map((i) => i.field)
    expect(fields).toContain("combines_with")
    expect(fields).toContain("alternatives")
  })

  it("excludes drafts from ordering", () => {
    const graph = buildGraph(
      [lesson("a"), lesson("d", { status: "draft" })],
      [],
    )
    expect(graph.pathOrder.orientation).toEqual(["a"])
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- graph`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

`lib/content/graph.ts`:

```ts
import {
  LESSON_PATHS,
  type ContentIssue,
  type LessonDoc,
  type LessonPath,
  type PatternDoc,
} from "./types"

export type PrevNext = { prev: string | null; next: string | null }

export type Graph = {
  issues: ContentIssue[]
  pathOrder: Record<LessonPath, string[]>
  prevNext: Record<string, PrevNext>
}

function emptyPathOrder(): Record<LessonPath, string[]> {
  return Object.fromEntries(
    LESSON_PATHS.map((path) => [path, [] as string[]]),
  ) as Record<LessonPath, string[]>
}

/**
 * Kahn's algorithm with a deterministic tie-break: among lessons whose
 * prerequisites are all satisfied, take the lowest level, then the
 * alphabetically first id. Guarantees stable prev/next across builds.
 */
function topologicalOrder(lessons: LessonDoc[]): {
  order: string[]
  cyclic: string[]
} {
  const byId = new Map(lessons.map((l) => [l.frontmatter.lesson_id, l]))
  const remaining = new Set(byId.keys())
  const order: string[] = []

  while (remaining.size > 0) {
    const ready = [...remaining].filter((id) => {
      const doc = byId.get(id)
      if (!doc) return false
      return doc.frontmatter.prerequisites.every((p) => !remaining.has(p))
    })

    if (ready.length === 0) return { order, cyclic: [...remaining].sort() }

    ready.sort((a, b) => {
      const levelDelta =
        (byId.get(a)?.frontmatter.level ?? 0) -
        (byId.get(b)?.frontmatter.level ?? 0)
      return levelDelta !== 0 ? levelDelta : a.localeCompare(b)
    })

    const next = ready[0]
    order.push(next)
    remaining.delete(next)
  }

  return { order, cyclic: [] }
}

export function buildGraph(
  lessons: LessonDoc[],
  patterns: PatternDoc[],
): Graph {
  const issues: ContentIssue[] = []

  const published = lessons.filter((l) => l.frontmatter.status === "published")
  const publishedPatterns = patterns.filter(
    (p) => p.frontmatter.status === "published",
  )

  const lessonIds = new Set(published.map((l) => l.frontmatter.lesson_id))
  const patternIds = new Set(publishedPatterns.map((p) => p.frontmatter.pattern_id))

  for (const doc of published) {
    for (const prerequisite of doc.frontmatter.prerequisites) {
      if (!lessonIds.has(prerequisite)) {
        issues.push({
          file: doc.filePath,
          field: "prerequisites",
          message: `prerequisite "${prerequisite}" does not resolve to a published lesson`,
        })
      }
    }
    for (const patternId of doc.frontmatter.related_patterns) {
      if (!patternIds.has(patternId)) {
        issues.push({
          file: doc.filePath,
          field: "related_patterns",
          message: `pattern "${patternId}" does not resolve to a published pattern`,
        })
      }
    }
  }

  for (const doc of publishedPatterns) {
    for (const [field, ids] of [
      ["combines_with", doc.frontmatter.combines_with],
      ["alternatives", doc.frontmatter.alternatives],
    ] as const) {
      for (const id of ids) {
        if (!patternIds.has(id)) {
          issues.push({
            file: doc.filePath,
            field,
            message: `pattern "${id}" does not resolve to a published pattern`,
          })
        }
      }
    }
  }

  const pathOrder = emptyPathOrder()
  const prevNext: Record<string, PrevNext> = {}

  for (const path of LESSON_PATHS) {
    const inPath = published.filter((l) => l.frontmatter.path === path)
    const { order, cyclic } = topologicalOrder(inPath)

    if (cyclic.length > 0) {
      issues.push({
        file: `content/lessons/${path}`,
        field: "prerequisites",
        message: `prerequisite cycle among: ${cyclic.join(", ")}`,
      })
    }

    pathOrder[path] = order
    order.forEach((id, index) => {
      prevNext[id] = {
        prev: index > 0 ? order[index - 1] : null,
        next: index < order.length - 1 ? order[index + 1] : null,
      }
    })
  }

  return { issues, pathOrder, prevNext }
}
```

- [ ] **Step 4: Run the tests**

Run: `npm test -- graph`
Expected: all 9 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/content/graph.ts tests/content/graph.test.ts
git commit -m "feat: add prerequisite graph with cycle and cross-link validation"
```

---

## Task 6: Registry

**Files:**
- Create: `lib/content/registry.ts`, `tests/content/registry.test.ts`

**Interfaces:**
- Consumes: `loadContent` (Task 4), `buildGraph` (Task 5)
- Produces:
  - `class ContentValidationError extends Error { issues: ContentIssue[] }`
  - `type SearchDoc = { id: string; kind: "lesson" | "pattern"; title: string; summary: string; href: string }`
  - `type Registry = { lessons: Record<string, LessonDoc>; patterns: Record<string, PatternDoc>; pathOrder: Record<LessonPath, string[]>; prevNext: Record<string, PrevNext>; searchIndex: SearchDoc[] }`
  - `buildRegistry(contentRoot: string): Registry` — throws `ContentValidationError` if any issue exists
  - `getRegistry(): Registry` — module-level cached, reads `content/` from the project root

- [ ] **Step 1: Write the failing tests**

`tests/content/registry.test.ts`:

```ts
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { buildRegistry, ContentValidationError } from "@/lib/content/registry"

const VALID = fileURLToPath(
  new URL("../fixtures/registry-valid", import.meta.url),
)
const INVALID = fileURLToPath(
  new URL("../fixtures/content", import.meta.url),
)

describe("buildRegistry", () => {
  it("throws ContentValidationError when any document is invalid", () => {
    expect(() => buildRegistry(INVALID)).toThrow(ContentValidationError)
  })

  it("lists every issue on the thrown error", () => {
    try {
      buildRegistry(INVALID)
      expect.unreachable("should have thrown")
    } catch (error) {
      expect(error).toBeInstanceOf(ContentValidationError)
      expect((error as ContentValidationError).issues.length).toBeGreaterThan(0)
    }
  })

  it("indexes lessons and patterns by id when content is valid", () => {
    const registry = buildRegistry(VALID)
    expect(registry.lessons["valid-lesson"]).toBeDefined()
    expect(registry.patterns["valid-pattern"]).toBeDefined()
  })

  it("builds a search index covering lessons and patterns", () => {
    const registry = buildRegistry(VALID)
    const kinds = registry.searchIndex.map((d) => d.kind)
    expect(kinds).toContain("lesson")
    expect(kinds).toContain("pattern")
  })

  it("gives every search entry a resolvable href", () => {
    const registry = buildRegistry(VALID)
    for (const doc of registry.searchIndex) {
      expect(doc.href.startsWith("/learn/") || doc.href.startsWith("/patterns/")).toBe(
        true,
      )
    }
  })
})
```

- [ ] **Step 2: Create the valid fixture tree**

Create `tests/fixtures/registry-valid/lessons/orientation/valid-lesson.mdx` and `tests/fixtures/registry-valid/patterns/valid-pattern.mdx` by copying the two valid fixtures written in Task 4. This tree contains only valid documents, so `buildRegistry` succeeds against it.

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test -- registry`
Expected: FAIL — module not found.

- [ ] **Step 4: Write the implementation**

`lib/content/registry.ts`:

```ts
import { join } from "node:path"
import { buildGraph, type PrevNext } from "./graph"
import { loadContent } from "./loader"
import type {
  ContentIssue,
  LessonDoc,
  LessonPath,
  PatternDoc,
} from "./types"

export class ContentValidationError extends Error {
  readonly issues: ContentIssue[]

  constructor(issues: ContentIssue[]) {
    const detail = issues
      .map((i) => `  ${i.file}${i.field ? ` [${i.field}]` : ""}: ${i.message}`)
      .join("\n")
    super(`Content validation failed with ${issues.length} issue(s):\n${detail}`)
    this.name = "ContentValidationError"
    this.issues = issues
  }
}

export type SearchDoc = {
  id: string
  kind: "lesson" | "pattern"
  title: string
  summary: string
  href: string
}

export type Registry = {
  lessons: Record<string, LessonDoc>
  patterns: Record<string, PatternDoc>
  pathOrder: Record<LessonPath, string[]>
  prevNext: Record<string, PrevNext>
  searchIndex: SearchDoc[]
}

export function lessonHref(lesson: LessonDoc): string {
  return `/learn/${lesson.frontmatter.path}/${lesson.frontmatter.lesson_id}`
}

export function patternHref(pattern: PatternDoc): string {
  return `/patterns/${pattern.frontmatter.pattern_id}`
}

export function buildRegistry(contentRoot: string): Registry {
  const { lessons, patterns, issues: loadIssues } = loadContent(contentRoot)
  const graph = buildGraph(lessons, patterns)
  const issues = [...loadIssues, ...graph.issues]

  if (issues.length > 0) throw new ContentValidationError(issues)

  const published = lessons.filter((l) => l.frontmatter.status === "published")
  const publishedPatterns = patterns.filter(
    (p) => p.frontmatter.status === "published",
  )

  return {
    lessons: Object.fromEntries(
      published.map((l) => [l.frontmatter.lesson_id, l]),
    ),
    patterns: Object.fromEntries(
      publishedPatterns.map((p) => [p.frontmatter.pattern_id, p]),
    ),
    pathOrder: graph.pathOrder,
    prevNext: graph.prevNext,
    searchIndex: [
      ...published.map((l) => ({
        id: l.frontmatter.lesson_id,
        kind: "lesson" as const,
        title: l.frontmatter.title,
        summary: l.frontmatter.summary,
        href: lessonHref(l),
      })),
      ...publishedPatterns.map((p) => ({
        id: p.frontmatter.pattern_id,
        kind: "pattern" as const,
        title: p.frontmatter.name,
        summary: p.frontmatter.summary,
        href: patternHref(p),
      })),
    ],
  }
}

let cached: Registry | null = null

/** Project-root registry, built once per process. */
export function getRegistry(): Registry {
  if (!cached) cached = buildRegistry(join(process.cwd(), "content"))
  return cached
}
```

- [ ] **Step 5: Run the tests**

Run: `npm test -- registry`
Expected: all 5 tests PASS.

- [ ] **Step 6: Commit**

```bash
git add lib/content/registry.ts tests/content/registry.test.ts tests/fixtures/registry-valid
git commit -m "feat: add content registry with search index and validation gate"
```

---

## Task 7: Validation CLI

**Files:**
- Create: `scripts/validate-content.ts`, `content/lessons/.gitkeep`, `content/patterns/.gitkeep`

**Interfaces:**
- Consumes: `buildRegistry`, `ContentValidationError` (Task 6)
- Produces: `npm run validate:content`, exit code 1 on any issue

- [ ] **Step 1: Write the script**

`scripts/validate-content.ts`:

```ts
import { join } from "node:path"
import { buildRegistry, ContentValidationError } from "../lib/content/registry"

function main(): void {
  try {
    const registry = buildRegistry(join(process.cwd(), "content"))
    const lessons = Object.keys(registry.lessons).length
    const patterns = Object.keys(registry.patterns).length
    console.log(`Content OK — ${lessons} lesson(s), ${patterns} pattern(s).`)
  } catch (error) {
    if (error instanceof ContentValidationError) {
      console.error(error.message)
      process.exit(1)
    }
    throw error
  }
}

main()
```

- [ ] **Step 2: Create the content directories**

```bash
mkdir -p content/lessons/orientation content/patterns
touch content/lessons/.gitkeep content/patterns/.gitkeep
```

- [ ] **Step 3: Verify it passes on empty content**

Run: `npm run validate:content`
Expected: `Content OK — 0 lesson(s), 0 pattern(s).`

- [ ] **Step 4: Verify it fails on bad content**

```bash
printf -- '---\nlesson_id: Bad Id\n---\n\n## Outcome\nx\n' > content/lessons/orientation/tmp-bad.mdx
npm run validate:content; echo "exit=$?"
rm content/lessons/orientation/tmp-bad.mdx
```

Expected: issues printed naming `lesson_id` and the missing required fields, then `exit=1`.

- [ ] **Step 5: Commit**

```bash
git add scripts/validate-content.ts content package.json
git commit -m "feat: add content validation CLI"
```

---

## Task 8: Fixture Lesson Rendering End to End

**Files:**
- Create: `components/mdx/PlatformTabs.tsx`, `components/mdx/SecurityNote.tsx`, `components/mdx/ReusableAsset.tsx`, `components/mdx/index.ts`, `app/learn/[path]/[lesson]/page.tsx`, `content/lessons/orientation/first-instruction-file.mdx`, `tests/components/platform-tabs.dom.test.tsx`

**Interfaces:**
- Consumes: `getRegistry`, `lessonHref` (Task 6)
- Produces: a statically generated lesson route

Milestone 1 renders structure only. Visual design is milestone 2 — do not style beyond the tokens from Task 1.

- [ ] **Step 1: Write the failing component test**

`tests/components/platform-tabs.dom.test.tsx`:

The docblock on line 1 is load-bearing: the Vitest default environment is
`node`, and this is the one file that needs a DOM. Per-file docblocks are stable
across Vitest versions; `environmentMatchGlobs` is deprecated in Vitest 3.

```tsx
/**
 * @vitest-environment jsdom
 */
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { PlatformTabs, Track } from "@/components/mdx/PlatformTabs"

describe("PlatformTabs", () => {
  it("shows the Claude track by default", () => {
    render(
      <PlatformTabs>
        <Track platform="claude">claude steps</Track>
        <Track platform="codex">codex steps</Track>
      </PlatformTabs>,
    )
    expect(screen.getByText("claude steps")).toBeDefined()
    expect(screen.queryByText("codex steps")).toBeNull()
  })

  it("switches to the Codex track when its tab is clicked", async () => {
    const { getByRole } = render(
      <PlatformTabs>
        <Track platform="claude">claude steps</Track>
        <Track platform="codex">codex steps</Track>
      </PlatformTabs>,
    )
    getByRole("tab", { name: /codex/i }).click()
    expect(screen.getByText("codex steps")).toBeDefined()
    expect(screen.queryByText("claude steps")).toBeNull()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- platform-tabs`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the MDX components**

`components/mdx/PlatformTabs.tsx`:

```tsx
"use client"

import {
  Children,
  isValidElement,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { PLATFORMS, type Platform } from "@/lib/content/types"

const STORAGE_KEY = "learn-ai:platform:v1"

export function Track({
  platform,
  children,
}: {
  platform: Platform
  children: ReactNode
}) {
  return <div data-track={platform}>{children}</div>
}

function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value)
}

export function PlatformTabs({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Platform>("claude")

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored && isPlatform(stored)) setActive(stored)
    } catch {
      // Storage unavailable (private mode). Session default stands.
    }
  }, [])

  function select(platform: Platform): void {
    setActive(platform)
    try {
      window.localStorage.setItem(STORAGE_KEY, platform)
      document.documentElement.setAttribute("data-platform", platform)
    } catch {
      // Storage unavailable. Selection still applies for this session.
    }
  }

  const tracks = Children.toArray(children).filter(
    (child): child is React.ReactElement<{ platform: Platform }> =>
      isValidElement(child),
  )

  return (
    <div>
      <div role="tablist">
        {PLATFORMS.map((platform) => (
          <button
            key={platform}
            role="tab"
            type="button"
            aria-selected={active === platform}
            onClick={() => select(platform)}
          >
            {platform === "claude" ? "Claude" : "Codex"}
          </button>
        ))}
      </div>
      {tracks.filter((track) => track.props.platform === active)}
    </div>
  )
}
```

`components/mdx/SecurityNote.tsx`:

```tsx
import type { ReactNode } from "react"

export function SecurityNote({ children }: { children: ReactNode }) {
  return (
    <aside data-security-note aria-label="Security consideration">
      {children}
    </aside>
  )
}
```

`components/mdx/ReusableAsset.tsx`:

```tsx
import type { ReactNode } from "react"
import type { ReusableAssetType } from "@/lib/content/types"

export function ReusableAsset({
  type,
  children,
}: {
  type: ReusableAssetType
  children: ReactNode
}) {
  return (
    <section data-reusable-asset={type} aria-label={`Reusable ${type}`}>
      {children}
    </section>
  )
}
```

`components/mdx/index.ts`:

```ts
import { PlatformTabs, Track } from "./PlatformTabs"
import { ReusableAsset } from "./ReusableAsset"
import { SecurityNote } from "./SecurityNote"

export const mdxComponents = {
  PlatformTabs,
  Track,
  SecurityNote,
  ReusableAsset,
}
```

- [ ] **Step 4: Run the component test**

Run: `npm test -- platform-tabs`
Expected: both tests PASS.

- [ ] **Step 5: Write the fixture lesson**

This is real launch content, not a test fixture. It is the first lesson of Path 0
and it doubles as proof the format works. Create
`content/lessons/orientation/first-instruction-file.mdx` with exactly this:

`````mdx
---
lesson_id: first-instruction-file
title: Your First Instruction File
summary: Write a project instruction file your agent actually follows.
level: 0
path: orientation
duration_minutes: 25
prerequisites: []
capabilities_unlocked: [authors-instruction-file]
related_patterns: []
reusable_asset_type: template
status: published
---

## Outcome

By the end of this lesson, you will be able to write a project instruction file
that changes how your agent behaves on every future session in that project.

## Why It Matters

You asked your agent to add a function, and it wrote one with different naming
conventions than the rest of your file. You corrected it. The next session, it
did the same thing again.

Correction does not accumulate. Every session starts cold, and anything you
explained last time is gone. The instinct is to paste your conventions into the
prompt each time, which works and costs you the same paragraph forever.

An instruction file is where that paragraph goes so you write it once.

## Mental Model

An instruction file is a note you leave on the desk for whoever sits down next.
Your agent reads it before it reads anything else, every time, without being
asked. It is not memory of what happened — it is standing orders for what to do.

## How It Works

When your agent starts in a project directory, it looks for an instruction file
by a conventional name and loads the contents into context before your first
message. Everything in that file is in scope for the whole session.

Two properties follow from this, and both matter:

It is **always loaded**, so length is a real cost. Every line competes for the
same context budget your actual work needs. A focused file of twenty lines
outperforms a thorough one of four hundred, because the long one pushes out the
code the agent needs to read.

It is **not enforced**. The file is text in context, not a rule engine. Specific,
checkable statements survive; vague ones evaporate. "Use tabs, not spaces" holds.
"Write clean code" does nothing.

Write instructions the way you would brief a competent contractor who has never
seen your codebase: what to do, what not to do, and how to tell if they got it
right.

## Implementation

<PlatformTabs>
  <Track platform="claude">

Create `CLAUDE.md` in your project root:

```bash
cd your-project
touch CLAUDE.md
```

Claude Code reads it automatically at session start. To have Claude draft a first
pass from what is already in the repository, run `/init` — then edit what it
produces, because a generated file is a starting point and not an answer.

Verify it loaded by starting a session and asking:

```
What instructions are you working under in this project?
```

  </Track>
  <Track platform="codex">

Create `AGENTS.md` in your project root:

```bash
cd your-project
touch AGENTS.md
```

Codex reads `AGENTS.md` at session start. The format is the same Markdown, and
the same rules about length and specificity apply.

Verify it loaded by starting a session and asking:

```
What instructions are you working under in this project?
```

  </Track>
</PlatformTabs>

<SecurityNote>
An instruction file is committed to your repository and travels to everyone who
clones it, including anyone reading the repo on a public host. Never put
credentials, API keys, internal hostnames, or customer data in it. Point at the
environment variable by name instead: "the database URL is in `DATABASE_URL`" is
useful and safe; the URL itself is neither.
</SecurityNote>

## Practical Example

Here is a complete instruction file for a small TypeScript API. Every line is
checkable — you could hand it to a stranger and they could tell whether they
complied.

```markdown
# Project Instructions

## Stack
Fastify + Postgres, TypeScript strict mode. Package manager is pnpm, not npm.

## Conventions
- Route handlers live in `src/routes/`, one file per resource.
- Database access goes through `src/db/queries.ts`. No inline SQL in handlers.
- Errors return the shape `{ error: { code, message } }`. Never a bare string.

## Testing
Vitest. Run `pnpm test` before saying a change is done, and show me the output.

## Do not
- Do not add dependencies without asking. Check `pnpm-lock.yaml` first.
- Do not edit `src/generated/` — it is regenerated from the schema.
```

Notice what is absent. No description of what the project does, no architectural
history, no explanation of why Fastify was chosen. None of that changes what the
agent should do next, so none of it earns its place in a file loaded on every
single session.

## Common Failure Mode

**What people do wrong:** they write the file as documentation — describing the
system, its history, and its goals — and end up with three hundred lines that
change no behavior.

**Why it fails:** documentation answers "what is this?" Instructions answer "what
should you do?" An agent reading three hundred lines of background still does not
know whether to use tabs, and now has less room to read your actual code.

**How to avoid it:** before every line, ask what the agent would do differently
because of it. If the answer is nothing, cut the line. Aim for under fifty lines
to start. You will add to it as you catch mistakes worth preventing.

## Practice

**Setup:** open a real project you work in — not a scratch directory.

**Task:**

1. Create the instruction file for your tool (`CLAUDE.md` or `AGENTS.md`).
2. Write three sections: **Stack**, **Conventions**, **Do not**.
3. Under Conventions, write two rules a stranger could verify compliance with.
4. Under Do not, write one thing your agent has actually gotten wrong before.
5. Start a fresh session and ask it to make a small change that touches one of
   your rules.

**Success criteria:** the change respects the rule without you mentioning the
rule in your prompt.

**Stretch goal:** find a correction you have given twice in the past month and
turn it into a fourth line.

## Verification

Answer these before moving on:

1. Your instruction file says "write good code." What will the agent do
   differently as a result?
   *Nothing. It is not checkable — there is no state of the code that clearly
   violates it.*

2. Why does a four-hundred-line instruction file often perform worse than a
   forty-line one?
   *It is loaded on every session and consumes the context budget the agent needs
   for your actual code.*

3. Where does the database password go?
   *Not in this file. Name the environment variable that holds it.*

## Key Takeaway

An instruction file turns a correction you repeat into a rule your agent reads
before every session. Its power comes from being specific and checkable, and its
cost is that it consumes context every single time — so write the smallest file
that changes behavior, and grow it only when you catch a mistake worth
preventing.

## Your Reusable Asset

<ReusableAsset type="template">

```markdown
# Project Instructions

## Stack
<!-- Language, framework, package manager. Name the tool the agent would
     otherwise guess wrong — pnpm vs npm, pytest vs unittest. -->

## Conventions
<!-- Rules a stranger could verify compliance with. Where files go, what
     shape things return, what to run before claiming done. -->

## Testing
<!-- The exact command, and your standard for "done". -->

## Do not
<!-- Things your agent has actually gotten wrong. Add to this list every
     time you correct the same thing twice. -->
```

**How to use it:** save as `CLAUDE.md` or `AGENTS.md` in your project root.
Fill in the sections and delete the comments.

**Customize by:** treating the "Do not" section as a running log. Every time you
correct the same mistake twice, it becomes a line. That is the section that makes
the file worth having.

</ReusableAsset>
`````

- [ ] **Step 6: Write the route**

`app/learn/[path]/[lesson]/page.tsx`:

```tsx
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import { mdxComponents } from "@/components/mdx"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS } from "@/lib/content/types"

export function generateStaticParams() {
  const registry = getRegistry()
  return LESSON_PATHS.flatMap((path) =>
    registry.pathOrder[path].map((lesson) => ({ path, lesson })),
  )
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ path: string; lesson: string }>
}) {
  const { path, lesson: lessonId } = await params
  const registry = getRegistry()
  const lesson = registry.lessons[lessonId]

  if (!lesson || lesson.frontmatter.path !== path) notFound()

  const { prev, next } = registry.prevNext[lessonId] ?? {
    prev: null,
    next: null,
  }

  return (
    <main>
      <nav aria-label="Breadcrumb">
        Learn / {lesson.frontmatter.path}
      </nav>
      <h1>{lesson.frontmatter.title}</h1>
      <p>{lesson.frontmatter.summary}</p>
      <p>
        Level {lesson.frontmatter.level} · {lesson.frontmatter.duration_minutes} min
      </p>

      <article>
        <MDXRemote source={lesson.body} components={mdxComponents} />
      </article>

      <nav aria-label="Lesson navigation">
        {prev ? (
          <a href={lessonHref(registry.lessons[prev])}>
            Previous: {registry.lessons[prev].frontmatter.title}
          </a>
        ) : null}
        {next ? (
          <a href={lessonHref(registry.lessons[next])}>
            Next: {registry.lessons[next].frontmatter.title}
          </a>
        ) : null}
      </nav>
    </main>
  )
}
```

- [ ] **Step 7: Verify the build prerenders the lesson**

Run: `npm run validate:content && npm run build`
Expected: validation passes; build output lists `/learn/orientation/first-instruction-file` as a prerendered static route.

- [ ] **Step 8: Verify in a browser**

Run: `npm run dev`, open `http://localhost:3000/learn/orientation/first-instruction-file`.

Confirm: title and summary render; the Claude track shows by default; clicking Codex swaps the content; reloading keeps Codex selected; the security note and reusable asset both appear.

- [ ] **Step 9: Run the whole suite**

Run: `npm test`
Expected: every test passes.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: render lessons from the registry with platform track switching"
```

---

## Definition of Done

- [ ] `npm test` passes with no skipped tests
- [ ] `npm run validate:content` exits 0 against `content/`
- [ ] `npm run build` prerenders `/learn/orientation/first-instruction-file`
- [ ] Deleting the `<Track platform="codex">` line from the fixture lesson fails `npm run validate:content` with a message naming the file and the missing track — verify this by hand, then restore the line
- [ ] Adding a prerequisite pointing at a nonexistent lesson fails validation — verify by hand, then remove it
- [ ] The lesson page renders in a browser and the track toggle persists across reload

The two by-hand checks matter more than the unit tests. They prove the gate closes on real content, which is the whole reason this layer exists.
