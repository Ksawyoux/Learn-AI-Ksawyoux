"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ChevronLeftIcon } from "@/components/ui/Icon"
import { itemStatus, markItemSeen } from "@/lib/inventory/store"
import type { InventoryEntry } from "@/lib/inventory/types"
import { markRestore, returnHref } from "./returnState"
import { useInventory } from "./useInventory"

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })

export function BackToInventory() {
  const [href, setHref] = useState("/inventory")
  useEffect(() => setHref(returnHref()), [])
  return (
    <Link className="inventory-back" href={href} onClick={markRestore}>
      <ChevronLeftIcon size={16} />
      Back to inventory
    </Link>
  )
}

/**
 * Collection status for one item. Opening a collected item records that the
 * learner has seen its current revision, which is what clears "New" and
 * "Updated since your last visit" in the list. The status shown on this visit
 * is the one from before that write, so an update is still announced here.
 */
export function InventoryItemStatus({ entry, lessonHref }: { entry: InventoryEntry; lessonHref: string }) {
  const entries = useMemo(() => [entry], [entry])
  const { inventory, progress, update, canPersist } = useInventory(entries)
  const [arrival, setArrival] = useState<ReturnType<typeof itemStatus> | null>(null)
  const item = inventory?.items[entry.id]

  useEffect(() => {
    if (!item || arrival) return
    setArrival(itemStatus(item, entry.revision))
    update((current) => markItemSeen(current, entry.id, entry.revision))
  }, [item, arrival, entry, update])

  if (!inventory || !progress) {
    return <div className="inventory-status" aria-hidden="true" />
  }

  const explored = Boolean(progress.lessons[entry.lessonId]?.exploredAt)

  return (
    <div className="inventory-status" role="status">
      {item ? (
        <>
          <p className="inventory-status-line">
            <strong>In your inventory</strong>
            {item.collectedAt
              ? ` · collected ${dateFormat.format(new Date(item.collectedAt))}`
              : " · collected from previous progress"}
          </p>
          {arrival === "updated" ? (
            <p className="inventory-muted">
              Updated since your last visit. Copies you downloaded earlier are unchanged; download again to get this
              version.
            </p>
          ) : null}
          {!explored ? (
            <p className="inventory-muted">
              The lesson is no longer marked explored. The item stays yours;{" "}
              <Link href={lessonHref}>the lesson</Link> shows your current progress.
            </p>
          ) : null}
        </>
      ) : (
        <p className="inventory-status-line">
          <strong>Not collected yet.</strong> Mark <Link href={lessonHref}>{entry.lessonTitle}</Link> as explored to
          add it to your inventory. You can still read, copy, and download it here.
        </p>
      )}
      {!canPersist ? (
        <p className="inventory-muted">This browser is not saving site data, so your inventory is kept for this visit only.</p>
      ) : null}
    </div>
  )
}
