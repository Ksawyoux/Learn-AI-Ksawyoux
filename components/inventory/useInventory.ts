"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useLearningProgress } from "@/components/curriculum/useLearningProgress"
import {
  INVENTORY_KEY,
  createEmptyInventory,
  mergeInventories,
  parseInventory,
  reconcileInventory,
  type InventoryStore,
} from "@/lib/inventory/store"
import type { InventoryEntry } from "@/lib/inventory/types"

const UPDATE_EVENT = "learn-ai:inventory-updated"

function readInventory(): { store: InventoryStore; writable: boolean } {
  try {
    return parseInventory(window.localStorage.getItem(INVENTORY_KEY))
  } catch {
    return { store: createEmptyInventory(), writable: false }
  }
}

/**
 * Read-modify-write against whatever is saved now, so a record another tab
 * added between our read and this write survives.
 */
function writeInventory(next: InventoryStore): { store: InventoryStore; saved: boolean } {
  const saved = readInventory()
  if (!saved.writable) return { store: next, saved: false }
  const merged = mergeInventories(saved.store, next)
  try {
    window.localStorage.setItem(INVENTORY_KEY, JSON.stringify(merged))
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT))
    return { store: merged, saved: true }
  } catch {
    return { store: merged, saved: false }
  }
}

/**
 * The learner's collection, kept in step with lesson progress.
 *
 * Whenever both stores are loaded, every explored lesson in `entries` is
 * reconciled into the inventory. That one path covers a fresh milestone, a
 * learner whose progress predates the inventory, and a collection write that
 * was interrupted last time: all of them are "explored but not collected".
 *
 * `live` is the lesson whose milestone may be set on this page; see
 * `reconcileInventory`.
 */
export function useInventory(entries: InventoryEntry[], live?: string) {
  const learning = useLearningProgress()
  const [inventory, setInventory] = useState<InventoryStore | null>(null)
  const [canPersist, setCanPersist] = useState(true)
  const [added, setAdded] = useState<string[]>([])
  const inventoryRef = useRef<InventoryStore | null>(null)
  /* A milestone set at or after this moment was set on this page. */
  const [loadedAt] = useState(() => new Date().toISOString())

  useEffect(() => {
    const sync = () => {
      const { store, writable } = readInventory()
      inventoryRef.current = inventoryRef.current
        ? mergeInventories(store, inventoryRef.current)
        : store
      if (!writable) setCanPersist(false)
      setInventory(inventoryRef.current)
    }
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener(UPDATE_EVENT, sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener(UPDATE_EVENT, sync)
    }
  }, [])

  const update = useCallback((change: (current: InventoryStore) => InventoryStore) => {
    const current = inventoryRef.current ?? readInventory().store
    const next = change(current)
    if (next === current) return
    const { store, saved } = writeInventory(next)
    inventoryRef.current = store
    setInventory(store)
    setCanPersist(saved)
  }, [])

  const { progress } = learning
  useEffect(() => {
    if (!progress || !inventory) return
    const result = reconcileInventory(
      inventory,
      progress,
      entries,
      live ? { lessonId: live, since: loadedAt } : undefined,
    )
    if (result.added.length === 0 && result.store === inventory) return
    update(() => result.store)
    if (result.added.length > 0) setAdded((current) => [...current, ...result.added])
  }, [progress, inventory, entries, live, loadedAt, update])

  return {
    inventory,
    progress,
    updateProgress: learning.update,
    update,
    /** Items this page load added, in the order they were collected. */
    added,
    /** When this page loaded; milestones set since then were set here. */
    loadedAt,
    canPersist: canPersist && learning.canPersist,
  }
}
