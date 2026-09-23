"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  LEGACY_PROGRESS_KEY,
  PROGRESS_KEY,
  createEmptyProgress,
  parseStoredProgress,
  type LearningProgress,
} from "@/lib/progress"

const UPDATE_EVENT = "learn-ai:progress-updated"

function readProgress(): LearningProgress {
  try {
    const current = window.localStorage.getItem(PROGRESS_KEY)
    if (current) return parseStoredProgress(current)
    return parseStoredProgress(window.localStorage.getItem(LEGACY_PROGRESS_KEY))
  } catch {
    return createEmptyProgress()
  }
}

function writeProgress(progress: LearningProgress): boolean {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT))
    return true
  } catch {
    return false
  }
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress | null>(null)
  const [canPersist, setCanPersist] = useState(true)
  const progressRef = useRef<LearningProgress | null>(null)

  useEffect(() => {
    const sync = () => {
      const next = readProgress()
      progressRef.current = next
      setProgress(next)
    }
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener(UPDATE_EVENT, sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener(UPDATE_EVENT, sync)
    }
  }, [])

  const update = useCallback((change: (current: LearningProgress) => LearningProgress) => {
    const next = change(progressRef.current ?? readProgress())
    progressRef.current = next
    setProgress(next)
    setCanPersist(writeProgress(next))
  }, [])

  return { progress, update, canPersist }
}
