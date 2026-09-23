import { describe, expect, it } from "vitest"
import {
  createEmptyProgress,
  markLessonExplored,
  recordLessonVisit,
  parseStoredProgress,
  recommendLesson,
  unmarkLessonExplored,
} from "@/lib/progress"

describe("learning progress", () => {
  it("records visits without claiming the lesson was explored", () => {
    const progress = recordLessonVisit(createEmptyProgress(), "first-lesson", "2026-09-22T10:00:00.000Z")

    expect(progress.lastVisitedLessonId).toBe("first-lesson")
    expect(progress.lessons["first-lesson"]).toEqual({
      startedAt: "2026-09-22T10:00:00.000Z",
      lastVisitedAt: "2026-09-22T10:00:00.000Z",
    })
  })

  it("marks and reverses an explored milestone without losing visit history", () => {
    const visited = recordLessonVisit(createEmptyProgress(), "first-lesson", "2026-09-22T10:00:00.000Z")
    const explored = markLessonExplored(visited, "first-lesson", "2026-09-22T10:05:00.000Z")
    const undone = unmarkLessonExplored(explored, "first-lesson")

    expect(explored.lessons["first-lesson"]?.exploredAt).toBe("2026-09-22T10:05:00.000Z")
    expect(undone.lessons["first-lesson"]).toEqual({
      startedAt: "2026-09-22T10:00:00.000Z",
      lastVisitedAt: "2026-09-22T10:05:00.000Z",
    })
  })

  it("migrates valid v1 completion records and ignores malformed entries", () => {
    const parsed = parseStoredProgress(
      JSON.stringify({
        version: 1,
        lessons: {
          complete: { status: "complete", completedAt: "2026-09-20T12:00:00.000Z" },
          malformed: { status: "complete", completedAt: "not-a-date" },
        },
      }),
    )

    expect(parsed.lessons.complete?.exploredAt).toBe("2026-09-20T12:00:00.000Z")
    expect(parsed.lessons.malformed).toBeUndefined()
  })

  it("recommends a visited unfinished lesson before the earliest unexplored lesson", () => {
    const visited = recordLessonVisit(createEmptyProgress(), "second", "2026-09-22T10:00:00.000Z")

    expect(recommendLesson(["first", "second", "third"], visited)).toBe("second")
    expect(recommendLesson(["first", "second", "third"], createEmptyProgress())).toBe("first")
  })

  it("returns the first lesson for review once every lesson is explored", () => {
    const one = markLessonExplored(createEmptyProgress(), "first", "2026-09-22T10:00:00.000Z")
    const all = markLessonExplored(one, "second", "2026-09-22T10:01:00.000Z")

    expect(recommendLesson(["first", "second"], all)).toBe("first")
  })
})
