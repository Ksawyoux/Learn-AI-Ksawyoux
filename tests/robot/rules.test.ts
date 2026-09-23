import { describe, expect, it } from "vitest"
import { createEmptyProgress, markLessonExplored, unmarkLessonExplored } from "@/lib/progress"
import { createRobotProfile } from "@/lib/robot/profile"
import {
  abilityEvidence,
  applyMilestoneRewards,
  evaluatePathMilestones,
  nextLessonForPath,
  pendingRewards,
  requirementsFromCourse,
  type RobotCourse,
} from "@/lib/robot/rules"

const course: RobotCourse = {
  paths: [
    {
      id: "orientation",
      label: "Orientation",
      lessons: [
        { id: "install", title: "Install", href: "/learn/orientation/install", capabilities: ["runs-terminal-agent"] },
        { id: "first-task", title: "First task", href: "/learn/orientation/first-task", capabilities: [] },
      ],
    },
    {
      id: "ai-operator",
      label: "AI Operator",
      lessons: [
        { id: "memory", title: "Memory", href: "/learn/ai-operator/memory", capabilities: ["persists-project-facts"] },
      ],
    },
  ],
}
const requirements = requirementsFromCourse(course)

function explore(...ids: string[]) {
  return ids.reduce((progress, id) => markLessonExplored(progress, id, "2026-09-22T10:00:00.000Z"), createEmptyProgress())
}

describe("milestones", () => {
  it("counts explored lessons and completes only a fully explored path", () => {
    const [orientation, operator] = evaluatePathMilestones(requirements, explore("install"))
    expect(orientation).toMatchObject({ explored: 1, total: 2, complete: false })
    expect(operator).toMatchObject({ explored: 0, total: 1, complete: false })
  })

  it("never completes an empty path", () => {
    const [empty] = evaluatePathMilestones([{ id: "ai-user", label: "AI User", lessonIds: [] }], createEmptyProgress())
    expect(empty.complete).toBe(false)
  })
})

describe("rewards", () => {
  it("awards a later region without requiring or granting earlier ones", () => {
    const milestones = evaluatePathMilestones(requirements, explore("memory"))
    const profile = applyMilestoneRewards(createRobotProfile(), milestones, "2026-09-22T10:00:00.000Z")
    expect(profile.ownedStages).toEqual(["prototype", "operator"])
    expect(profile.ownedUpgrades).toEqual(["memory-pack", "tool-arm", "permission-shell"])
    expect(profile.unlocks["stage:scout"]).toBeUndefined()
    expect(profile.unlocks["stage:operator"]).toEqual({ earnedAt: "2026-09-22T10:00:00.000Z", ruleVersion: 1 })
  })

  it("issues each reward exactly once", () => {
    const milestones = evaluatePathMilestones(requirements, explore("install", "first-task"))
    const once = applyMilestoneRewards(createRobotProfile(), milestones, "2026-09-22T10:00:00.000Z")
    const twice = applyMilestoneRewards(once, milestones, "2026-09-23T10:00:00.000Z")
    expect(twice).toBe(once)
    expect(twice.unlocks["stage:scout"].earnedAt).toBe("2026-09-22T10:00:00.000Z")
  })

  it("keeps earned rewards when progress is undone or the path grows", () => {
    const progress = explore("install", "first-task")
    const earned = applyMilestoneRewards(createRobotProfile(), evaluatePathMilestones(requirements, progress))
    const undone = evaluatePathMilestones(requirements, unmarkLessonExplored(progress, "install"))
    const grown = evaluatePathMilestones(
      [{ ...requirements[0], lessonIds: [...requirements[0].lessonIds, "new-lesson"] }],
      progress,
    )
    expect(applyMilestoneRewards(earned, undone)).toBe(earned)
    expect(applyMilestoneRewards(earned, grown)).toBe(earned)
    expect(earned.ownedStages).toContain("scout")
  })

  it("lists undismissed region rewards only", () => {
    const earned = applyMilestoneRewards(
      createRobotProfile(),
      evaluatePathMilestones(requirements, explore("install", "first-task", "memory")),
    )
    expect(pendingRewards(earned).map((reward) => reward.id)).toEqual(["stage:scout", "stage:operator"])
    expect(pendingRewards({ ...earned, dismissedRewards: ["stage:scout"] }).map((r) => r.id)).toEqual([
      "stage:operator",
    ])
  })
})

describe("ability evidence", () => {
  it("marks discovery from explored lessons and keeps practice and demonstration unavailable", () => {
    const evidence = abilityEvidence(course, explore("install"))
    const terminal = evidence.find((entry) => entry.ability.capability === "runs-terminal-agent")
    const memory = evidence.find((entry) => entry.ability.capability === "persists-project-facts")
    const planning = evidence.find((entry) => entry.ability.capability === "plans-before-executing")
    expect(terminal).toMatchObject({ discovered: true, practiced: "unavailable", demonstrated: "unavailable" })
    expect(terminal?.lesson?.href).toBe("/learn/orientation/install")
    expect(memory).toMatchObject({ discovered: false, path: "ai-operator" })
    expect(planning).toMatchObject({ discovered: false, lesson: null })
  })
})

describe("next lesson", () => {
  it("points at the first unexplored lesson of a region", () => {
    expect(nextLessonForPath(course, "orientation", explore("install"))?.id).toBe("first-task")
    expect(nextLessonForPath(course, "agentic-system-design", createEmptyProgress())).toBeUndefined()
  })
})
