import { describe, expect, it } from "vitest"
import { createEmptyProgress, markLessonExplored, unmarkLessonExplored } from "@/lib/progress"
import {
  clearNotices,
  createEmptyInventory,
  itemStatus,
  markItemSeen,
  mergeInventories,
  parseInventory,
  reconcileInventory,
} from "@/lib/inventory/store"
import type { InventoryEntry } from "@/lib/inventory/types"

const entry = (lessonId: string, overrides: Partial<InventoryEntry> = {}): InventoryEntry => ({
  id: `lesson:${lessonId}:reusable`,
  lessonId,
  title: `${lessonId} asset`,
  type: "checklist",
  typeLabel: "Checklist",
  lessonTitle: lessonId,
  path: "orientation",
  revision: "rev-1",
  ...overrides,
})

const A = entry("first-lesson")
const B = entry("second-lesson")
const T1 = "2026-09-20T10:00:00.000Z"
const T2 = "2026-09-22T10:00:00.000Z"

describe("reconcileInventory", () => {
  it("adds exactly the explored lessons, once, with the explored time as the collection date", () => {
    const progress = markLessonExplored(createEmptyProgress(), A.lessonId, T1)
    const first = reconcileInventory(createEmptyInventory(), progress, [A, B])

    expect(first.added).toEqual([A.id])
    expect(first.store.items[A.id]).toMatchObject({ lessonId: A.lessonId, title: A.title, collectedAt: T1 })
    expect(first.store.items[B.id]).toBeUndefined()

    const second = reconcileInventory(first.store, progress, [A, B])
    expect(second.added).toEqual([])
    expect(second.store).toBe(first.store)
  })

  it("does not collect a lesson that was only visited", () => {
    const visited = { version: 2 as const, lessons: { [A.lessonId]: { startedAt: T1, lastVisitedAt: T1 } } }
    expect(reconcileInventory(createEmptyInventory(), visited, [A]).added).toEqual([])
  })

  it("keeps the item when the milestone is undone, and keeps the earliest date when it is set again", () => {
    const explored = markLessonExplored(createEmptyProgress(), A.lessonId, T1)
    const collected = reconcileInventory(createEmptyInventory(), explored, [A]).store

    const undone = reconcileInventory(collected, unmarkLessonExplored(explored, A.lessonId), [A])
    expect(undone.store.items[A.id]?.collectedAt).toBe(T1)

    const again = reconcileInventory(undone.store, markLessonExplored(explored, A.lessonId, T2), [A])
    expect(again.added).toEqual([])
    expect(again.store.items[A.id]?.collectedAt).toBe(T1)
  })

  it("flags backfilled items for the summary but not the lesson collected live on this page", () => {
    let progress = markLessonExplored(createEmptyProgress(), A.lessonId, T1)
    progress = markLessonExplored(progress, B.lessonId, T2)
    const { store } = reconcileInventory(createEmptyInventory(), progress, [A, B], {
      lessonId: B.lessonId,
      since: T2,
    })

    expect(store.items[A.id]?.pendingNotice).toBe(true)
    expect(store.items[B.id]?.pendingNotice).toBeUndefined()
    expect(Object.values(clearNotices(store).items).some((item) => item.pendingNotice)).toBe(false)
  })

  it("treats an older milestone found on its own lesson page as backfill", () => {
    const progress = markLessonExplored(createEmptyProgress(), A.lessonId, T1)
    const { store } = reconcileInventory(createEmptyInventory(), progress, [A], {
      lessonId: A.lessonId,
      since: T2,
    })
    expect(store.items[A.id]?.pendingNotice).toBe(true)
  })

  it("updates saved titles and types without creating a duplicate", () => {
    const progress = markLessonExplored(createEmptyProgress(), A.lessonId, T1)
    const collected = reconcileInventory(createEmptyInventory(), progress, [A]).store
    const renamed = entry(A.lessonId, { title: "Renamed", type: "rubric" })
    const result = reconcileInventory(collected, progress, [renamed])

    expect(result.added).toEqual([])
    expect(Object.keys(result.store.items)).toEqual([A.id])
    expect(result.store.items[A.id]).toMatchObject({ title: "Renamed", type: "rubric" })
  })

  it("ignores progress for lessons that are not in the catalog", () => {
    const progress = markLessonExplored(createEmptyProgress(), "retired-lesson", T1)
    expect(reconcileInventory(createEmptyInventory(), progress, [A]).added).toEqual([])
  })
})

