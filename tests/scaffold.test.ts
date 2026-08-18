import { describe, expect, it } from "vitest"
import {
  LESSON_PATHS,
  PLATFORMS,
  REUSABLE_ASSET_TYPES,
} from "@/lib/content/types"

describe("content constants", () => {
  it("defines exactly the two supported platforms", () => {
    expect(PLATFORMS).toEqual(["claude", "codex"])
  })

  it("defines the supported lesson paths in curriculum order", () => {
    expect(LESSON_PATHS).toEqual([
      "orientation",
      "ai-user",
      "ai-operator",
      "agentic-system-design",
    ])
  })

  it("defines all twelve reusable asset types", () => {
    expect(REUSABLE_ASSET_TYPES).toEqual([
      "template",
      "config",
      "skill",
      "snippet",
      "diagram",
      "checklist",
      "rubric",
      "framework",
      "architecture",
      "threat-model",
      "eval-harness",
      "decision-record",
    ])
  })
})
