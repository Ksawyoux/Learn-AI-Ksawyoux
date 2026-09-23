"use client"

import { useId } from "react"
import type { DecisionAnswer, MissionDecision } from "@/lib/missions/types"

export function DecisionField({
  decision,
  value,
  onChange,
  disabled = false,
}: {
  decision: MissionDecision
  value: DecisionAnswer | undefined
  onChange: (answer: DecisionAnswer) => void
  disabled?: boolean
}) {
  const id = useId()

  if (decision.kind === "classify") {
    const assigned = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, string>
    return (
      <fieldset className="mission-decision" disabled={disabled}>
        <legend className="mission-decision-prompt">{decision.prompt}</legend>
        <ul className="mission-classify">
          {decision.items.map((item) => {
            const selectId = `${id}-${item.id}`
            return (
              <li key={item.id} className="mission-classify-row">
                <label htmlFor={selectId} className="mission-classify-label">
                  {item.label}
                  {item.detail ? <span className="mission-classify-detail">{item.detail}</span> : null}
                </label>
                <select
                  id={selectId}
                  className="mission-select"
                  value={assigned[item.id] ?? ""}
                  onChange={(event) => onChange({ ...assigned, [item.id]: event.target.value })}
                >
                  <option value="" disabled>
                    Choose…
                  </option>
                  {decision.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </li>
            )
          })}
        </ul>
      </fieldset>
    )
  }

  if (decision.kind === "multi") {
    const chosen = Array.isArray(value) ? value : []
    return (
      <fieldset className="mission-decision" disabled={disabled}>
        <legend className="mission-decision-prompt">{decision.prompt}</legend>
        <div className="mission-choices">
          {decision.options.map((option) => (
            <label key={option.id} className="mission-choice">
              <input
                type="checkbox"
                checked={chosen.includes(option.id)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...chosen, option.id]
                      : chosen.filter((entry) => entry !== option.id),
                  )
                }
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  return (
    <fieldset className="mission-decision" disabled={disabled}>
      <legend className="mission-decision-prompt">{decision.prompt}</legend>
      <div className="mission-choices">
        {decision.options.map((option) => (
          <label key={option.id} className="mission-choice">
            <input
              type="radio"
              name={`${id}-${decision.id}`}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