describe("parseInventory", () => {
  it("tolerates missing, corrupt, and unrelated data", () => {
    for (const raw of [null, "", "not json", "[]", '{"version":1}', '{"items":{}}']) {
      expect(parseInventory(raw)).toEqual({ store: createEmptyInventory(), writable: true })
    }
  })

  it("leaves a newer schema untouched rather than overwriting it", () => {
    expect(parseInventory('{"version":2,"items":{}}').writable).toBe(false)
  })

  it("drops malformed items and keeps valid ones, including retired lessons", () => {
    const raw = JSON.stringify({
      version: 1,
      items: {
        [A.id]: { lessonId: A.lessonId, title: "A", type: "checklist", collectedAt: T1, lastSeenRevision: "r" },
        "lesson:gone:reusable": { lessonId: "gone", title: "Gone", type: "config", collectedAt: "garbage" },
        "lesson:mismatch:reusable": { lessonId: "other", title: "X", type: "config" },
        [B.id]: { lessonId: B.lessonId, title: 7, type: "checklist" },
      },
    })
    const { store } = parseInventory(raw)

    expect(Object.keys(store.items).sort()).toEqual([A.id, "lesson:gone:reusable"])
    expect(store.items[A.id]).toEqual({
      lessonId: A.lessonId,
      title: "A",
      type: "checklist",
      collectedAt: T1,
      lastSeenRevision: "r",
    })
    expect(store.items["lesson:gone:reusable"]?.collectedAt).toBeUndefined()
  })
})

describe("mergeInventories", () => {
  it("keeps records from both tabs and the earliest collection date", () => {
    const saved = {
      version: 1 as const,
      items: {
        [A.id]: { lessonId: A.lessonId, title: "A", type: "checklist", collectedAt: T1 },
      },
    }
    const mine = {
      version: 1 as const,
      items: {
        [A.id]: { lessonId: A.lessonId, title: "A", type: "checklist", collectedAt: T2, lastSeenRevision: "r" },
        [B.id]: { lessonId: B.lessonId, title: "B", type: "checklist", collectedAt: T2 },
      },
    }
    const merged = mergeInventories(saved, mine)

    expect(Object.keys(merged.items).sort()).toEqual([A.id, B.id].sort())
    expect(merged.items[A.id]).toMatchObject({ collectedAt: T1, lastSeenRevision: "r" })
  })

  it("keeps the most recent view regardless of which tab holds it", () => {
    const base = { lessonId: A.lessonId, title: "A", type: "checklist" }
    const stale = { ...base, lastSeenRevision: "r1", seenAt: T1 }
    const fresh = { ...base, lastSeenRevision: "r2", seenAt: T2 }

    const staleTabWrites = mergeInventories({ version: 1, items: { [A.id]: fresh } }, { version: 1, items: { [A.id]: stale } })
    expect(staleTabWrites.items[A.id]).toMatchObject({ lastSeenRevision: "r2", seenAt: T2 })

    const freshTabWrites = mergeInventories({ version: 1, items: { [A.id]: stale } }, { version: 1, items: { [A.id]: fresh } })
    expect(freshTabWrites.items[A.id]).toMatchObject({ lastSeenRevision: "r2", seenAt: T2 })
  })

  it("keeps a notice dismissed once any tab has shown it", () => {
    const pending = { lessonId: A.lessonId, title: "A", type: "checklist", pendingNotice: true }
    const shown = { lessonId: A.lessonId, title: "A", type: "checklist" }
    const merged = mergeInventories({ version: 1, items: { [A.id]: shown } }, { version: 1, items: { [A.id]: pending } })
    expect(merged.items[A.id]?.pendingNotice).toBeUndefined()
  })
})

describe("item status", () => {
  it("moves from new to current when opened, and to updated when the content changes", () => {
    const progress = markLessonExplored(createEmptyProgress(), A.lessonId, T1)
    const store = reconcileInventory(createEmptyInventory(), progress, [A]).store
    expect(itemStatus(store.items[A.id]!, "rev-1")).toBe("new")

    const seen = markItemSeen(store, A.id, "rev-1")
    expect(itemStatus(seen.items[A.id]!, "rev-1")).toBe("current")
    expect(itemStatus(seen.items[A.id]!, "rev-2")).toBe("updated")
    expect(markItemSeen(seen, A.id, "rev-1")).toBe(seen)
    expect(markItemSeen(seen, "lesson:missing:reusable", "rev-1")).toBe(seen)
  })
})
