"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronRightIcon } from "@/components/ui/Icon"
import {
  TOOLKIT,
  TOOLKIT_CATEGORY_LABELS,
  type ToolkitEntry,
} from "@/lib/toolkit"

/**
 * Cards open a native <dialog> rather than a hand-rolled overlay: focus
 * trapping, Escape to close, inertness of the page behind, and returning focus
 * to the invoking card are all platform behavior there, and every one of them
 * is a thing custom modals get wrong.
 */
export function ToolkitGrid() {
  const [active, setActive] = useState<ToolkitEntry | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (active && !dialog.open) dialog.showModal()
    if (!active && dialog.open) dialog.close()
  }, [active])

  const close = useCallback(() => setActive(null), [])

  return (
    <>
      <ul className="toolkit-grid">
        {TOOLKIT.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              className="toolkit-card"
              onClick={() => setActive(entry)}
              aria-haspopup="dialog"
            >
              <span className="toolkit-card-head">
                <span className="toolkit-card-name">{entry.name}</span>
                {entry.version ? (
                  <span className="toolkit-card-version">v{entry.version}</span>
                ) : null}
              </span>
              <span className="toolkit-card-why">{entry.why}</span>
              <span className="toolkit-card-meta">
                <span className="toolkit-tag">
                  {TOOLKIT_CATEGORY_LABELS[entry.category]}
                </span>
                <span className="toolkit-card-more">
                  Details
                  <ChevronRightIcon size={14} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="sheet"
        aria-labelledby="sheet-title"
        onClose={close}
        /*
         * The backdrop is part of the dialog element, so a click landing on
         * the dialog itself rather than its content is a backdrop click.
         */
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
      >
        {active ? <ToolkitSheet entry={active} onClose={close} /> : null}
      </dialog>
    </>
  )
}

function ToolkitSheet({
  entry,
  onClose,
}: {
  entry: ToolkitEntry
  onClose: () => void
}) {
  return (
    <div className="sheet-inner">
      <header className="sheet-head">
        <div>
          <span className="toolkit-tag">
            {TOOLKIT_CATEGORY_LABELS[entry.category]}
          </span>
          <h2 className="sheet-title" id="sheet-title">
            {entry.name}
          </h2>
        </div>
        <button
          type="button"
          className="icon-button sheet-close"
          onClick={onClose}
          aria-label="Close"
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path
              d="M5.5 5.5l9 9m0-9l-9 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </header>

      <div className="sheet-body">
        <p className="sheet-why">{entry.why}</p>

        <section className="sheet-section">
          <h3 className="sheet-label">What it is</h3>
          <p className="sheet-text">{entry.description}</p>
        </section>

        <section className="sheet-section">
          <h3 className="sheet-label">What it is reached for</h3>
          <ul className="sheet-list">
            {entry.usedFor.map((use) => (
              <li key={use}>{use}</li>
            ))}
          </ul>
        </section>

        <section className="sheet-section">
          <h3 className="sheet-label">Install</h3>
          <p className="sheet-note">
            Run in Claude Code, in order.
            {entry.install.length > 1
              ? " The first command registers the marketplace; the second installs from it."
              : null}
          </p>
          <pre className="sheet-code">
            <code>{entry.install.join("\n")}</code>
          </pre>
        </section>
      </div>

      <footer className="sheet-foot">
        <span className="sheet-source">
          {entry.marketplace}
          {entry.version ? ` · v${entry.version}` : null}
        </span>
        <a
          className="button button-primary"
          href={`https://github.com/${entry.repo}`}
          target="_blank"
          rel="noreferrer"
        >
          Get it on GitHub
          <ChevronRightIcon size={16} />
        </a>
      </footer>
    </div>
  )
}
