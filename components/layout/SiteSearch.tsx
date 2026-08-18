"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { SearchIcon } from "@/components/ui/Icon"

export type SearchEntry = {
  id: string
  title: string
  summary: string
  href: string
  group: string
}

/**
 * Search over the whole site index, which is 38 entries and shipped with the
 * page. A substring match over title and summary is the honest tool at this
 * size — a fuzzy-matching dependency would add weight and ranking surprises to
 * a set small enough to scan.
 *
 * The dialog is a native <dialog> for the same reason the toolkit sheet is:
 * focus trapping, Escape, and page inertness come from the platform.
 */
export function SiteSearch({ index }: { index: SearchEntry[] }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return index.slice(0, 8)
    return index
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.summary.toLowerCase().includes(q),
      )
      /*
       * A title match is what the reader meant far more often than a summary
       * match, so it sorts first rather than relying on index order.
       */
      .sort((a, b) => {
        const aTitle = a.title.toLowerCase().includes(q) ? 0 : 1
        const bTitle = b.title.toLowerCase().includes(q) ? 0 : 1
        return aTitle - bTitle
      })
      .slice(0, 12)
  }, [index, query])

  const close = useCallback(() => {
    setOpen(false)
    setQuery("")
    setActive(0)
  }, [])

  // ⌘K on macOS, Ctrl+K elsewhere. preventDefault stops the browser's own
  // find-or-search binding from firing alongside it.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((wasOpen) => !wasOpen)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      inputRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Keep the highlighted row in view when arrowing past the visible window.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const row = list.children[active] as HTMLElement | undefined
    row?.scrollIntoView({ block: "nearest" })
  }, [active])

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActive((i) => (results.length === 0 ? 0 : (i + 1) % results.length))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive((i) =>
        results.length === 0 ? 0 : (i - 1 + results.length) % results.length,
      )
    } else if (event.key === "Enter") {
      const target = results[active]
      if (target) {
        event.preventDefault()
        window.location.href = target.href
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className="search-trigger"
        onClick={() => setOpen(true)}
        aria-label="Search"
        aria-haspopup="dialog"
      >
        <SearchIcon size={16} />
        <span className="search-trigger-label">Search</span>
        <kbd className="search-trigger-key">⌘K</kbd>
      </button>

      <dialog
        ref={dialogRef}
        className="palette"
        aria-label="Search"
        onClose={close}
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
      >
        <div className="palette-inner">
          <div className="palette-field">
            <SearchIcon size={18} />
            <input
              ref={inputRef}
              className="palette-input"
              type="text"
              placeholder="Search lessons and tools"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={onInputKeyDown}
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-results"
              aria-activedescendant={
                results[active] ? `palette-option-${results[active].id}` : undefined
              }
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="palette-esc">esc</kbd>
          </div>

          {results.length === 0 ? (
            <p className="palette-empty">
              Nothing matches “{query.trim()}”.
            </p>
          ) : (
            <ul
              className="palette-results"
              id="palette-results"
              role="listbox"
              ref={listRef}
            >
              {results.map((entry, i) => (
                <li key={entry.id}>
                  <a
                    id={`palette-option-${entry.id}`}
                    role="option"
                    aria-selected={i === active}
                    className={
                      i === active ? "palette-row is-active" : "palette-row"
                    }
                    href={entry.href}
                    onMouseEnter={() => setActive(i)}
                  >
                    <span className="palette-row-title">{entry.title}</span>
                    <span className="palette-row-summary">{entry.summary}</span>
                    <span className="palette-row-group">{entry.group}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          <footer className="palette-foot">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> to move
            </span>
            <span>
              <kbd>↵</kbd> to open
            </span>
            <span className="palette-count">
              {results.length} of {index.length}
            </span>
          </footer>
        </div>
      </dialog>
    </>
  )
}
