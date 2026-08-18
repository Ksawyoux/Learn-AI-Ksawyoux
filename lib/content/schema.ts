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
