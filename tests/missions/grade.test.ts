import { describe, expect, it } from "vitest"
import { gradeDecision, isAnswered } from "@/lib/missions/grade"
import type { MissionDecision } from "@/lib/missions/types"

const multi: MissionDecision = {
  kind: "multi",
  id: "m",
  prompt: "p",
  options: [
    { id: "a", label: "a" },
    { id: "b", label: "b" },
    { id: "c", label: "c" },
  ],
  answer: ["a", "b"],
}

const classify: MissionDecision = {
  kind: "classify",
  id: "k",
  prompt: "p",
  categories: [
    { id: "x", label: "x" },
    { id: "y", label: "y" },
  ],
  items: [
    { id: "1", label: "1" },
    { id: "2", label: "2" },
    { id: "3", label: "3" },
  ],
  answer: { "1": "x", "2": "y", "3": "x" },
}

describe("gradeDecision", () => {
  it("requires the exact answer set for multi-select, in any order", () => {
    expect(gradeDecision(multi, ["b", "a"])).toBe(true)
    expect(gradeDecision(multi, ["a"])).toBe(false)
    expect(gradeDecision(multi, ["a", "b", "c"])).toBe(false)
  })

  it("requires every item classified correctly", () => {
    expect(gradeDecision(classify, { "1": "x", "2": "y", "3": "x" })).toBe(true)
    expect(gradeDecision(classify, { "1": "x", "2": "y", "3": "y" })).toBe(false)
    expect(isAnswered(classify, { "1": "x", "2": "y" })).toBe(false)
    expect(gradeDecision(classify, { "1": "x", "2": "y" })).toBe(false)
  })

  it("treats missing and malformed answers as unanswered", () => {
    expect(gradeDecision(multi, undefined)).toBe(false)
    expect(isAnswered(multi, [])).toBe(false)
    expect(isAnswered(classify, ["x"])).toBe(false)
  })
})
