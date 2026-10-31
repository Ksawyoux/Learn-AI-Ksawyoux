import { describe, expect, it } from "vitest"
import { launchSequence } from "@/lib/missions/content/launch-sequence"
import {
  HISTORY_LIMIT,
  canConfirmProject,
  confirmProject,
  createRecord,
  currentPass,
  freshVariantId,
  hasHistoricalPass,
  parseRecord,
  parseStore,
  revealHint,
  revealSolution,
  setAnswer,
  startAttempt,
  submitAttempt,
  toggleRubricItem,
  type MissionRecord,
} from "@/lib/missions/store"
import type { Mission } from "@/lib/missions/types"
import { correctAnswers, wrongAnswer } from "./helpers"

const mission = launchSequence
const T0 = "2026-09-22T10:00:00.000Z"
const T1 = "2026-09-22T11:00:00.000Z"
const T2 = "2026-09-22T12:00:00.000Z"

function answerAll(record: MissionRecord, correct = true): MissionRecord {
  const variant = mission.variants.find((entry) => entry.id === record.attempt!.variantId)!
  const answers = correctAnswers(variant)
  if (!correct) answers.scope = wrongAnswer(variant.decisions.find((d) => d.id === "scope")!)
  return Object.entries(answers).reduce((current, [id, answer]) => setAnswer(current, id, answer, T0), record)
}

function play(record: MissionRecord, variantId: string, options: { hint?: boolean; correct?: boolean; at?: string } = {}) {
  let next = startAttempt(record, mission, variantId, options.at ?? T0)
  if (options.hint) next = revealHint(next, "scope", T0)
  next = answerAll(next, options.correct ?? true)
  return submitAttempt(next, mission, options.at ?? T0)
}

describe("browser evidence status", () => {
  it("records an unassisted pass as independent and grants the emblem once", () => {
    const record = play(createRecord(mission), "countdown")
    expect(record.attempt?.result?.status).toBe("independent")
    expect(currentPass(record, mission)).toBe("independent")
    expect(record.rewards[mission.rewards.browser.id]).toEqual({ earnedAt: T0, ruleVersion: 1, evidence: "independent" })

    const again = play(record, "countdown", { at: T1 })
    expect(again.rewards[mission.rewards.browser.id].earnedAt).toBe(T0)
    expect(Object.keys(again.rewards)).toHaveLength(1)
  })

  it("records a pass after a hint as guided", () => {
    const record = play(createRecord(mission), "countdown", { hint: true })
    expect(record.attempt?.result?.status).toBe("guided")
    expect(record.rewards[mission.rewards.browser.id].evidence).toBe("guided")
  })

  it("keeps a variant guided after a reset, but a fresh variant can pass independently", () => {
    const hinted = play(createRecord(mission), "countdown", { hint: true, correct: false })
    expect(hinted.attempt?.result?.status).toBe("failed")

    const retried = play(hinted, "countdown", { at: T1 })
    expect(retried.attempt?.result?.status).toBe("guided")

    expect(freshVariantId(mission, retried)).toBe("fuel-gauge")
    const fresh = play(retried, "fuel-gauge", { at: T2 })
    expect(fresh.attempt?.result?.status).toBe("independent")
    expect(fresh.rewards[mission.rewards.browser.id]).toEqual({ earnedAt: T1, ruleVersion: 1, evidence: "independent" })
  })

  it("treats a revealed solution as assistance", () => {
    let record = play(createRecord(mission), "fuel-gauge", { correct: false })
    record = revealSolution(record, T1)
    expect(record.assistedVariants).toContain("fuel-gauge")
    expect(play(record, "fuel-gauge", { at: T2 }).attempt?.result?.status).toBe("guided")
  })

  it("does not count a plain failed attempt as assistance", () => {
    const failed = play(createRecord(mission), "countdown", { correct: false })
    expect(play(failed, "countdown", { at: T1 }).attempt?.result?.status).toBe("independent")
  })

  it("keeps earned passes when history is trimmed", () => {
    let record = play(createRecord(mission), "countdown")
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) record = play(record, "countdown", { correct: false, at: T1 })
    expect(record.outcomes.length).toBeLessThanOrEqual(HISTORY_LIMIT + 2)
    expect(currentPass(record, mission)).toBe("independent")
  })

  it("ignores answers once an attempt is submitted", () => {
    const record = play(createRecord(mission), "countdown")
    expect(setAnswer(record, "repair", "b", T1)).toBe(record)
  })
})

describe("project self-report", () => {
  it("needs every rubric item and grants a self-reported reward once", () => {
    let record = createRecord(mission)
    expect(confirmProject(record, mission, T0)).toBe(record)
    for (const item of mission.project.rubric) record = toggleRubricItem(record, item.id, true)
    expect(canConfirmProject(record, mission)).toBe(true)

    const confirmed = confirmProject(record, mission, T0)
    expect(confirmed.project.confirmation).toEqual({ at: T0, rubricVersion: 1 })
    expect(confirmed.rewards[mission.rewards.project.id]).toEqual({ earnedAt: T0, ruleVersion: 1, evidence: "self-reported" })
    expect(confirmProject(confirmed, mission, T1)).toBe(confirmed)
  })
})

describe("saved records", () => {
  it("falls back to an empty store for corrupt or unknown data", () => {
    expect(parseStore("{not json", [mission])).toEqual({ version: 1, missions: {} })
    expect(parseStore(JSON.stringify({ version: 9, missions: {} }), [mission]).missions).toEqual({})
  })

  it("round-trips a record and drops answers that are not valid options", () => {
    let record = startAttempt(createRecord(mission), mission, "countdown", T0)
    record = setAnswer(record, "repair", "a", T0)
    const raw = JSON.parse(JSON.stringify(record))
    raw.attempt.answers.scope = ["countdown", "not-a-file"]
    raw.attempt.answers.accept = "delete-everything"
    raw.attempt.variantId = "countdown"
    const parsed = parseRecord(raw, mission)
    expect(parsed.attempt?.answers).toEqual({ repair: "a", scope: ["countdown"] })
  })

  it("drops an unknown variant's attempt without losing rewards", () => {
    const record = play(createRecord(mission), "countdown")
    const raw = JSON.parse(JSON.stringify(record))
    raw.attempt.variantId = "retired-variant"
    const parsed = parseRecord(raw, mission)
    expect(parsed.attempt).toBeUndefined()
    expect(parsed.rewards[mission.rewards.browser.id]).toBeDefined()
  })

  it("moves results to history when the mission revision changes", () => {
    const record = play(createRecord(mission), "countdown", { hint: true })
    const revised: Mission = { ...mission, revision: 2, project: { ...mission.project, rubricVersion: 2 } }
    const parsed = parseRecord(JSON.parse(JSON.stringify(record)), revised)
    expect(parsed.attempt).toBeUndefined()
    expect(parsed.assistedVariants).toEqual([])
    expect(currentPass(parsed, revised)).toBeNull()
    expect(hasHistoricalPass(parsed, revised)).toBe(true)
    expect(parsed.rewards[mission.rewards.browser.id]).toBeDefined()
  })
})
