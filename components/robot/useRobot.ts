"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useLearningProgress } from "@/components/curriculum/useLearningProgress"
import {
  ROBOT_PROFILE_EVENT,
  ROBOT_PROFILE_KEY,
  createRobotProfile,
  parseRobotProfile,
  type RobotProfile,
} from "@/lib/robot/profile"
import {
  applyMilestoneRewards,
  evaluatePathMilestones,
  type PathRequirement,
} from "@/lib/robot/rules"

type StoredRead = { profile: RobotProfile } | null

function readStored(): StoredRead {
  try {
    const raw = window.localStorage.getItem(ROBOT_PROFILE_KEY)
    return { profile: parseRobotProfile(raw) }
  } catch {
    return null
  }
}

function writeStored(profile: RobotProfile): boolean {
  try {
    window.localStorage.setItem(ROBOT_PROFILE_KEY, JSON.stringify(profile))
    window.dispatchEvent(new CustomEvent(ROBOT_PROFILE_EVENT))
    return true
  } catch {
    return false
  }
}

/*
 * Every change is a function replayed onto the freshest stored profile rather
 * than onto this tab's copy, which is what keeps two open tabs from
 * overwriting each other's fields. When storage refuses a write, the profile
 * keeps working in memory for the visit and `canPersist` reports it.
 */
export function useRobotProfile() {
  const [profile, setProfile] = useState<RobotProfile | null>(null)
  const [canPersist, setCanPersist] = useState(true)
  const memory = useRef<RobotProfile | null>(null)
  const persisting = useRef(true)

  useEffect(() => {
    const sync = () => {
      if (!persisting.current && memory.current) return
      const read = readStored()
      if (!read) {
        persisting.current = false
        setCanPersist(false)
      }
      const next = read?.profile ?? memory.current ?? createRobotProfile()
      memory.current = next
      setProfile(next)
    }
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener(ROBOT_PROFILE_EVENT, sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener(ROBOT_PROFILE_EVENT, sync)
    }
  }, [])

  const update = useCallback((change: (current: RobotProfile) => RobotProfile) => {
    const read = persisting.current ? readStored() : null
    const base = read?.profile ?? memory.current ?? createRobotProfile()
    const next = change(base)
    if (next === base) {
      if (memory.current !== base) {
        memory.current = base
        setProfile(base)
      }
      return
    }
    memory.current = next
    setProfile(next)
    if (persisting.current && !writeStored(next)) {
      persisting.current = false
      setCanPersist(false)
    }
  }, [])

  const remove = useCallback(() => {
    const fresh = createRobotProfile()
    memory.current = fresh
    setProfile(fresh)
    if (!persisting.current) return
    try {
      window.localStorage.removeItem(ROBOT_PROFILE_KEY)
      window.dispatchEvent(new CustomEvent(ROBOT_PROFILE_EVENT))
    } catch {
      persisting.current = false
      setCanPersist(false)
    }
  }, [])

  return { profile, update, remove, canPersist }
}

/** Profile plus lesson progress, with earned milestone rewards applied as progress changes. */
export function useRobot(requirements: PathRequirement[]) {
  const robot = useRobotProfile()
  const { progress } = useLearningProgress()
  const { update } = robot
  const loaded = robot.profile !== null

  const milestones = useMemo(
    () => (progress ? evaluatePathMilestones(requirements, progress) : []),
    [progress, requirements],
  )

  useEffect(() => {
    if (!loaded || !progress) return
    if (!milestones.some((milestone) => milestone.complete)) return
    update((current) => applyMilestoneRewards(current, milestones))
  }, [loaded, progress, milestones, update])

  return { ...robot, progress, milestones }
}
