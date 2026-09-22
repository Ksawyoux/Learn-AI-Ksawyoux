"use client"

import { useId, type ReactNode } from "react"
import { CheckIcon } from "@/components/ui/Icon"
import { MAX_ROBOT_NAME_LENGTH, visibleLength } from "@/lib/robot/profile"

export function nameError(value: string): string | null {
  const trimmed = value.trim()
  if (trimmed.length === 0) return "Give your robot a name."
  if (visibleLength(trimmed) > MAX_ROBOT_NAME_LENGTH) {
    return `Use ${MAX_ROBOT_NAME_LENGTH} characters or fewer.`
  }
  return null
}

export function RobotNameField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  const error = nameError(value)
  const count = visibleLength(value.trim())

  return (
    <div className="robot-name-field">
      <label htmlFor={id} className="robot-field-label">
        Name
      </label>
      <input
        id={id}
        className="robot-name-input"
        type="text"
        value={value}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-hint`} className={error ? "robot-field-error" : "robot-field-hint"}>
        {error ?? "Shown on your robot everywhere on this site."}
        <span className="robot-name-count" aria-label={`${count} of ${MAX_ROBOT_NAME_LENGTH} characters`}>
          {count}/{MAX_ROBOT_NAME_LENGTH}
        </span>
      </p>
    </div>
  )
}

export type RobotOption = {
  id: string
  label: string
  description?: string
  preview?: ReactNode
  disabled?: boolean
  note?: string
}

/*
 * Native radios inside labels: arrow-key movement, one tab stop per group, and
 * the checked state announced by the platform. The visual card is a skin.
 */
export function RobotOptionGroup({
  legend,
  name,
  options,
  value,
  onChange,
  columns = "auto",
  hideLegend = false,
}: {
  legend: string
  name: string
  options: RobotOption[]
  value: string
  onChange: (id: string) => void
  columns?: "auto" | "wide"
  /** For groups already named by a visible heading. */
  hideLegend?: boolean
}) {
  return (
    <fieldset className="robot-options">
      <legend className={hideLegend ? "sr-only" : "robot-field-label"}>{legend}</legend>
      <div className={`robot-option-grid robot-option-grid-${columns}`}>
        {options.map((option) => {
          const checked = option.id === value
          return (
            <label
              key={option.id}
              className="robot-option"
              data-checked={checked || undefined}
              data-disabled={option.disabled || undefined}
            >
              <input
                className="robot-option-input"
                type="radio"
                name={name}
                value={option.id}
                checked={checked}
                disabled={option.disabled}
                onChange={() => onChange(option.id)}
              />
              {option.preview ? <span className="robot-option-preview">{option.preview}</span> : null}
              <span className="robot-option-text">
                <span className="robot-option-label">
                  {option.label}
                  {checked ? <CheckIcon size={14} className="robot-option-check" /> : null}
                </span>
                {option.note ? (
                  <span className="robot-option-note">{option.note}</span>
                ) : option.description ? (
                  <span className="robot-option-note">{option.description}</span>
                ) : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
