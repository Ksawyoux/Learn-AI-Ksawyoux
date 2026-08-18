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
