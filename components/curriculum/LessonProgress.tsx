"use client"

import { useEffect } from "react"
import { CheckIcon } from "@/components/ui/Icon"
import { markLessonExplored, recordLessonVisit, unmarkLessonExplored } from "@/lib/progress"
import { useLearningProgress } from "./useLearningProgress"

export function LessonProgress({ lessonId }: { lessonId: string }) {
  const { progress, update, canPersist } = useLearningProgress()

  useEffect(() => {
    update((current) => recordLessonVisit(current, lessonId))
  }, [lessonId, update])

  if (!progress) {
    return <div className="lesson-progress-control" aria-hidden="true" />
  }

  const explored = Boolean(progress.lessons[lessonId]?.exploredAt)

  return (
    <section className="lesson-progress-control" aria-label="Lesson progress">
      <div>
        <p className="lesson-progress-label">Adventure progress</p>
        <p className="lesson-progress-copy">
          {explored ? "Explored" : "Mark this lesson when you have read and practiced it."}
        </p>
      </div>
      {explored ? (
        <button
          className="lesson-progress-done"
          type="button"
          onClick={() => update((current) => unmarkLessonExplored(current, lessonId))}
          aria-label="Undo explored milestone"
        >
          <CheckIcon size={16} />
          Explored
        </button>
      ) : (
        <button
          className="button button-primary"
          type="button"
          onClick={() => update((current) => markLessonExplored(current, lessonId))}
        >
          Mark as explored
        </button>
      )}
      {!canPersist ? (
        <p className="lesson-progress-warning" role="status">
          Progress is available for this visit but cannot be saved in this browser.
        </p>
      ) : null}
    </section>
  )
}
