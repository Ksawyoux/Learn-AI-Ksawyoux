import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { loadContent } from "@/lib/content/loader"

const FIXTURES = fileURLToPath(
  new URL("../fixtures/content", import.meta.url),
)
const UNKNOWN_DIAGRAM = fileURLToPath(
  new URL("../fixtures/diagram-unknown", import.meta.url),
)
const UNREFERENCED_DIAGRAM = fileURLToPath(
  new URL("../fixtures/diagram-unreferenced", import.meta.url),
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

  it("reports an unknown diagram reference with the lesson file and id", () => {
    const result = loadContent(UNKNOWN_DIAGRAM)
    expect(
      result.issues.some(
        (issue) =>
          issue.file.includes("unknown-diagram") &&
          issue.message.includes("missing-diagram"),
      ),
    ).toBe(true)
  })

  it("reports a diagram spec that no published lesson references", () => {
    const result = loadContent(UNREFERENCED_DIAGRAM)
    expect(
      result.issues.some(
        (issue) =>
          issue.file.includes("orphan.json") && /not referenced/i.test(issue.message),
      ),
    ).toBe(true)
  })
})
