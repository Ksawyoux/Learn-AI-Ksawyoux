/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { CurriculumPath } from "@/components/curriculum/CurriculumPath"
import type { LessonDoc } from "@/lib/content/types"

afterEach(cleanup)

function lesson(id: string, title: string, summary: string): LessonDoc {
  return {
    filePath: `${id}.mdx`,
    body: "",
    frontmatter: {
      lesson_id: id,
      title,
      summary,
      level: 0,
      path: "orientation",
      duration_minutes: 20,
      prerequisites: [],
      capabilities_unlocked: [],
      related_patterns: [],
      reusable_asset_type: "framework",
      status: "published",
    },
  }
}

describe("CurriculumPath", () => {
  it("shows a path summary and its lessons as compact links", () => {
    render(
      <CurriculumPath
        id="orientation"
        label="Orientation"
        blurb="Start with one real task."
        hours={1.8}
        lessons={[
          lesson("first-lesson", "First lesson", "Build one useful thing."),
          lesson("second-lesson", "Second lesson", "Make it repeatable."),
        ]}
      />,
    )

    expect(screen.getByText("Start with one real task.")).toBeDefined()
    expect(screen.getByRole("heading", { level: 2, name: "Orientation" })).toBeDefined()
    expect(document.querySelector(".curriculum-path-meta")?.textContent).toContain(
      "2 lessons",
    )
    expect(document.querySelector(".curriculum-path-meta")?.textContent).toContain("1.8h")
    expect(
      screen.getByRole("link", { name: /First lesson/ }).getAttribute("href"),
    ).toBe("/learn/orientation/first-lesson")
    expect(screen.getAllByText("Framework")).toHaveLength(2)
    expect(screen.getAllByText("20 min")).toHaveLength(2)
    expect(document.querySelector(".curriculum-path")).not.toBeNull()
  })

  it("keeps every lesson visible without a disclosure interaction", () => {
    render(
      <CurriculumPath
        id="ai-user"
        label="AI User"
        blurb="Drive the model deliberately."
        hours={3.1}
        lessons={[lesson("lesson", "A lesson", "A summary.")]}
      />,
    )

    expect(screen.getByRole("link", { name: /A lesson/ })).toBeDefined()
    expect(document.querySelector("details")).toBeNull()
  })
})
