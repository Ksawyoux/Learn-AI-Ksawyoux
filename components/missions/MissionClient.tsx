"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { getMission } from "@/lib/missions/catalog"
import {
  confirmProject,
  currentPass,
  freshVariantId,
  hasHistoricalPass,
  isAssisted,
  projectConfirmedForCurrentRubric,
  revealHint,
  revealSolution,
  setAnswer,
  setStep,
  startAttempt,
  submitAttempt,
  toggleRubricItem,
  variantOf,
  type MissionRecord,
} from "@/lib/missions/store"
import type { Mission } from "@/lib/missions/types"
import { MissionResults, STATUS_LABELS, type LessonLinks } from "./MissionResults"
import { MissionRunner } from "./MissionRunner"
import { ProjectPanel } from "./ProjectPanel"
import { useMissionRecord } from "./useMissionRecord"

const FORMATS = [
  { id: "browser", label: "Browser mission" },
  { id: "project", label: "Your project" },
] as const
type Format = (typeof FORMATS)[number]["id"]

const now = () => new Date().toISOString()

export function browserStatus(record: MissionRecord, mission: Mission): string {
  const pass = currentPass(record, mission)
  if (pass) return STATUS_LABELS[pass]
  if (record.attempt && !record.attempt.result) return "In progress"
  if (record.outcomes.some((entry) => entry.revision === mission.revision)) return STATUS_LABELS.failed
  if (hasHistoricalPass(record, mission)) return "Passed an earlier version"
  return "Not started"
}

export function projectStatus(record: MissionRecord, mission: Mission): string {
  if (projectConfirmedForCurrentRubric(record, mission)) return "Completed (self-reported)"
  if (record.project.confirmation) return "Completed an earlier rubric"
  if (record.project.checked.length > 0) return `${record.project.checked.length} of ${mission.project.rubric.length} checked`
  return "Not started"
}

export function MissionClient({ missionId, lessons }: { missionId: string; lessons: LessonLinks }) {
  const mission = getMission(missionId)
  if (!mission) return null
  return <MissionWorkspace mission={mission} lessons={lessons} />
}

function MissionWorkspace({ mission, lessons }: { mission: Mission; lessons: LessonLinks }) {
  const { record, update, canPersist, conflict, resolveConflict } = useMissionRecord(mission)
  const [format, setFormat] = useState<Format>("browser")
  const tabs = useRef<Record<Format, HTMLButtonElement | null>>({ browser: null, project: null })

  if (!record) {
    return <div className="mission-loading" aria-busy="true" aria-label="Loading your mission progress" />
  }

  const attempt = record.attempt
  const variant = attempt ? variantOf(mission, attempt.variantId) : null
  const freshId = freshVariantId(mission, record)
  const freshAvailable = Boolean(attempt && freshId !== attempt.variantId)

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    const next: Format =
      event.key === "Home" ? "browser" : event.key === "End" ? "project" : format === "browser" ? "project" : "browser"
    setFormat(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="mission-client">
      {!canPersist ? (
        <p className="mission-notice" role="status">
          This browser is not saving site data. Your mission works for this visit, but progress and rewards will not be
          kept.
        </p>
      ) : null}

      {conflict ? (
        <div className="mission-notice mission-conflict" role="alert">
          <p>
            This mission changed in another tab. Its saved attempt and the one on this page no longer match. Which one do
            you want to keep?
          </p>
          <div className="mission-stage-actions">
            <button type="button" className="button button-primary mission-button-small" onClick={() => resolveConflict("saved")}>
              Load the saved version
            </button>
            <button type="button" className="button button-quiet mission-button-small" onClick={() => resolveConflict("mine")}>
              Keep this tab&apos;s version
            </button>
          </div>
        </div>
      ) : null}

      <div className="mission-formats" role="tablist" aria-label="Mission format">
        {FORMATS.map((entry) => (
          <button
            key={entry.id}
            ref={(node) => {
              tabs.current[entry.id] = node
            }}
            type="button"
            role="tab"
            id={`mission-format-${entry.id}`}
            aria-controls={`mission-panel-${entry.id}`}
            aria-selected={format === entry.id}
            tabIndex={format === entry.id ? 0 : -1}
            className="mission-format"
            onClick={() => setFormat(entry.id)}
            onKeyDown={onTabKey}
          >
            <span className="mission-format-label">{entry.label}</span>
            <span className="mission-format-meta">
              {entry.id === "browser"
                ? `${mission.minutes[0]}–${mission.minutes[1]} min · ${browserStatus(record, mission)}`
                : `${mission.project.minutes[0]}–${mission.project.minutes[1]} min · ${projectStatus(record, mission)}`}
            </span>
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`mission-panel-${format}`}
        aria-labelledby={`mission-format-${format}`}
        className="mission-panel"
      >
        {format === "project" ? (
          <ProjectPanel
            mission={mission}
            record={record}
            onToggle={(itemId, checked) => update((current) => toggleRubricItem(current, itemId, checked))}
            onConfirm={() => update((current) => confirmProject(current, mission, now()))}
          />
        ) : attempt && variant && attempt.result ? (
          <MissionResults
            key={attempt.id}
            mission={mission}
            variant={variant}
            attempt={attempt}
            lessons={lessons}
            freshAvailable={freshAvailable}
            onHint={(criterionId) => update((current) => revealHint(current, criterionId, now()))}
            onSolution={() => update((current) => revealSolution(current, now()))}
            onRetry={() => update((current) => startAttempt(current, mission, attempt.variantId, now()))}
            onFresh={() => update((current) => startAttempt(current, mission, freshVariantId(mission, current), now()))}
          />
        ) : attempt && variant ? (
          <>
            <div className="mission-scenario">
              <p className="mission-scenario-title">{variant.title}</p>
              <p>{variant.scenario}</p>
            </div>
            <MissionRunner
              key={attempt.id}
              mission={mission}
              variant={variant}
              attempt={attempt}
              assisted={isAssisted(record, attempt)}
              onAnswer={(decisionId, answer) => update((current) => setAnswer(current, decisionId, answer, now()))}
              onStep={(step) => update((current) => setStep(current, step, now()))}
              onHint={(criterionId) => update((current) => revealHint(current, criterionId, now()))}
              onSubmit={() => update((current) => submitAttempt(current, mission, now()))}
            />
          </>
        ) : (
          <div className="mission-start">
            <p>
              {mission.variants.length} equivalent scenarios, {mission.criteria.length} criteria, and a save after every
              answer, so you can stop and come back. There is no timer and no limit on attempts.
            </p>
            <MissionRecordSummary mission={mission} record={record} />
            <button
              type="button"
              className="button button-primary"
              onClick={() => update((current) => startAttempt(current, mission, freshVariantId(mission, current), now()))}
            >
              Start the browser mission
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function MissionRecordSummary({ mission, record }: { mission: Mission; record: MissionRecord }) {
  const pass = currentPass(record, mission)
  const reward = record.rewards[mission.rewards.browser.id]
  if (!pass && !reward && !hasHistoricalPass(record, mission)) return null
  return (
    <p className="mission-note">
      {pass ? `Your record: ${STATUS_LABELS[pass]}.` : "You passed an earlier version of this mission; it stays in your history."}
      {reward ? ` ${mission.rewards.browser.label} saved.` : ""}
    </p>
  )
}
