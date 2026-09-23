"use client"

import { useId, useState } from "react"
import { projectBriefMarkdown } from "@/lib/missions/markdown"
import {
  canConfirmProject,
  projectConfirmedForCurrentRubric,
  type MissionRecord,
} from "@/lib/missions/store"
import type { Mission } from "@/lib/missions/types"

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })

function downloadBrief(mission: Mission) {
  const blob = new Blob([projectBriefMarkdown(mission)], { type: "text/markdown" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${mission.id}-project-brief.md`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function ProjectPanel({
  mission,
  record,
  onToggle,
  onConfirm,
}: {
  mission: Mission
  record: MissionRecord
  onToggle: (itemId: string, checked: boolean) => void
  onConfirm: () => void
}) {
  const id = useId()
  const [affirmed, setAffirmed] = useState(false)
  const { project } = mission
  const confirmed = projectConfirmedForCurrentRubric(record, mission)
  const earlier = record.project.confirmation && !confirmed ? record.project.confirmation : null
  const ready = canConfirmProject(record, mission) && affirmed

  return (
    <div className="mission-project">
      <div className="mission-project-brief">
        <section>
          <h2 className="mission-section-title">Goal</h2>
          <p>{project.goal}</p>
          <p className="mission-muted">
            {project.minutes[0]}–{project.minutes[1]} minutes, across as many sessions as you need. The site never runs
            your commands or sees your files.
          </p>
          <button type="button" className="button button-quiet mission-button-small" onClick={() => downloadBrief(mission)}>
            Download the brief (.md)
          </button>
        </section>
        <section>
          <h2 className="mission-section-title">Before you start</h2>
          <ul>{project.prerequisites.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section>
          <h2 className="mission-section-title">Scope</h2>
          <ul>{project.scope.map((item) => <li key={item}>{item}</li>)}</ul>
          <p>
            <strong>You will produce:</strong> {project.artifact}
          </p>
        </section>
        <section>
          <h2 className="mission-section-title">Steps</h2>
          <ol>{project.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
        <section>
          <h2 className="mission-section-title">Tool notes</h2>
          <dl className="mission-notes">
            <div>
              <dt>Claude Code</dt>
              <dd>{project.platformNotes.claude}</dd>
            </div>
            <div>
              <dt>Codex</dt>
              <dd>{project.platformNotes.codex}</dd>
            </div>
          </dl>
        </section>
        <section>
          <h2 className="mission-section-title">Check it locally</h2>
          <ul>{project.checks.map((check) => <li key={check}>{check}</li>)}</ul>
        </section>
        <details className="mission-starter">
          <summary>No project handy? Use the starter kit</summary>
          <p>{project.starter.summary}</p>
          {project.starter.files.map((file) => (
            <figure key={file.path} className="mission-starter-file">
              <figcaption>{file.path}</figcaption>
              <pre className="mission-evidence-code" tabIndex={0}>
                <code>{file.body}</code>
              </pre>
            </figure>
          ))}
        </details>
      </div>

      <section className="mission-rubric" aria-labelledby={`${id}-rubric`}>
        <h2 id={`${id}-rubric`} className="mission-section-title">
          Rubric
        </h2>
        {confirmed && record.project.confirmation ? (
          <div className="mission-reward">
            <p className="mission-reward-title">Project completed (self-reported)</p>
            <p className="mission-reward-copy">
              Recorded {dateFormat.format(new Date(record.project.confirmation.at))} against rubric version{" "}
              {record.project.confirmation.rubricVersion}. {mission.rewards.project.label} earned: it is saved with your
              mission record and can be equipped once robot customization is available. This is your own confirmation,
              not an independent assessment.
            </p>
          </div>
        ) : null}
        {earlier ? (
          <p className="mission-note">
            You confirmed an earlier version of this rubric on {dateFormat.format(new Date(earlier.at))}. The rubric has
            changed since; your reward is kept.
          </p>
        ) : null}
        <ul className="mission-rubric-list">
          {project.rubric.map((item) => (
            <li key={item.id}>
              <label className="mission-choice">
                <input
                  type="checkbox"
                  checked={record.project.checked.includes(item.id)}
                  disabled={confirmed}
                  onChange={(event) => onToggle(item.id, event.target.checked)}
                />
                <span>
                  <span className="mission-rubric-label">{item.label}</span>
                  <span className="mission-rubric-detail">{item.detail}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {!confirmed ? (
          <div className="mission-confirm">
            <label className="mission-choice">
              <input type="checkbox" checked={affirmed} onChange={(event) => setAffirmed(event.target.checked)} />
              <span>I completed and checked these steps myself.</span>
            </label>
            <p className="mission-muted">
              The site cannot see your project, so this is recorded as self-reported: your confirmation and the rubric
              version, never your code or files.
            </p>
            <button type="button" className="button button-primary" disabled={!ready} onClick={onConfirm}>
              Record project completion
            </button>
          </div>
        ) : null}
      </section>
    </div>
  )
}
