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

  it("defines the MVP lesson paths only", () => {
    expect(LESSON_PATHS).toEqual(["orientation", "ai-user", "ai-operator"])
  })

  it("defines all eight reusable asset types", () => {
    expect(REUSABLE_ASSET_TYPES).toHaveLength(8)
  })
})
