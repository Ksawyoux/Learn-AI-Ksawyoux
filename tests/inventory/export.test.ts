import { describe, expect, it } from "vitest"
import { assetExportMarkdown, assetFilename, normalizeAssetSource } from "@/lib/inventory/export"

const wrap = (inner: string, type = "checklist") => `<ReusableAsset type="${type}">\n\n${inner}\n\n</ReusableAsset>`

describe("normalizeAssetSource", () => {
  it("lifts a leading bold title out and keeps the rest byte for byte", () => {
    const body = [
      "~~~text",
      "[ ] File list: why is every file in scope?",
      "<VARIABLE> stays literal inside a fence",
      "~~~",
      "",
      "| Action | Decision |",
      "|---|---|",
      "| push | ask |",
      "",
      "**How to use it:** run it after review.",
    ].join("\n")
    const result = normalizeAssetSource(wrap(`**Behavioral Diff Review Checklist**\n\n${body}`))

    expect(result.problems).toEqual([])
    expect(result.title).toBe("Behavioral Diff Review Checklist")
    expect(result.body).toBe(body)
    expect(result.body).not.toContain("ReusableAsset")
  })

  it("uses a markdown heading as the title", () => {
    const result = normalizeAssetSource(wrap("## Session Triage\n\nStep one."))
    expect(result.title).toBe("Session Triage")
    expect(result.body).toBe("Step one.")
  })

  it("takes a descriptive heading from a fenced template but leaves the fence intact", () => {
    const fence = "```markdown\n# Project Memory\n\n## [Area]\n```"
    const result = normalizeAssetSource(wrap(fence, "config"))
    expect(result.title).toBe("Project Memory")
    expect(result.body).toBe(fence)
  })

  it("rejects placeholder and one-word fenced headings as titles", () => {
    expect(normalizeAssetSource(wrap("```markdown\n# Plan: <task>\n```")).title).toBeNull()
    expect(normalizeAssetSource(wrap("```markdown\n# [Scope] Agent Instructions\n```")).title).toBeNull()
    expect(normalizeAssetSource(wrap("```markdown\n# Decision\n```")).title).toBeNull()
  })

  it("reports nested components instead of silently dropping them", () => {
    const result = normalizeAssetSource(
      wrap('<PlatformTabs>\n<Track platform="claude">\nx\n</Track>\n</PlatformTabs>'),
    )
    expect(result.problems.some((problem) => problem.includes("<PlatformTabs>"))).toBe(true)
    expect(result.problems.some((problem) => problem.includes("<Track>"))).toBe(true)
  })

  it("reports an empty asset", () => {
    expect(normalizeAssetSource('<ReusableAsset type="template"></ReusableAsset>').problems).toContain(
      "<ReusableAsset> is empty",
    )
  })
})

describe("asset exports", () => {
  it("names files after the lesson and type", () => {
    expect(assetFilename("reading-the-diff", "checklist")).toBe("reading-the-diff-checklist.md")
  })

  it("prefixes the body with a title and the source lesson", () => {
    expect(
      assetExportMarkdown({
        title: "Checklist",
        typeLabel: "Checklist",
        lessonTitle: "Reading the Diff",
        lessonUrl: "https://example.test/learn/ai-user/reading-the-diff",
        body: "- [ ] one",
      }),
    ).toBe(
      "# Checklist\n\nChecklist from the lesson “Reading the Diff”: https://example.test/learn/ai-user/reading-the-diff\n\n- [ ] one\n",
    )
  })
})
