import type { LearningProgress } from "@/lib/progress"
import { inventoryAssetId, type InventoryEntry } from "./types"

export const INVENTORY_KEY = "learn-ai:inventory:v1"

/**
 * What the browser keeps about one collected asset. Title and type are
 * copies, held only so a record whose lesson has since been retired can
 * still say what it was.
 */
export type CollectedItem = {
  lessonId: string
  title: string
  type: string
  /** Earliest known explored time. Absent when the saved date was unreadable. */
  collectedAt?: string
  /** Content revision the learner last opened. Absent until first opened. */
  lastSeenRevision?: string
  /** Added by reconciliation and not yet summarised on the inventory page. */
  pendingNotice?: boolean
}

export type InventoryStore = {
  version: 1
  items: Record<string, CollectedItem>
}

export function createEmptyInventory(): InventoryStore {
  return { version: 1, items: {} }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
}

function parseItem(id: string, value: unknown): CollectedItem | null {
  if (!isRecord(value)) return null
  const { lessonId, title, type } = value
  if (typeof lessonId !== "string" || inventoryAssetId(lessonId) !== id) return null
  if (typeof title !== "string" || typeof type !== "string") return null
  const item: CollectedItem = { lessonId, title, type }
  if (validDate(value.collectedAt)) item.collectedAt = value.collectedAt
  if (typeof value.lastSeenRevision === "string") item.lastSeenRevision = value.lastSeenRevision
  if (value.pendingNotice === true) item.pendingNotice = true
  return item
}

/**
 * `writable: false` means the saved data belongs to a schema this build does
 * not understand. It is left untouched rather than replaced by an empty store,
 * and reconciliation still works in memory from lesson progress.
 */
export function parseInventory(raw: string | null): { store: InventoryStore; writable: boolean } {
  if (!raw) return { store: createEmptyInventory(), writable: true }
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return { store: createEmptyInventory(), writable: true }
  }
  if (!isRecord(value)) return { store: createEmptyInventory(), writable: true }
  if (typeof value.version === "number" && value.version > 1) {
    return { store: createEmptyInventory(), writable: false }
  }
  if (value.version !== 1 || !isRecord(value.items)) {
    return { store: createEmptyInventory(), writable: true }
  }

  const items: Record<string, CollectedItem> = {}
  for (const [id, entry] of Object.entries(value.items)) {
    const item = parseItem(id, entry)
    if (item) items[id] = item
  }
  return { store: { version: 1, items }, writable: true }
}

function earliest(a?: string, b?: string): string | undefined {
  if (!a) return b
  if (!b) return a
  return Date.parse(a) <= Date.parse(b) ? a : b
}

/**
 * Adds every asset whose lesson is explored and not yet collected, and keeps
 * saved copies of titles and types current. Idempotent: a second pass over the
 * same inputs returns the same store with nothing added.
 *
 * Collection only ever adds. Undoing an explored milestone leaves the item in
 * place, because owning an asset records that the milestone happened, not
 * that the learner currently claims it.
 *
 * `live` names the lesson whose milestone the learner set on this page. Its
 * item is acknowledged there, so it is not repeated in the backfill summary.
 */
export function reconcileInventory(
  store: InventoryStore,
  progress: LearningProgress,
  entries: InventoryEntry[],
  live?: string,
): { store: InventoryStore; added: string[] } {
  const items = { ...store.items }
  const added: string[] = []
  let changed = false

  for (const entry of entries) {
    const existing = items[entry.id]
    const exploredAt = progress.lessons[entry.lessonId]?.exploredAt

    if (!existing) {
      if (!exploredAt) continue
      items[entry.id] = {
        lessonId: entry.lessonId,
        title: entry.title,
        type: entry.type,
        collectedAt: exploredAt,
        ...(entry.lessonId === live ? {} : { pendingNotice: true }),
      }
      added.push(entry.id)
      changed = true
      continue
    }

    const collectedAt = earliest(existing.collectedAt, exploredAt)
    if (
      existing.title !== entry.title ||
      existing.type !== entry.type ||
      existing.collectedAt !== collectedAt
    ) {
      items[entry.id] = { ...existing, title: entry.title, type: entry.type, collectedAt }
      changed = true
    }
  }

  return { store: changed ? { version: 1, items } : store, added }
}

export function markItemSeen(store: InventoryStore, id: string, revision: string): InventoryStore {
  const item = store.items[id]
  if (!item || (item.lastSeenRevision === revision && !item.pendingNotice)) return store
  const { pendingNotice: _pending, ...rest } = item
  return { ...store, items: { ...store.items, [id]: { ...rest, lastSeenRevision: revision } } }
}

export function clearNotices(store: InventoryStore): InventoryStore {
  if (!Object.values(store.items).some((item) => item.pendingNotice)) return store
  const items: Record<string, CollectedItem> = {}
  for (const [id, item] of Object.entries(store.items)) {
    const { pendingNotice: _pending, ...rest } = item
    items[id] = rest
  }
  return { version: 1, items }
}

/**
 * Combines this tab's store with whatever another tab saved meanwhile. No
 * record is lost, the earliest collection date wins, and a notice another
 * tab already showed stays dismissed.
 */
export function mergeInventories(saved: InventoryStore, mine: InventoryStore): InventoryStore {
  const items: Record<string, CollectedItem> = { ...saved.items }
  for (const [id, item] of Object.entries(mine.items)) {
    const other = saved.items[id]
    if (!other) {
      items[id] = item
      continue
    }
    const merged: CollectedItem = {
      lessonId: item.lessonId,
      title: item.title,
      type: item.type,
    }
    const collectedAt = earliest(other.collectedAt, item.collectedAt)
    if (collectedAt) merged.collectedAt = collectedAt
    const seen = item.lastSeenRevision ?? other.lastSeenRevision
    if (seen) merged.lastSeenRevision = seen
    if (item.pendingNotice && other.pendingNotice) merged.pendingNotice = true
    items[id] = merged
  }
  return { version: 1, items }
}

export type ItemStatus = "new" | "updated" | "current"

/** Collection status, kept apart from any notion of lesson mastery. */
export function itemStatus(item: CollectedItem, revision: string): ItemStatus {
  if (!item.lastSeenRevision) return "new"
  return item.lastSeenRevision === revision ? "current" : "updated"
}
