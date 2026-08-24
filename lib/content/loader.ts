import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import matter from "gray-matter"
import { parseDiagramSpec, type DiagramDoc } from "./assets"
import { LAB_IDS } from "./labs"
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

function jsonFilesIn(dir: string): string[] {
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
      files.push(...jsonFilesIn(full))
    } else if (entry.endsWith(".json")) {
      files.push(full)
    }
  }
  return files.sort()
}

function loadDiagrams(contentRoot: string): {
  diagrams: DiagramDoc[]
  issues: ContentIssue[]
} {
  const diagrams: DiagramDoc[] = []
  const issues: ContentIssue[] = []

  for (const filePath of jsonFilesIn(join(contentRoot, "assets", "diagrams"))) {
    const rel = relative(contentRoot, filePath)
    let raw: unknown
    try {
      raw = JSON.parse(readFileSync(filePath, "utf8")) as unknown
    } catch (error) {
      issues.push({
        file: rel,
        message: `invalid JSON: ${error instanceof Error ? error.message : "could not parse file"}`,
      })
      continue
    }

    const parsed = parseDiagramSpec(raw, rel)
    issues.push(...parsed.issues)
    if (parsed.data) diagrams.push({ filePath: rel, spec: parsed.data })
  }

  const ids = new Map<string, DiagramDoc>()
  for (const diagram of diagrams) {
    const previous = ids.get(diagram.spec.id)
    if (previous) {
      issues.push({
        file: diagram.filePath,
        field: "id",
        message: `duplicate diagram id "${diagram.spec.id}" also defined in ${previous.filePath}`,
      })
    } else {
      ids.set(diagram.spec.id, diagram)
    }
  }

  return { diagrams, issues }
}

function validateDiagramReferences(
  facts: BodyFacts,
  diagramIds: ReadonlySet<string>,
  file: string,
): ContentIssue[] {
  return facts.diagramIds
    .filter((id) => !diagramIds.has(id))
    .map((id) => ({
      file,
      field: "body",
      message: `<Diagram id="${id}"> does not resolve to a diagram spec`,
    }))
}

export function validateLabReferences(
  facts: Pick<BodyFacts, "labIds">,
  file: string,
): ContentIssue[] {
  return facts.labIds
    .filter((id) => !(LAB_IDS as readonly string[]).includes(id))
    .map((id) => ({
      file,
      field: "body",
      message: `<Lab id="${id}"> does not resolve to a registered lab`,
    }))
}

export function loadContent(contentRoot: string): {
  lessons: LessonDoc[]
  patterns: PatternDoc[]
  diagrams: DiagramDoc[]
  issues: ContentIssue[]
} {
  const lessons: LessonDoc[] = []
  const patterns: PatternDoc[] = []
  const loadedDiagrams = loadDiagrams(contentRoot)
  const diagrams = loadedDiagrams.diagrams
  const issues: ContentIssue[] = [...loadedDiagrams.issues]
  const diagramIds = new Set(diagrams.map((diagram) => diagram.spec.id))

  for (const filePath of mdxFilesIn(join(contentRoot, "lessons"))) {
    const rel = relative(contentRoot, filePath)
    const parsed = matter(readFileSync(filePath, "utf8"))
    const { data, issues: frontmatterIssues } = parseLessonFrontmatter(
      parsed.data,
      rel,
    )
    issues.push(...frontmatterIssues)
    if (!data) continue

    const facts = analyzeBody(parsed.content)
    issues.push(...validateLessonBody(facts, data, rel))
    issues.push(...validateDiagramReferences(facts, diagramIds, rel))
    issues.push(...validateLabReferences(facts, rel))
    lessons.push({
      filePath: rel,
      frontmatter: data,
      body: parsed.content,
      reusableAssetSource: facts.reusableAssetSources[0],
    })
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

  const publishedDiagramIds = new Set(
    lessons
      .filter((lesson) => lesson.frontmatter.status === "published")
      .flatMap((lesson) => analyzeBody(lesson.body).diagramIds),
  )
  for (const diagram of diagrams) {
    if (!publishedDiagramIds.has(diagram.spec.id)) {
      issues.push({
        file: diagram.filePath,
        field: "id",
        message: `diagram spec "${diagram.spec.id}" is not referenced by a published lesson`,
      })
    }
  }

  return { lessons, patterns, diagrams, issues }
}
