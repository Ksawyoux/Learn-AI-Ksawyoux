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
