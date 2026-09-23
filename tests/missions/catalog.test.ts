import { describe, expect, it } from "vitest"
import { getRegistry } from "@/lib/content/registry"
import { LESSON_PATHS } from "@/lib/content/types"
import { MISSIONS, missionForCapstone } from "@/lib/missions/catalog"
import { evaluateAttempt, gradeDecision } from "@/lib/missions/grade"
import { validateMissions } from "@/lib/missions/validate"
import { correctAnswers, wrongAnswer } from "./helpers"

const registry = getRegistry()

describe("mission catalog", () => {
  it("passes validation against the published registry", () => {
    expect(validateMissions(MISSIONS, registry)).toEqual([])
  })

  it("has one mission per path, attached to the path's last lesson", () => {
    expect(MISSIONS.map((mission) => mission.path)).toEqual([...LESSON_PATHS])
    for (const path of LESSON_PATHS) {
      const last = registry.pathOrder[path].at(-1)!
      expect(missionForCapstone(last)?.path).toBe(path)
    }
  })

  it("gives every mission at least two variants with three or more connected decisions", () => {
    for (const mission of MISSIONS) {
      expect(mission.variants.length).toBeGreaterThanOrEqual(2)
      for (const variant of mission.variants) expect(variant.decisions.length).toBeGreaterThanOrEqual(3)
    }
  })

  it.each(MISSIONS.flatMap((mission) => mission.variants.map((variant) => [mission.id, variant.id, mission, variant] as const)))(
    "%s / %s passes with the authored answers and fails each criterion on its own",
    (_missionId, _variantId, mission, variant) => {
      const answers = correctAnswers(variant)
      expect(evaluateAttempt(mission, variant, answers).passed).toBe(true)

      for (const criterion of mission.criteria) {
        const decision = variant.decisions.find((entry) => entry.id === criterion.decisionIds[0])!
        const broken = { ...answers, [decision.id]: wrongAnswer(decision) }
        expect(gradeDecision(decision, broken[decision.id])).toBe(false)
        const result = evaluateAttempt(mission, variant, broken)
        expect(result.passed).toBe(false)
        const failed = result.criteria.filter((entry) => !entry.passed).map((entry) => entry.id)
        expect(failed).toContain(criterion.id)
      }
    },
  )
})
