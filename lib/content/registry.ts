import { join } from "node:path"
import type { DiagramSpec } from "./assets"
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
  diagrams: Record<string, DiagramSpec>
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
  const { lessons, patterns, diagrams, issues: loadIssues } = loadContent(contentRoot)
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
    diagrams: Object.fromEntries(
      diagrams.map((diagram) => [diagram.spec.id, diagram.spec]),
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
