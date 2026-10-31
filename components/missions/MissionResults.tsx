"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { CheckIcon, CloseIcon } from "@/components/ui/Icon"
import type { Attempt } from "@/lib/missions/store"
import type { Mission, MissionDecision, MissionVariant } from "@/lib/missions/types"

export type LessonLinks = Record<string, { title: string; href: string }>

export const STATUS_LABELS = {
  independent: "Independent pass",
  guided: "Guided completion",
  failed: "Not passed yet",
} as const

function answerLabel(decision: MissionDecision): string {
  if (decision.kind === "single") return decision.options.find((option) => option.id === decision.answer)?.label ?? ""
  if (decision.kind === "multi") {
    return decision.options.filter((option) => decision.answer.includes(option.id)).map((option) => option.label).join("; ")
  }
  return decision.items
    .map((item) => `${item.label}: ${decision.categories.find((category) => category.id === decision.answer[item.id])?.label}`)
    .join("; ")
}

export function MissionResults({
  mission,
  variant,
  attempt,
  lessons,
  freshAvailable,
  onHint,
  onSolution,
  onRetry,
  onFresh,
}: {
  mission: Mission
  variant: MissionVariant
  attempt: Attempt
  lessons: LessonLinks
  freshAvailable: boolean
  onHint: (criterionId: string) => void
  onSolution: () => void
  onRetry: () => void
  onFresh: () => void
}) {
  const result = attempt.result
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [confirmSolution, setConfirmSolution] = useState(false)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  if (!result) return null
  const passedCount = mission.criteria.filter((criterion) => result.criteria[criterion.id]).length
  const passed = result.status !== "failed"

  return (
    <section className="mission-results" aria-labelledby="mission-results-title">
      <header className="mission-results-head" data-status={result.status}>
        <h2 id="mission-results-title" ref={headingRef} tabIndex={-1} className="mission-stage-title">
          {passed
            ? `Mission complete: ${STATUS_LABELS[result.status as "independent" | "guided"].toLowerCase()}`
            : `${passedCount} of ${mission.criteria.length} criteria met`}
        </h2>
        <p className="mission-stage-intro">
          {result.status === "independent"
            ? `You passed ${variant.title.toLowerCase()} without hints or solutions. This shows success on this scenario and revision, not a certificate of general skill.`
            : result.status === "guided"
              ? "You passed with hints or a worked solution. That is recorded as a guided completion; a fresh scenario without help can earn an independent pass."
              : "Every criterion must pass. Read what each missed criterion means, revisit the lesson if it helps, and try again."}
        </p>
      </header>

      {passed ? (
        <div className="mission-reward">
          <p className="mission-reward-title">{mission.rewards.browser.label} earned</p>
          <p className="mission-reward-copy">
            {mission.rewards.browser.description} It is saved with your mission record and can be equipped once robot
            customization is available on this site.
          </p>
        </div>
      ) : null}

      <ul className="mission-criteria">
        {mission.criteria.map((criterion) => {
          const met = result.criteria[criterion.id]
          const lesson = lessons[criterion.lessonId]
          const hintShown = attempt.hints.includes(criterion.id)
          return (
            <li key={criterion.id} className="mission-criterion" data-met={met || undefined}>
              <span className="mission-criterion-mark" aria-hidden="true">
                {met ? <CheckIcon size={14} /> : <CloseIcon size={14} />}
              </span>
              <div className="mission-criterion-body">
                <p className="mission-criterion-label">
                  <span className="mission-criterion-state">{met ? "Met" : "Not met"}</span>
                  {criterion.label}
                </p>
                {!met ? <p className="mission-criterion-feedback">{criterion.feedback}</p> : null}
                {!met && hintShown ? (
                  <p className="mission-hint">
                    <span className="mission-hint-label">Hint</span>
                    {criterion.hint}
                  </p>
                ) : null}
                <div className="mission-criterion-actions">
                  {!met && !hintShown ? (
                    <button type="button" className="mission-link-button" onClick={() => onHint(criterion.id)}>
                      Show a hint (counts as guided)
                    </button>
                  ) : null}
                  {!met && lesson ? (
                    <Link href={lesson.href} className="mission-link">
                      Revisit {lesson.title}
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {attempt.solution ? (
        <section className="mission-solution" aria-labelledby="mission-solution-title">
          <h3 id="mission-solution-title" className="mission-section-title">
            Worked solution
          </h3>
          <ol>
            {variant.decisions.map((decision) => (
              <li key={decision.id}>
                <p className="mission-solution-prompt">{decision.prompt}</p>
                <p className="mission-solution-answer">{answerLabel(decision)}</p>
                <p className="mission-solution-why">{variant.solution[decision.id]}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="mission-stage-actions">
        <button type="button" className="button button-primary" onClick={freshAvailable ? onFresh : onRetry}>
          {freshAvailable ? "Try a fresh scenario" : "Try again"}
        </button>
        {freshAvailable ? (
          <button type="button" className="button button-quiet" onClick={onRetry}>
            Retry this scenario
          </button>
        ) : null}
        {!attempt.solution ? (
          confirmSolution ? (
            <span className="mission-hint-confirm" role="group" aria-label="Confirm worked solution">
              <span>Seeing the solution makes any later pass on this scenario guided.</span>
              <button
                type="button"
                className="button button-quiet mission-button-small"
                onClick={() => {
                  onSolution()
                  setConfirmSolution(false)
                }}
              >
                Show the solution
              </button>
            </span>
          ) : (
            <button type="button" className="mission-link-button" onClick={() => setConfirmSolution(true)}>
              Show the worked solution
            </button>
          )
        ) : null}
      </div>
    </section>
  )
}
