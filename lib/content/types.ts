export const PLATFORMS = ["claude", "codex"] as const
export type Platform = (typeof PLATFORMS)[number]

export const LESSON_PATHS = [
  "orientation",
  "ai-user",
  "ai-operator",
  "agentic-system-design",
] as const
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
  "architecture",
  "threat-model",
  "eval-harness",
  "decision-record",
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
  reusableAssetSource?: string
}

export type PatternDoc = {
  filePath: string
  frontmatter: PatternFrontmatter
  body: string
}
