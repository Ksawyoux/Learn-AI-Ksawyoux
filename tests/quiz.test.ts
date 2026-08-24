import { describe, expect, it } from "vitest"
import {
  QUIZ_QUESTIONS,
  getQuizResult,
  scoreQuiz,
  type QuizAnswers,
} from "@/lib/quiz"

describe("level quiz", () => {
  it("contains three questions for each curriculum level", () => {
    expect(QUIZ_QUESTIONS).toHaveLength(12)
    expect(QUIZ_QUESTIONS.map((question) => question.level)).toEqual([
      0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3,
    ])
  })

  it("covers the curriculum through applied scenarios", () => {
    expect(QUIZ_QUESTIONS.map((question) => question.id)).toEqual([
      "choose-surface",
      "reset-stale-session",
      "verify-first-task",
      "operational-request",
      "supply-missing-evidence",
      "recover-from-conflicting-context",
      "rules-versus-memory",
      "least-privilege-workspace",
      "respond-to-exposed-secret",
      "route-with-cheapest-signal",
      "parallel-work-with-join",
      "diagnose-retrieval-failure",
    ])

    for (const question of QUIZ_QUESTIONS) {
      expect(question.options).toHaveLength(4)
      expect(new Set(question.options).size).toBe(4)
      expect(question.correctIndex).toBeGreaterThanOrEqual(0)
      expect(question.correctIndex).toBeLessThan(question.options.length)
    }
  })

  it("scores selected answers without counting unanswered questions", () => {
    const answers: QuizAnswers = {
      0: QUIZ_QUESTIONS[0].correctIndex,
      1: QUIZ_QUESTIONS[1].correctIndex,
      2: (QUIZ_QUESTIONS[2].correctIndex + 1) % 4,
    }

    expect(scoreQuiz(answers)).toBe(2)
  })

  it("recommends the first level where the learner needs more practice", () => {
    const answers: QuizAnswers = Object.fromEntries(
      QUIZ_QUESTIONS.map((question, index) => [
        index,
        question.level < 2 ? question.correctIndex : (question.correctIndex + 1) % 4,
      ]),
    )

    expect(getQuizResult(answers)).toMatchObject({
      level: 2,
      label: "AI Operator",
      score: 6,
      total: 12,
    })
  })

  it("recommends the highest path when every answer is correct", () => {
    const answers: QuizAnswers = Object.fromEntries(
      QUIZ_QUESTIONS.map((question, index) => [index, question.correctIndex]),
    )

    expect(getQuizResult(answers)).toMatchObject({
      level: 3,
      label: "Agentic System Design",
      score: 12,
      total: 12,
    })
  })
})
