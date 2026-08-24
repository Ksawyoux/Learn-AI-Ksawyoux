/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { LevelQuiz } from "@/components/landing/LevelQuiz"
import { QUIZ_QUESTIONS } from "@/lib/quiz"

afterEach(cleanup)

const PATH_HREFS = {
  orientation: "/learn/orientation/why-terminal-agents",
  "ai-user": "/learn/ai-user/how-models-work",
  "ai-operator": "/learn/ai-operator/your-agent-workspace",
  "agentic-system-design": "/learn/agentic-system-design/chaining-steps",
}

describe("LevelQuiz", () => {
  it("opens the quiz from the start lesson button", () => {
    render(<LevelQuiz pathHrefs={PATH_HREFS} />)

    fireEvent.click(screen.getByRole("button", { name: /start with lesson one/i }))

    expect(screen.getByRole("dialog", { name: "Find your level" })).toBeTruthy()
    expect(screen.getByText("Question 1 of 12")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Next question" })).toHaveProperty(
      "disabled",
      true,
    )
  })

  it("moves to the next question after an answer is selected", () => {
    render(<LevelQuiz pathHrefs={PATH_HREFS} />)
    fireEvent.click(screen.getByRole("button", { name: /start with lesson one/i }))
    fireEvent.click(screen.getByLabelText(QUIZ_QUESTIONS[0].options[0]))
    fireEvent.click(screen.getByRole("button", { name: "Next question" }))

    expect(screen.getByText("Question 2 of 12")).toBeTruthy()
  })
})
