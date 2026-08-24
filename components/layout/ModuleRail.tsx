"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { CloseIcon, MenuIcon } from "@/components/ui/Icon"

export type NavLesson = {
  id: string
  title: string
  href: string
  level: number
}

export type NavPath = {
  id: string
  label: string
  lessons: NavLesson[]
}

/**
 * Module navigation.
 *
 * Above 1080px it is a persistent rail. Below, it becomes a drawer behind the
 * menu button — the reading width is the scarce resource at half-screen, and
 * navigation is the thing you need least while reading a lesson.
 *
 * Numbering is kept because the sequence is information: a path is ordered by
 * prerequisite, and position in it is what tells you where you are.
 */
export function ModuleRail({
  paths,
  activeLessonId,
}: {
  paths: NavPath[]
  activeLessonId: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open])

  const nav = (
    <nav aria-label="Modules" className="rail-nav">
      {paths.map((path) => (
        <section key={path.id} className="rail-group">
          <h2 className="rail-group-label">{path.label}</h2>
          <ul className="rail-list">
            {path.lessons.map((lesson, index) => {
              const active = lesson.id === activeLessonId
              return (
                <li key={lesson.id}>
                  <Link
                    href={lesson.href}
                    aria-current={active ? "page" : undefined}
                    className={active ? "rail-item is-active" : "rail-item"}
                    onClick={() => setOpen(false)}
                  >
                    <span className="rail-index">{index + 1}</span>
                    <span className="rail-title">{lesson.title}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </nav>
  )

  return (
    <>
      <button
        type="button"
        className="icon-button rail-trigger"
        onClick={() => setOpen(true)}
        aria-label="Open module navigation"
        aria-expanded={open}
      >
        <MenuIcon />
      </button>

      <aside className="rail" aria-label="Modules">
        {nav}
      </aside>

      {open ? (
        <div className="drawer-scrim" onClick={() => setOpen(false)}>
          <div
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Module navigation"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-head">
              <span className="drawer-title">Modules</span>
              <button
                type="button"
                className="icon-button"
                onClick={() => setOpen(false)}
                aria-label="Close module navigation"
                autoFocus
              >
                <CloseIcon />
              </button>
            </div>
            {nav}
          </div>
        </div>
      ) : null}
    </>
  )
}
