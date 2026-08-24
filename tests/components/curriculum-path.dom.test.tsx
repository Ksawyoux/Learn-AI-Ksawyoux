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
        number={1}
        label="Orientation"
        blurb="Start with one real task."
        hours={1.8}
        lessons={[
          lesson("first-lesson", "First lesson", "Build one useful thing."),
          lesson("second-lesson", "Second lesson", "Make it repeatable."),
        ]}
        open
      />,
    )

    expect(screen.getByText("Start with one real task.")).toBeDefined()
    expect(screen.getByRole("heading", { level: 2, name: "Orientation" })).toBeDefined()
    expect(screen.getByText("2 lessons")).toBeDefined()
    expect(screen.getByText("1.8h")).toBeDefined()
    expect(
      screen.getByRole("link", { name: /First lesson/ }).getAttribute("href"),
    ).toBe("/learn/orientation/first-lesson")
    expect(screen.getByText("Build one useful thing.")).toBeDefined()
  })

  it("keeps paths collapsed when they are not the starting path", () => {
    render(
      <CurriculumPath
        id="ai-user"
        number={2}
        label="AI User"
        blurb="Drive the model deliberately."
        hours={3.1}
        lessons={[lesson("lesson", "A lesson", "A summary.")]}
      />,
    )

    expect(document.querySelector("details")?.open).toBe(false)
  })
})
