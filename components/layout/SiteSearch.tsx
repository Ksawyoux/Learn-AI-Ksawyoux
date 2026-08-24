"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { LessonIcon, SearchIcon, ToolIcon } from "@/components/ui/Icon"

export type SearchEntry = {
  id: string
  title: string
  summary: string
  href: string
  group: string
  kind: "lesson" | "tool"
}

/**
 * Splits a string on the matched run so the palette can show *why* a row came
 * back. Without it the reader has to re-scan the row to find their own query,
 * which is the work the search was supposed to do.
 */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q) return <>{text}</>
  const at = text.toLowerCase().indexOf(q.toLowerCase())
  if (at === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="palette-mark">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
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
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    // No query, no list. The bar opens as a bar; suggestions are the response
    // to typing rather than a directory the reader has to dismiss.
    if (!q) return []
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
        close()
        router.push(target.href)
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
            <SearchIcon size={22} />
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

          {results.length === 0 && query.trim() ? (
            <p className="palette-empty">
              <span className="palette-empty-line">
                Nothing matches “{query.trim()}”.
              </span>
              <span className="palette-empty-hint">
                Try a shorter word, or browse the curriculum and the toolkit.
              </span>
            </p>
          ) : results.length > 0 ? (
            <ul
              className="palette-results"
              id="palette-results"
              role="listbox"
              ref={listRef}
            >
              {results.map((entry, i) => (
                <li key={entry.id}>
                  <Link
                    id={`palette-option-${entry.id}`}
                    role="option"
                    aria-selected={i === active}
                    className={
                      i === active ? "palette-row is-active" : "palette-row"
                    }
                    href={entry.href}
                    onClick={close}
                    onMouseEnter={() => setActive(i)}
                  >
                    <span className="palette-row-icon" aria-hidden="true">
                      {entry.kind === "lesson" ? (
                        <LessonIcon size={16} />
                      ) : (
                        <ToolIcon size={16} />
                      )}
                    </span>
                    <span className="palette-row-title">
                      <Highlight text={entry.title} query={query} />
                    </span>
                    <span className="palette-row-summary">
                      <Highlight text={entry.summary} query={query} />
                    </span>
                    <span className="palette-row-group">{entry.group}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {results.length > 0 ? (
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
          ) : null}
        </div>
      </dialog>
    </>
  )
}
