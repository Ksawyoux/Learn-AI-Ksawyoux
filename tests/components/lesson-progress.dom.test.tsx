/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { LessonProgress } from "@/components/curriculum/LessonProgress"

beforeEach(() => window.localStorage.clear())
afterEach(cleanup)

describe("LessonProgress", () => {
  it("records a visit and lets the learner mark and undo Explore", () => {
    render(<LessonProgress lessonId="first-lesson" />)

    fireEvent.click(screen.getByRole("button", { name: "Mark as explored" }))
    expect(screen.getByRole("button", { name: "Undo explored milestone" })).toBeDefined()

    fireEvent.click(screen.getByRole("button", { name: "Undo explored milestone" }))
    expect(screen.getByRole("button", { name: "Mark as explored" })).toBeDefined()
  })
})
