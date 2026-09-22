"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { MISSIONS } from "@/lib/missions/catalog"
import {
  MISSIONS_EVENT,
  MISSIONS_KEY,
  createStore,
  parseStore,
  recordFor,
  type MissionRecord,
  type MissionStore,
} from "@/lib/missions/store"
import type { Mission } from "@/lib/missions/types"

function readStore(): MissionStore | null {
  try {
    return parseStore(window.localStorage.getItem(MISSIONS_KEY), MISSIONS)
  } catch {
    return null
  }
}

function writeStore(store: MissionStore): boolean {
  try {
    window.localStorage.setItem(MISSIONS_KEY, JSON.stringify(store))
    window.dispatchEvent(new CustomEvent(MISSIONS_EVENT))
    return true
  } catch {
    return false
  }
}

/*
 * Two tabs editing the same attempt is the one case that must not be merged
 * silently: their answers can be individually valid and jointly incoherent.
 * Anything else (another mission, a reward, a new attempt started while this
 * tab had none) is simply adopted.
 */
function conflicts(local: MissionRecord | null, stored: MissionRecord): boolean {
  const mine = local?.attempt
  if (!mine || mine.result) return false
  return stored.attempt?.id !== mine.id || stored.attempt.seq !== mine.seq
}

export type MissionConflict = { saved: MissionRecord }

export function useMissionRecord(mission: Mission) {
  const [record, setRecord] = useState<MissionRecord | null>(null)
  const [canPersist, setCanPersist] = useState(true)
  const [conflict, setConflict] = useState<MissionConflict | null>(null)
  const local = useRef<MissionRecord | null>(null)
  const memory = useRef<MissionStore>(createStore())
  const persisting = useRef(true)

  const adopt = useCallback((next: MissionRecord) => {
    local.current = next
    setRecord(next)
  }, [])

  const currentStore = useCallback((): MissionStore => {
    if (!persisting.current) return memory.current
    const store = readStore()
    if (store) return store
    persisting.current = false
    setCanPersist(false)
    return memory.current
  }, [])

  const save = useCallback(
    (store: MissionStore) => {
      memory.current = store
      if (persisting.current && !writeStore(store)) {
        persisting.current = false
        setCanPersist(false)
      }
    },
    [],
  )

  useEffect(() => {
    const initial = currentStore()
    memory.current = initial
    adopt(recordFor(initial, mission))

    const sync = () => {
      if (!persisting.current) return
      const store = readStore()
      if (!store) return
      const stored = recordFor(store, mission)
      if (conflicts(local.current, stored)) setConflict({ saved: stored })
      else adopt(stored)
    }
    window.addEventListener("storage", sync)
    window.addEventListener(MISSIONS_EVENT, sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener(MISSIONS_EVENT, sync)
    }
  }, [mission, adopt, currentStore])

  const update = useCallback(
    (change: (current: MissionRecord) => MissionRecord) => {
      const store = currentStore()
      const stored = recordFor(store, mission)
      if (persisting.current && conflicts(local.current, stored)) {
        setConflict({ saved: stored })
        return
      }
      const next = change(stored)
      if (next === stored) {
        if (local.current !== stored) adopt(stored)
        return
      }
      adopt(next)
      save({ ...store, missions: { ...store.missions, [mission.id]: next } })
    },
    [mission, adopt, currentStore, save],
  )

  const resolveConflict = useCallback(
    (keep: "saved" | "mine") => {
      const store = currentStore()
      const stored = recordFor(store, mission)
      const mine = local.current
      setConflict(null)
      if (keep === "saved" || !mine) {
        adopt(stored)
        return
      }
      const seq = Math.max(stored.attempt?.seq ?? 0, mine.attempt?.seq ?? 0) + 1
      const next: MissionRecord = {
        ...stored,
        attempt: mine.attempt ? { ...mine.attempt, seq } : stored.attempt,
        assistedVariants: [...new Set([...stored.assistedVariants, ...mine.assistedVariants])],
      }
      adopt(next)
      save({ ...store, missions: { ...store.missions, [mission.id]: next } })
    },
    [mission, adopt, currentStore, save],
  )

  return { record, update, canPersist, conflict, resolveConflict }
}

/** Read-only view of every mission's record, for the index page. */
export function useMissionStore() {
  const [store, setStore] = useState<MissionStore | null>(null)
  useEffect(() => {
    const sync = () => setStore(readStore() ?? createStore())
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener(MISSIONS_EVENT, sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener(MISSIONS_EVENT, sync)
    }
  }, [])
  return store
}
