import { describe, expect, it } from "vitest"
import {
  applyLook,
  createRobotProfile,
  dismissRewards,
  lookOf,
  normalizeRobotName,
  parseRobotProfile,
  resetAppearance,
  type RobotProfile,
} from "@/lib/robot/profile"

function earnedProfile(): RobotProfile {
  return {
    ...createRobotProfile(),
    created: true,
    name: "Bolt",
    ownedStages: ["prototype", "scout"],
    ownedUpgrades: ["terminal-badge", "core-ring", "tool-capsule"],
    equippedStage: "scout",
    equippedUpgrades: { orientation: "core-ring" },
    unlocks: { "stage:scout": { earnedAt: "2026-09-22T10:00:00.000Z", ruleVersion: 1 } },
  }
}

describe("parseRobotProfile", () => {
  it("round-trips a valid profile", () => {
    const profile = earnedProfile()
    expect(parseRobotProfile(JSON.stringify(profile))).toEqual(profile)
  })

  it("falls back to a fresh profile for missing, corrupt, or unknown-version data", () => {
    const fresh = createRobotProfile()
    expect(parseRobotProfile(null)).toEqual(fresh)
    expect(parseRobotProfile("{not json")).toEqual(fresh)
    expect(parseRobotProfile(JSON.stringify({ ...earnedProfile(), version: 7 }))).toEqual(fresh)
  })

  it("replaces unknown part ids without discarding valid fields", () => {
    const raw = {
      ...earnedProfile(),
      appearance: { chassis: "retired", face: "focus", antenna: "loop", palette: "neon" },
      ownedUpgrades: ["core-ring", "jetpack"],
      equippedUpgrades: { orientation: "jetpack", "ai-user": "core-ring", nowhere: "core-ring" },
      equippedStage: "architect",
      unlocks: { "stage:scout": { earnedAt: "not a date", ruleVersion: 1 } },
    }
    const parsed = parseRobotProfile(JSON.stringify(raw))
    expect(parsed.name).toBe("Bolt")
    expect(parsed.appearance).toEqual({ chassis: "capsule", face: "focus", antenna: "loop", palette: "ember" })
    expect(parsed.ownedUpgrades).toEqual(["core-ring"])
    expect(parsed.equippedUpgrades).toEqual({})
    expect(parsed.equippedStage).toBe("prototype")
    expect(parsed.unlocks).toEqual({})
  })

  it("keeps the motion preference", () => {
    const off = { ...earnedProfile(), preferences: { animate: false } }
    expect(parseRobotProfile(JSON.stringify(off)).preferences.animate).toBe(false)
  })
})

describe("names", () => {
  it("trims and caps at 24 visible characters, counting emoji and accents as one", () => {
    expect(normalizeRobotName("  Byte  ")).toBe("Byte")
    expect(normalizeRobotName("🤖".repeat(30))).toBe("🤖".repeat(24))
    expect(normalizeRobotName("Zoë")).toBe("Zoë")
  })
})

describe("profile updates", () => {
  it("applies a look onto fresher stored state without dropping parts earned elsewhere", () => {
    const staleLook = { ...lookOf(earnedProfile()), name: "Renamed" }
    const stored = {
      ...earnedProfile(),
      ownedStages: [...earnedProfile().ownedStages, "operator" as const],
      ownedUpgrades: [...earnedProfile().ownedUpgrades, "memory-pack" as const],
    }
    const next = applyLook(stored, staleLook)
    expect(next.name).toBe("Renamed")
    expect(next.ownedStages).toContain("operator")
    expect(next.ownedUpgrades).toContain("memory-pack")
  })

  it("refuses to equip parts or forms the profile does not own", () => {
    const next = applyLook(earnedProfile(), {
      ...lookOf(earnedProfile()),
      equippedStage: "architect",
      equippedUpgrades: { "ai-operator": "memory-pack" },
    })
    expect(next.equippedStage).toBe("scout")
    expect(next.equippedUpgrades).toEqual({})
  })

  it("resets the look while keeping owned parts and reward history", () => {
    const reset = resetAppearance(earnedProfile())
    expect(reset.equippedStage).toBe("prototype")
    expect(reset.equippedUpgrades).toEqual({})
    expect(reset.ownedUpgrades).toHaveLength(3)
    expect(reset.unlocks["stage:scout"]).toBeDefined()
    expect(reset.name).toBe("Bolt")
  })

  it("dismisses a reward once", () => {
    const once = dismissRewards(earnedProfile(), ["stage:scout"])
    expect(dismissRewards(once, ["stage:scout"])).toBe(once)
  })
})
