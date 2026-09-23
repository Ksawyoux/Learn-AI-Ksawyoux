"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import type { MissionEvidence } from "@/lib/missions/types"

const TERMINAL_KINDS = new Set(["diff", "terminal", "config", "transcript", "table"])

/*
 * Evidence stays one tab away rather than scrolling off: learners move between
 * a source and a decision many times per step, and a tab keeps both in view at
 * the 700–900px working width.
 */
export function EvidencePanel({ evidence }: { evidence: MissionEvidence[] }) {
  const id = useId()
  const [active, setActive] = useState(evidence[0]?.id)
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({})
  const current = evidence.find((entry) => entry.id === active) ?? evidence[0]

  if (!current) return null

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = evidence.findIndex((entry) => entry.id === current.id)
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? evidence[(index + 1) % evidence.length]
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? evidence[(index - 1 + evidence.length) % evidence.length]
          : event.key === "Home"
            ? evidence[0]
            : event.key === "End"
              ? evidence[evidence.length - 1]
              : null
    if (!next) return
    event.preventDefault()
    setActive(next.id)
    tabs.current[next.id]?.focus()
  }

  return (
    <section className="mission-evidence" aria-label="Evidence">
      {evidence.length > 1 ? (
        <div className="mission-evidence-tabs" role="tablist" aria-label="Evidence">
          {evidence.map((entry) => (
            <button
              key={entry.id}
              ref={(node) => {
                tabs.current[entry.id] = node
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${entry.id}`}
              aria-controls={`${id}-panel`}
              aria-selected={entry.id === current.id}
              tabIndex={entry.id === current.id ? 0 : -1}
              className="mission-evidence-tab"
              onClick={() => setActive(entry.id)}
              onKeyDown={onKey}
            >
              {entry.title}
            </button>
          ))}
        </div>
      ) : null}
      <div
        className="mission-evidence-doc"
        role={evidence.length > 1 ? "tabpanel" : undefined}
        id={`${id}-panel`}
        aria-labelledby={evidence.length > 1 ? `${id}-tab-${current.id}` : undefined}
      >
        <h3 className="mission-evidence-title">
          {current.title}
          {current.meta ? <span className="mission-evidence-meta">{current.meta}</span> : null}
        </h3>
        {TERMINAL_KINDS.has(current.kind) ? (
          <pre className="mission-evidence-code" tabIndex={0} data-kind={current.kind}>
            <code>{current.body}</code>
          </pre>
        ) : (
          <p className="mission-evidence-text">{current.body}</p>
        )}
      </div>
    </section>
  )
}
