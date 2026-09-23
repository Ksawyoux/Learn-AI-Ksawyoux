"use client"

import { useEffect, useRef, useState } from "react"
import { CheckIcon } from "@/components/ui/Icon"
import { unansweredDecisions } from "@/lib/missions/grade"
import type { Attempt } from "@/lib/missions/store"
import type { DecisionAnswer, Mission, MissionVariant } from "@/lib/missions/types"
import { DecisionField } from "./DecisionField"
import { EvidencePanel } from "./EvidencePanel"

export function MissionRunner({
  mission,
  variant,
  attempt,
  assisted,
  onAnswer,
  onStep,
  onHint,
  onSubmit,
}: {
  mission: Mission
  variant: MissionVariant
  attempt: Attempt
  assisted: boolean
  onAnswer: (decisionId: string, answer: DecisionAnswer) => void
  onStep: (step: number) => void
  onHint: (criterionId: string) => void
  onSubmit: () => void
}) {
  const [confirmHint, setConfirmHint] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  const reviewIndex = variant.steps.length
  const stepIndex = Math.min(attempt.step, reviewIndex)
  const step = variant.steps[stepIndex]
  const missing = unansweredDecisions(variant, attempt.answers)

  useEffect(() => {
    setConfirmHint(false)
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [stepIndex])

  const stepDone = (index: number) =>
    variant.steps[index].decisionIds.every((decisionId) => !missing.includes(decisionId))

  const stepHints = step
    ? mission.criteria.filter((criterion) => criterion.decisionIds.some((id) => step.decisionIds.includes(id)))
    : []
  const unrevealed = stepHints.filter((criterion) => !attempt.hints.includes(criterion.id))

  return (
    <div className="mission-runner">
      <nav className="mission-steps" aria-label="Mission steps">
        <ol>
          {variant.steps.map((entry, index) => (
            <li key={entry.id}>
              <button
                type="button"
                className="mission-step"
                aria-current={index === stepIndex ? "step" : undefined}
                onClick={() => onStep(index)}
              >
                <span className="mission-step-mark" aria-hidden="true">
                  {stepDone(index) ? <CheckIcon size={12} /> : index + 1}
                </span>
                <span>
                  {entry.title}
                  <span className="sr-only">{stepDone(index) ? ", answered" : ", not answered yet"}</span>
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="mission-step"
              aria-current={stepIndex === reviewIndex ? "step" : undefined}
              onClick={() => onStep(reviewIndex)}
            >
              <span className="mission-step-mark" aria-hidden="true">
                {reviewIndex + 1}
              </span>
              <span>Review and submit</span>
            </button>
          </li>
        </ol>
      </nav>

      {step ? (
        <div className="mission-stage">
          <header className="mission-stage-head">
            <h2 ref={headingRef} tabIndex={-1} className="mission-stage-title">
              {step.title}
            </h2>
            <p className="mission-stage-intro">{step.intro}</p>
          </header>

          <div className="mission-workspace">
            <EvidencePanel key={step.id} evidence={variant.evidence.filter((entry) => step.evidenceIds.includes(entry.id))} />

            <div className="mission-decisions">
              {step.decisionIds.map((decisionId) => {
                const decision = variant.decisions.find((entry) => entry.id === decisionId)
                if (!decision) return null
                return (
                  <DecisionField
                    key={decision.id}
                    decision={decision}
                    value={attempt.answers[decision.id]}
                    onChange={(answer) => onAnswer(decision.id, answer)}
                  />
                )
              })}

              <div className="mission-hints">
                {stepHints
                  .filter((criterion) => attempt.hints.includes(criterion.id))
                  .map((criterion) => (
                    <p key={criterion.id} className="mission-hint">
                      <span className="mission-hint-label">Hint</span>
                      {criterion.hint}
                    </p>
                  ))}
                {unrevealed.length > 0 ? (
                  confirmHint ? (
                    <div className="mission-hint-confirm" role="group" aria-label="Confirm hint">
                      <p>
                        {assisted
                          ? "This scenario already counts as guided."
                          : "Using a hint makes a pass on this scenario a guided completion. A fresh scenario can still earn an independent pass."}
                      </p>
                      <button
                        type="button"
                        className="button button-quiet mission-button-small"
                        onClick={() => {
                          for (const criterion of unrevealed) onHint(criterion.id)
                          setConfirmHint(false)
                        }}
                      >
                        Show the hint
                      </button>
                      <button type="button" className="mission-link-button" onClick={() => setConfirmHint(false)}>
                        Not now
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="mission-link-button" onClick={() => setConfirmHint(true)}>
                      Need a hint?
                    </button>
                  )
                ) : null}
              </div>
            </div>
          </div>

          <div className="mission-stage-actions">
            {stepIndex > 0 ? (
              <button type="button" className="button button-quiet" onClick={() => onStep(stepIndex - 1)}>
                Back
              </button>
            ) : null}
            <button type="button" className="button button-primary" onClick={() => onStep(stepIndex + 1)}>
              {stepIndex === reviewIndex - 1 ? "Review answers" : "Next step"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mission-stage">
          <header className="mission-stage-head">
            <h2 ref={headingRef} tabIndex={-1} className="mission-stage-title">
              Review and submit
            </h2>
            <p className="mission-stage-intro">
              Every criterion must pass. You will see which ones did and why, and you can try again as often as you
              like.
            </p>
          </header>
          <ul className="mission-review">
            {variant.steps.map((entry, index) => (
              <li key={entry.id}>
                <span>{entry.title}</span>
                {stepDone(index) ? (
                  <span className="mission-review-state">Answered</span>
                ) : (
                  <button type="button" className="mission-link-button" onClick={() => onStep(index)}>
                    Not answered yet, go to step
                  </button>
                )}
              </li>
            ))}
          </ul>
          {assisted ? (
            <p className="mission-note">Hints were used on this scenario, so a pass will be recorded as guided.</p>
          ) : null}
          <div className="mission-stage-actions">
            <button type="button" className="button button-quiet" onClick={() => onStep(reviewIndex - 1)}>
              Back
            </button>
            <button type="button" className="button button-primary" disabled={missing.length > 0} onClick={onSubmit}>
              Submit answers
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
