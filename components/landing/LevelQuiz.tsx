"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/Icon"
import {
  getQuizResult,
  QUIZ_QUESTIONS,
  type QuizAnswers,
} from "@/lib/quiz"
import type { LessonPath } from "@/lib/content/types"

type LevelQuizProps = {
  pathHrefs: Record<LessonPath, string>
}

const RESULT_PATHS: Record<0 | 1 | 2 | 3, LessonPath> = {
  0: "orientation",
  1: "ai-user",
  2: "ai-operator",
  3: "agentic-system-design",
}

export function LevelQuiz({ pathHrefs }: LevelQuizProps) {
  const [open, setOpen] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [result, setResult] = useState<ReturnType<typeof getQuizResult> | null>(null)

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("keydown", handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  function startQuiz() {
    setQuestionIndex(0)
    setAnswers({})
    setResult(null)
    setOpen(true)
  }

  function closeQuiz() {
    setOpen(false)
  }

  function chooseAnswer(answerIndex: number) {
    setAnswers((current) => ({ ...current, [questionIndex]: answerIndex }))
  }

  function goBack() {
    setQuestionIndex((current) => Math.max(0, current - 1))
  }

  function goNext() {
    if (answers[questionIndex] === undefined) return

    if (questionIndex === QUIZ_QUESTIONS.length - 1) {
      setResult(getQuizResult(answers))
      return
    }

    setQuestionIndex((current) => current + 1)
  }

  const question = QUIZ_QUESTIONS[questionIndex]
  const selectedAnswer = answers[questionIndex]

  return (
    <>
      <button className="button button-primary" type="button" onClick={startQuiz}>
        Start with lesson one
        <ChevronRightIcon size={16} />
      </button>

      {open ? (
        <div
          className="level-quiz-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeQuiz()
          }}
        >
          <section
            className="level-quiz"
            role="dialog"
            aria-modal="true"
            aria-labelledby="level-quiz-title"
          >
            <div className="level-quiz-header">
              <div>
                <p className="level-quiz-eyebrow">A quick starting-point check</p>
                <h2 className="level-quiz-title" id="level-quiz-title">
                  Find your level
                </h2>
              </div>
              <button
                className="level-quiz-close"
                type="button"
                aria-label="Close quiz"
                onClick={closeQuiz}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            {result ? (
              <div className="level-quiz-result">
                <p className="level-quiz-result-kicker">Your recommended starting point</p>
                <p className="level-quiz-score">
                  {result.score}/{result.total} correct
                </p>
                <h3>{result.label}</h3>
                <p>{result.description}</p>
                <div className="level-quiz-result-actions">
                  <Link
                    className="button button-primary"
                    href={pathHrefs[RESULT_PATHS[result.level]]}
                    onClick={closeQuiz}
                  >
                    Start learning
                    <ChevronRightIcon size={16} />
                  </Link>
                  <button className="button button-quiet" type="button" onClick={startQuiz}>
                    Retake quiz
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="level-quiz-progress" aria-live="polite">
                  <span>Question {questionIndex + 1} of {QUIZ_QUESTIONS.length}</span>
                  <span className="level-quiz-progress-track" aria-hidden="true">
                    <span
                      className="level-quiz-progress-value"
                      style={{ width: `${((questionIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                    />
                  </span>
                </div>

                <fieldset className="level-quiz-question">
                  <legend>{question.prompt}</legend>
                  <div className="level-quiz-options">
                    {question.options.map((option, optionIndex) => {
                      const inputId = `quiz-${question.id}-${optionIndex}`
                      return (
                        <label className="level-quiz-option" htmlFor={inputId} key={option}>
                          <input
                            id={inputId}
                            name={`quiz-${question.id}`}
                            type="radio"
                            value={optionIndex}
                            checked={selectedAnswer === optionIndex}
                            onChange={() => chooseAnswer(optionIndex)}
                          />
                          <span>{option}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>

                <div className="level-quiz-footer">
                  <button
                    className="button button-quiet level-quiz-back"
                    type="button"
                    onClick={goBack}
                    disabled={questionIndex === 0}
                  >
                    <ChevronLeftIcon size={16} />
                    Back
                  </button>
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={goNext}
                    disabled={selectedAnswer === undefined}
                  >
                    {questionIndex === QUIZ_QUESTIONS.length - 1 ? "See your result" : "Next question"}
                    <ChevronRightIcon size={16} />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}
    </>
  )
}
