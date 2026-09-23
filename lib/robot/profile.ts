import { LESSON_PATHS, type LessonPath } from "@/lib/content/types"
import {
  DEFAULT_APPEARANCE,
  ROBOT_ANTENNAS,
  ROBOT_CHASSIS,
  ROBOT_FACES,
  ROBOT_PALETTES,
  ROBOT_STAGES,
  ROBOT_UPGRADES,
  isCatalogId,
  type RobotAppearance,
  type RobotStageId,
  type RobotUpgradeId,
} from "./catalog"

export const ROBOT_PROFILE_KEY = "learn-ai:robot:v1"
export const ROBOT_PROFILE_EVENT = "learn-ai:robot-updated"
export const MAX_ROBOT_NAME_LENGTH = 24

export type UnlockRecord = {
  earnedAt: string
  ruleVersion: 1
}

export type RobotProfile = {
  version: 1
  created: boolean
  name: string
  appearance: RobotAppearance
  ownedStages: RobotStageId[]
  ownedUpgrades: RobotUpgradeId[]
  equippedStage: RobotStageId
  equippedUpgrades: Partial<Record<LessonPath, RobotUpgradeId>>
  unlocks: Record<string, UnlockRecord>
  dismissedRewards: string[]
  preferences: { animate: boolean }
}

export function visibleLength(value: string): number {
  return Array.from(value).length
}

export function normalizeRobotName(value: string): string {
  return Array.from(value.trim()).slice(0, MAX_ROBOT_NAME_LENGTH).join("")
}

export function createRobotProfile(): RobotProfile {
  return {
    version: 1,
    created: false,
    name: "Byte",
    appearance: { ...DEFAULT_APPEARANCE },
    ownedStages: ["prototype"],
    ownedUpgrades: [],
    equippedStage: "prototype",
    equippedUpgrades: {},
    unlocks: {},
    dismissedRewards: [],
    preferences: { animate: true },
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function unique<T extends string>(values: T[]): T[] {
  return [...new Set(values)]
}

export function parseRobotProfile(raw: string | null): RobotProfile {
  const fallback = createRobotProfile()
  if (!raw) return fallback

  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value) || value.version !== 1) return fallback

    const appearanceValue = isRecord(value.appearance) ? value.appearance : {}
    const appearance: RobotAppearance = {
      chassis: isCatalogId(appearanceValue.chassis, ROBOT_CHASSIS)
        ? appearanceValue.chassis
        : fallback.appearance.chassis,
      face: isCatalogId(appearanceValue.face, ROBOT_FACES)
        ? appearanceValue.face
        : fallback.appearance.face,
      antenna: isCatalogId(appearanceValue.antenna, ROBOT_ANTENNAS)
        ? appearanceValue.antenna
        : fallback.appearance.antenna,
      palette: isCatalogId(appearanceValue.palette, ROBOT_PALETTES)
        ? appearanceValue.palette
        : fallback.appearance.palette,
    }

    const ownedStages = unique([
      "prototype" as RobotStageId,
      ...(Array.isArray(value.ownedStages)
        ? value.ownedStages.filter((id): id is RobotStageId => isCatalogId(id, ROBOT_STAGES))
        : []),
    ])
    const ownedUpgrades = unique(
      Array.isArray(value.ownedUpgrades)
        ? value.ownedUpgrades.filter((id): id is RobotUpgradeId => isCatalogId(id, ROBOT_UPGRADES))
        : [],
    )
    const equippedStage = isCatalogId(value.equippedStage, ROBOT_STAGES) && ownedStages.includes(value.equippedStage)
      ? value.equippedStage
      : "prototype"

    const equippedUpgrades: RobotProfile["equippedUpgrades"] = {}
    if (isRecord(value.equippedUpgrades)) {
      for (const [path, upgradeId] of Object.entries(value.equippedUpgrades)) {
        if (
          (LESSON_PATHS as readonly string[]).includes(path) &&
          isCatalogId(upgradeId, ROBOT_UPGRADES) &&
          ownedUpgrades.includes(upgradeId) &&
          ROBOT_UPGRADES.find((upgrade) => upgrade.id === upgradeId)?.path === path
        ) {
          equippedUpgrades[path as LessonPath] = upgradeId
        }
      }
    }

    const unlocks: RobotProfile["unlocks"] = {}
    if (isRecord(value.unlocks)) {
      for (const [rewardId, record] of Object.entries(value.unlocks)) {
        if (
          isRecord(record) &&
          typeof record.earnedAt === "string" &&
          Number.isFinite(Date.parse(record.earnedAt)) &&
          record.ruleVersion === 1
        ) {
          unlocks[rewardId] = { earnedAt: record.earnedAt, ruleVersion: 1 }
        }
      }
    }

    return {
      version: 1,
      created: value.created === true,
      name: normalizeRobotName(typeof value.name === "string" ? value.name : fallback.name) || fallback.name,
      appearance,
      ownedStages,
      ownedUpgrades,
      equippedStage,
      equippedUpgrades,
      unlocks,
      dismissedRewards: Array.isArray(value.dismissedRewards)
        ? unique(value.dismissedRewards.filter((id): id is string => typeof id === "string"))
        : [],
      preferences: {
        animate: isRecord(value.preferences) && value.preferences.animate === false ? false : true,
      },
    }
  } catch {
    return fallback
  }
}

export type RobotLook = Pick<
  RobotProfile,
  "name" | "appearance" | "equippedStage" | "equippedUpgrades"
>

export function lookOf(profile: RobotProfile): RobotLook {
  return {
    name: profile.name,
    appearance: { ...profile.appearance },
    equippedStage: profile.equippedStage,
    equippedUpgrades: { ...profile.equippedUpgrades },
  }
}

/*
 * Applies only the look fields, and only what the profile actually owns. The
 * change is replayed onto whatever is in storage at write time, so a rename
 * saved in one tab never drops a part another tab earned in the meantime.
 */
export function applyLook(profile: RobotProfile, look: RobotLook): RobotProfile {
  const name = normalizeRobotName(look.name) || profile.name
  const equippedUpgrades: RobotProfile["equippedUpgrades"] = {}
  for (const [path, upgradeId] of Object.entries(look.equippedUpgrades) as [
    LessonPath,
    RobotUpgradeId | undefined,
  ][]) {
    if (upgradeId && profile.ownedUpgrades.includes(upgradeId)) {
      equippedUpgrades[path] = upgradeId
    }
  }
  return {
    ...profile,
    created: true,
    name,
    appearance: { ...look.appearance },
    equippedStage: profile.ownedStages.includes(look.equippedStage)
      ? look.equippedStage
      : profile.equippedStage,
    equippedUpgrades,
  }
}

export function dismissRewards(profile: RobotProfile, rewardIds: string[]): RobotProfile {
  const next = unique([...profile.dismissedRewards, ...rewardIds])
  if (next.length === profile.dismissedRewards.length) return profile
  return { ...profile, dismissedRewards: next }
}

export function setAnimate(profile: RobotProfile, animate: boolean): RobotProfile {
  return { ...profile, preferences: { ...profile.preferences, animate } }
}

/** Starter look only; owned forms, parts, and reward history are kept. */
export function resetAppearance(profile: RobotProfile): RobotProfile {
  return {
    ...profile,
    appearance: { ...DEFAULT_APPEARANCE },
    equippedStage: "prototype",
    equippedUpgrades: {},
  }
}
