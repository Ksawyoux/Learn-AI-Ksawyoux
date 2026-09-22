"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import type { LessonPath } from "@/lib/content/types"
import { recommendLesson } from "@/lib/progress"
import { CheckIcon, ChevronRightIcon } from "@/components/ui/Icon"
import { useLearningProgress } from "./useLearningProgress"

export type AdventureLesson = {
  id: string
  title: string
  summary: string
  href: string
  durationMinutes: number
  assetLabel: string
  prerequisites?: Array<{ title: string; href: string }>
}

export type AdventurePath = {
  id: LessonPath
  label: string
  worldName: string
  blurb: string
  hours: number
  lessons: AdventureLesson[]
}

function Landmark({ path }: { path: LessonPath }) {
  if (path === "orientation") {
    return (
      <svg viewBox="0 0 240 150" role="img" aria-label="Basecamp among mountain peaks">
        <path className="landmark-haze" d="M2 126 58 48l34 44 38-64 58 98Z" />
        <path className="landmark-line" d="m54 126 34-52 34 52m-51 0h102l-31-47-30 47" />
        <path className="landmark-accent" d="m93 126 25-40 25 40Zm22-34v34" />
        <path className="landmark-line" d="M25 126h190" />
      </svg>
    )
  }
  if (path === "ai-user") {
    return (
      <svg viewBox="0 0 240 150" role="img" aria-label="Observatory reading signals from the sky">
        <path className="landmark-haze" d="M22 129h196L176 75l-38 27-31-58-33 58-26-26Z" />
        <circle className="landmark-accent" cx="174" cy="35" r="8" />
        <path className="landmark-line" d="M42 129h157M92 129v-34h45v34m-36-34a19 19 0 0 1 27-25" />
        <path className="landmark-accent" d="m126 72 34-34 14 14-35 34Zm19-20 20 20" />
        <path className="landmark-line" d="m177 48 21-12m-18 26 27 2" />
      </svg>
    )
  }
  if (path === "ai-operator") {
    return (
      <svg viewBox="0 0 240 150" role="img" aria-label="Workshop filled with tools and mechanisms">
        <path className="landmark-haze" d="M19 129V78l37 18V65l43 22v42Zm92 0V53h84v76Z" />
        <path className="landmark-line" d="M20 129h199M43 129V91l44 22v16m31 0V65h66v64m-49-43h31m-31 19h31" />
        <circle className="landmark-accent" cx="92" cy="64" r="21" />
        <path className="landmark-line" d="M92 31v12m0 42v13M59 64h12m42 0h13M69 41l9 9m28 28 9 9m0-46-9 9M78 78l-9 9" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label="Systems citadel connected by signal bridges">
      <path className="landmark-haze" d="M19 129V85h35V58h34v71Zm82 0V43h38v34h41v52Zm91 0V68h30v61Z" />
      <path className="landmark-line" d="M18 129h207M30 129V91h35v38m47 0V53h21v76m18 0V86h21v43m30 0V78h13v51" />
      <circle className="landmark-accent" cx="122" cy="28" r="7" />
      <path className="landmark-accent" d="M65 74 118 30m12 3 70 50M66 89l48 20m26-1 57-14" />
    </svg>
  )
}

export function AdventureMap({ paths }: { paths: AdventurePath[] }) {
  const { progress, update, canPersist } = useLearningProgress()
  const [pathId, setPathId] = useState<LessonPath>(paths[0]?.id ?? "orientation")
  const [lessonId, setLessonId] = useState(paths[0]?.lessons[0]?.id ?? "")
  const [view, setView] = useState<"map" | "list">("map")

  useEffect(() => {
    if (!progress) return
    const hashPathId = window.location.hash.startsWith("#path-")
      ? window.location.hash.slice("#path-".length)
      : ""
    const hashPath = paths.find((path) => path.id === hashPathId)
    const storedPath = paths.find((path) => path.id === progress.map?.selectedPath)
    const allIds = paths.flatMap((path) => path.lessons.map((lesson) => lesson.id))
    const recommended = recommendLesson(allIds, progress)
    const recommendedPath = paths.find((path) =>
      path.lessons.some((lesson) => lesson.id === recommended),
    )
    const nextPath = hashPath ?? storedPath ?? recommendedPath ?? paths[0]
    if (!nextPath) return
    setPathId(nextPath.id)
    setView(progress.map?.view ?? "map")
    const selected = nextPath.lessons.find(
      (lesson) => lesson.id === progress.map?.selectedLessonId,
    ) ?? nextPath.lessons.find((lesson) => lesson.id === recommended)
    setLessonId(selected?.id ?? nextPath.lessons[0]?.id ?? "")
  }, [paths, progress])

  const activePath = paths.find((path) => path.id === pathId) ?? paths[0]
  const selectedLesson = useMemo(
    () => activePath?.lessons.find((lesson) => lesson.id === lessonId) ?? activePath?.lessons[0],
    [activePath, lessonId],
  )
  const exploredCount = progress
    ? paths.flatMap((path) => path.lessons).filter((lesson) => progress.lessons[lesson.id]?.exploredAt)
        .length
    : null
  const total = paths.reduce((sum, path) => sum + path.lessons.length, 0)

  function selectPath(path: AdventurePath) {
    const nextLessonId = path.lessons[0]?.id ?? ""
    setPathId(path.id)
    setLessonId(nextLessonId)
    window.history.replaceState(null, "", `#path-${path.id}`)
    update((current) => ({
      ...current,
      map: {
        ...current.map,
        selectedPath: path.id,
        selectedLessonId: nextLessonId,
        view,
      },
    }))
  }

  function selectLesson(nextLessonId: string) {
    setLessonId(nextLessonId)
    update((current) => ({
      ...current,
      map: {
        ...current.map,
        selectedPath: pathId,
        selectedLessonId: nextLessonId,
        view,
      },
    }))
  }

  function changeView(next: "map" | "list") {
    setView(next)
    update((current) => ({
      ...current,
      map: {
        ...current.map,
        selectedPath: pathId,
        selectedLessonId: lessonId,
        view: next,
      },
    }))
  }

  if (!activePath) return null

  return (
    <div className="adventure">
      <header className="adventure-head">
        <div>
          <p className="adventure-overline">Four regions · one working journey</p>
          <h1 className="adventure-title">Chart your way through agentic AI</h1>
          <p className="adventure-lede">
            Explore every lesson freely. Your trail records where you have been, while the work
            you build remains the real measure of progress.
          </p>
        </div>
        <div className="adventure-summary" aria-live="polite">
          <span className="adventure-summary-value">{exploredCount ?? "·"}/{total}</span>
          <span>lessons explored</span>
        </div>
      </header>

      <div className="adventure-toolbar">
        <div className="adventure-regions" role="tablist" aria-label="Adventure regions">
          {paths.map((path, index) => (
            <button
              id={`path-${path.id}`}
              className="adventure-region-tab"
              data-current={path.id === pathId}
              key={path.id}
              type="button"
              role="tab"
              aria-selected={path.id === pathId}
              onClick={() => selectPath(path)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{path.worldName}</strong>
              <small>{path.label}</small>
            </button>
          ))}
        </div>
        <div className="adventure-view-switch" aria-label="Curriculum view">
          <button type="button" data-current={view === "map"} aria-pressed={view === "map"} onClick={() => changeView("map")}>Map view</button>
          <button type="button" data-current={view === "list"} aria-pressed={view === "list"} onClick={() => changeView("list")}>List view</button>
        </div>
      </div>

      {view === "map" ? (
        <div className="adventure-stage">
          <section className="adventure-map" aria-labelledby={`region-${activePath.id}`}>
            <div className="adventure-landmark">
              <div>
                <p>{activePath.label}</p>
                <h2 id={`region-${activePath.id}`}>{activePath.worldName}</h2>
                <span>{activePath.lessons.length} missions · {activePath.hours}h</span>
              </div>
              <Landmark path={activePath.id} />
            </div>
            <p className="adventure-region-blurb">{activePath.blurb}</p>
            <ol className="adventure-trail">
              {activePath.lessons.map((lesson, index) => {
                const explored = Boolean(progress?.lessons[lesson.id]?.exploredAt)
                const visited = Boolean(progress?.lessons[lesson.id]?.startedAt)
                return (
                  <li key={lesson.id} data-side={index % 2 === 0 ? "left" : "right"}>
                    <button
                      type="button"
                      className="adventure-node"
                      data-selected={lesson.id === selectedLesson?.id}
                      data-state={explored ? "explored" : visited ? "visited" : "new"}
                      onClick={() => selectLesson(lesson.id)}
                      aria-pressed={lesson.id === selectedLesson?.id}
                      aria-label={`${lesson.title}, ${explored ? "explored" : visited ? "in progress" : "not started"}`}
                    >
                      <span className="adventure-node-marker">
                        {explored ? <CheckIcon size={14} /> : index + 1}
                      </span>
                      <span className="adventure-node-title">{lesson.title}</span>
                      <span className="adventure-node-state">
                        {explored ? "Explored" : visited ? "In progress" : "New"}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>

          {selectedLesson ? (
            <aside className="mission-panel" aria-label="Selected mission">
              <p className="mission-panel-label">Selected mission</p>
              <h2>{selectedLesson.title}</h2>
              <p className="mission-panel-summary">{selectedLesson.summary}</p>
              <dl>
                <div><dt>Time</dt><dd>{selectedLesson.durationMinutes} min</dd></div>
                <div><dt>You keep</dt><dd>{selectedLesson.assetLabel}</dd></div>
                <div>
                  <dt>Recommended</dt>
                  <dd className="mission-panel-prereqs">
                    {selectedLesson.prerequisites?.length ? selectedLesson.prerequisites.map(
                      (prerequisite, index) => (
                        <span key={prerequisite.href}>
                          {index > 0 ? ", " : null}
                          <Link href={prerequisite.href}>{prerequisite.title}</Link>
                        </span>
                      ),
                    ) : "No prerequisites"}
                  </dd>
                </div>
                <div>
                  <dt>Trail state</dt>
                  <dd>{progress?.lessons[selectedLesson.id]?.exploredAt ? "Explored" : progress?.lessons[selectedLesson.id]?.startedAt ? "In progress" : "New"}</dd>
                </div>
              </dl>
              <Link className="button button-primary mission-panel-action" href={selectedLesson.href}>
                {progress?.lessons[selectedLesson.id]?.exploredAt ? "Revisit lesson" : progress?.lessons[selectedLesson.id]?.startedAt ? "Continue lesson" : "Start lesson"}
                <ChevronRightIcon size={16} />
              </Link>
              <p className="mission-panel-note">Every lesson stays open. The trail recommends; it never locks.</p>
            </aside>
          ) : null}
        </div>
      ) : (
        <div className="adventure-list">
          {paths.map((path) => (
            <section key={path.id} aria-labelledby={`list-${path.id}`}>
              <header>
                <div><p>{path.worldName}</p><h2 id={`list-${path.id}`}>{path.label}</h2></div>
                <span>{path.lessons.length} lessons · {path.hours}h</span>
              </header>
              <ol>
                {path.lessons.map((lesson, index) => {
                  const explored = Boolean(progress?.lessons[lesson.id]?.exploredAt)
                  const visited = Boolean(progress?.lessons[lesson.id]?.startedAt)
                  const state = explored ? "Explored" : visited ? "In progress" : "New"
                  return (
                    <li key={lesson.id}>
                      <Link href={lesson.href}>
                        <span className="adventure-list-index">{explored ? <CheckIcon size={14} /> : index + 1}</span>
                        <span>
                          <strong>{lesson.title}</strong>
                          <small>{lesson.assetLabel} · {state}</small>
                        </span>
                        <span>{lesson.durationMinutes} min</span>
                        <ChevronRightIcon size={16} />
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}

      {canPersist ? (
        <p className="adventure-storage-note">Your trail is saved in this browser.</p>
      ) : (
        <p className="adventure-storage-note" role="status">Your trail works for this visit, but this browser cannot save it.</p>
      )}

      <noscript>
        <section className="adventure-noscript" aria-labelledby="all-lessons-heading">
          <h2 id="all-lessons-heading">All lessons</h2>
          <p>The illustrated map needs JavaScript. Every lesson remains available here.</p>
          {paths.map((path) => (
            <div key={path.id}>
              <h3>{path.label}</h3>
              <ol>
                {path.lessons.map((lesson) => (
                  <li key={lesson.id}><Link href={lesson.href}>{lesson.title}</Link></li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      </noscript>
    </div>
  )
}
