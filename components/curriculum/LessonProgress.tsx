"use client"

import Link from "next/link"
import { useEffect, useMemo, type ReactNode } from "react"
import { useInventory } from "@/components/inventory/useInventory"
import { CheckIcon } from "@/components/ui/Icon"
import type { InventoryEntry } from "@/lib/inventory/types"
import { markLessonExplored, recordLessonVisit, unmarkLessonExplored } from "@/lib/progress"

const NO_ENTRIES: InventoryEntry[] = []

/**
 * The lesson's explored milestone, and the inventory item it collects.
 *
 * Marking the lesson is the only thing that collects its asset: visiting,
 * scrolling, copying, or downloading never does. Undoing the milestone leaves
 * the item collected, and the copy here says so rather than implying the
 * item was taken back.
 */
export function LessonProgress({ lessonId, asset }: { lessonId: string; asset?: InventoryEntry }) {
  const entries = useMemo(() => (asset ? [asset] : NO_ENTRIES), [asset])
  const { progress, updateProgress, inventory, added, loadedAt, canPersist } = useInventory(
    entries,
    lessonId,
  )

  useEffect(() => {
    updateProgress((current) => recordLessonVisit(current, lessonId))
  }, [lessonId, updateProgress])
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

  const exploredAt = progress.lessons[lessonId]?.exploredAt
  const explored = Boolean(exploredAt)
  const item = asset ? inventory?.items[asset.id] : undefined
  const owned = Boolean(item)
  /*
   * "Added" only for the milestone that collected the item, set on this page.
   * A re-explore after Undo, or an older milestone reconciled on a visit,
   * says the item is already in the inventory instead.
   */
  const justAdded = Boolean(
    asset &&
      exploredAt &&
      added.includes(asset.id) &&
      item?.collectedAt === exploredAt &&
      Date.parse(exploredAt) >= Date.parse(loadedAt),
  )
  const itemHref = `/inventory/${lessonId}`

  let copy: ReactNode
  if (explored && asset && justAdded) {
    copy = (
      <>
        Lesson explored · <strong>{asset.title}</strong> added to your inventory.{" "}
        <Link href={itemHref}>View it</Link>
      </>
    )
  } else if (explored && owned && asset) {
    copy = (
      <>
        Explored. <strong>{asset.title}</strong> is <Link href={itemHref}>in your inventory</Link>.
      </>
    )
  } else if (explored) {
    copy = "Explored"
  } else if (owned && asset) {
    copy = (
      <>
        Not marked explored. <strong>{asset.title}</strong> stays{" "}
        <Link href={itemHref}>in your inventory</Link>.
      </>
    )
  } else if (asset) {
    copy = (
      <>
        Mark this lesson when you have read and practiced it. That adds{" "}
        <strong>{asset.title}</strong> to your inventory.
      </>
    )
  } else {
    copy = "Mark this lesson when you have read and practiced it."
  }
  const explored = Boolean(progress.lessons[lessonId]?.exploredAt)

  return (
    <section className="lesson-progress-control" aria-label="Lesson progress">
      <div>
        <p className="lesson-progress-label">Adventure progress</p>
        <p className="lesson-progress-copy" role="status" aria-live="polite">
          {copy}
        <p className="lesson-progress-copy">
          {explored ? "Explored" : "Mark this lesson when you have read and practiced it."}
        </p>
      </div>
      {explored ? (
        <button
          className="lesson-progress-done"
          type="button"
          onClick={() => updateProgress((current) => unmarkLessonExplored(current, lessonId))}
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
          onClick={() => updateProgress((current) => markLessonExplored(current, lessonId))}
          onClick={() => update((current) => markLessonExplored(current, lessonId))}
        >
          Mark as explored
        </button>
      )}
      {!canPersist ? (
        <p className="lesson-progress-warning" role="status">
          Progress and your inventory work for this visit but cannot be saved in this browser.
          Progress is available for this visit but cannot be saved in this browser.
        </p>
      ) : null}
    </section>
  )
}
