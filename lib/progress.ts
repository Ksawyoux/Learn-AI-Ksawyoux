export const PROGRESS_KEY = "learn-ai:progress:v2"
export const LEGACY_PROGRESS_KEY = "learn-ai:progress:v1"

export type LessonMilestone = {
  startedAt?: string
  lastVisitedAt?: string
  exploredAt?: string
}

export type LearningProgress = {
  version: 2
  lessons: Record<string, LessonMilestone>
  lastVisitedLessonId?: string
  map?: {
    selectedPath?: string
    selectedLessonId?: string
    view?: "map" | "list"
  }
}

export function createEmptyProgress(): LearningProgress {
  return { version: 2, lessons: {} }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
}

function sanitizeLesson(value: unknown): LessonMilestone | null {
  if (!isRecord(value)) return null
  const lesson: LessonMilestone = {}
  if (validDate(value.startedAt)) lesson.startedAt = value.startedAt
  if (validDate(value.lastVisitedAt)) lesson.lastVisitedAt = value.lastVisitedAt
  if (validDate(value.exploredAt)) lesson.exploredAt = value.exploredAt
  return Object.keys(lesson).length > 0 ? lesson : null
}

export function parseStoredProgress(raw: string | null): LearningProgress {
  if (!raw) return createEmptyProgress()

  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value) || !isRecord(value.lessons)) return createEmptyProgress()

    if (value.version === 1) {
      const migrated = createEmptyProgress()
      for (const [lessonId, entry] of Object.entries(value.lessons)) {
        if (
          isRecord(entry) &&
          entry.status === "complete" &&
          validDate(entry.completedAt)
        ) {
          migrated.lessons[lessonId] = {
            startedAt: entry.completedAt,
            lastVisitedAt: entry.completedAt,
            exploredAt: entry.completedAt,
          }
        }
      }
      return migrated
    }

    if (value.version !== 2) return createEmptyProgress()

    const lessons: Record<string, LessonMilestone> = {}
    for (const [lessonId, entry] of Object.entries(value.lessons)) {
      const lesson = sanitizeLesson(entry)
      if (lesson) lessons[lessonId] = lesson
    }

    const progress: LearningProgress = { version: 2, lessons }
    if (typeof value.lastVisitedLessonId === "string") {
      progress.lastVisitedLessonId = value.lastVisitedLessonId
    }
    if (isRecord(value.map)) {
      const map: LearningProgress["map"] = {}
      if (typeof value.map.selectedPath === "string") map.selectedPath = value.map.selectedPath
      if (typeof value.map.selectedLessonId === "string") {
        map.selectedLessonId = value.map.selectedLessonId
      }
      if (value.map.view === "map" || value.map.view === "list") map.view = value.map.view
      if (Object.keys(map).length > 0) progress.map = map
    }
    return progress
  } catch {
    return createEmptyProgress()
  }
}

export function recordLessonVisit(
  progress: LearningProgress,
  lessonId: string,
  at = new Date().toISOString(),
): LearningProgress {
  const existing = progress.lessons[lessonId] ?? {}
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        ...existing,
        startedAt: existing.startedAt ?? at,
        lastVisitedAt: at,
      },
    },
    lastVisitedLessonId: lessonId,
  }
}

export function markLessonExplored(
  progress: LearningProgress,
  lessonId: string,
  at = new Date().toISOString(),
): LearningProgress {
  const visited = recordLessonVisit(progress, lessonId, at)
  return {
    ...visited,
    lessons: {
      ...visited.lessons,
      [lessonId]: { ...visited.lessons[lessonId], exploredAt: at },
    },
  }
}

export function unmarkLessonExplored(
  progress: LearningProgress,
  lessonId: string,
): LearningProgress {
  const existing = progress.lessons[lessonId]
  if (!existing) return progress
  const { exploredAt: _exploredAt, ...remaining } = existing
  return { ...progress, lessons: { ...progress.lessons, [lessonId]: remaining } }
}

export function recommendLesson(
  lessonIds: string[],
  progress: LearningProgress,
): string | undefined {
  if (lessonIds.length === 0) return undefined
  const last = progress.lastVisitedLessonId
  if (last && lessonIds.includes(last) && !progress.lessons[last]?.exploredAt) return last
  return lessonIds.find((id) => !progress.lessons[id]?.exploredAt) ?? lessonIds[0]
}
