import { describe, expect, it } from "vitest"
import { getRegistry } from "@/lib/content/registry"
import { launchSequence } from "@/lib/missions/content/launch-sequence"
import type { Mission } from "@/lib/missions/types"
import { validateMissions } from "@/lib/missions/validate"

const registry = getRegistry()
const clone = (): Mission => JSON.parse(JSON.stringify(launchSequence))
const messages = (mission: Mission) => validateMissions([mission], registry).map((issue) => issue.message)

describe("validateMissions", () => {
  it("rejects references to lessons that are not published", () => {
    const mission = clone()
    mission.preparation.push("no-such-lesson")
    expect(messages(mission)).toContain('"no-such-lesson" is not a published lesson')
  })

  it("requires the capstone to be the last lesson of the path", () => {
    const mission = clone()
    mission.capstoneLessonId = "install-your-agent"
    expect(messages(mission).some((message) => message.includes("is not the last lesson"))).toBe(true)
  })

  it("rejects answers that are not options", () => {
    const mission = clone()
    const decision = mission.variants[0].decisions.find((entry) => entry.id === "repair")!
    if (decision.kind === "single") decision.answer = "z"
    expect(messages(mission)).toContain('answer "z" is not an option')
  })

  it("rejects a decision no step reaches", () => {
    const mission = clone()
    mission.variants[0].steps[0].decisionIds = []
    mission.variants[0].steps = mission.variants[0].steps.filter((step) => step.decisionIds.length > 0)
    expect(messages(mission)).toContain('decision "scope" is not reachable from any step')
  })

  it("rejects a variant that lacks a decision a criterion grades", () => {
    const mission = clone()
    mission.variants[1].decisions = mission.variants[1].decisions.filter((entry) => entry.id !== "accept")
    expect(messages(mission).some((message) => message.includes('needs decision "accept"'))).toBe(true)
  })

  it("rejects duplicate reward ids across missions", () => {
    const a = clone()
    const b = { ...clone(), id: "copy", path: "ai-user" as const, capstoneLessonId: "research-and-verify" }
    const issues = validateMissions([a, b], registry).map((issue) => issue.message)
    expect(issues.some((message) => message.startsWith("duplicate reward id"))).toBe(true)
  })
})
