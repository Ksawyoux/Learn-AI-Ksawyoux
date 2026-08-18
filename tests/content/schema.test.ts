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

  it("accepts the new lesson path and asset types", () => {
    const result = parseLessonFrontmatter(
      {
        ...validLesson,
        path: "agentic-system-design",
        reusable_asset_type: "decision-record",
      },
      "agentic.mdx",
    )
    expect(result.issues).toEqual([])
    expect(result.data?.path).toBe("agentic-system-design")
    expect(result.data?.reusable_asset_type).toBe("decision-record")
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
