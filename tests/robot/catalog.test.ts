import { describe, expect, it } from "vitest"
import { LESSON_PATHS } from "@/lib/content/types"
import {
  ABILITY_DEFINITIONS,
  REGION_SLOTS,
  ROBOT_INK,
  ROBOT_PALETTES,
  ROBOT_SCREEN,
  ROBOT_STAGES,
  ROBOT_UPGRADES,
} from "@/lib/robot/catalog"
import { buildRobotCourse } from "@/lib/robot/course"

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe("robot catalog against published content", () => {
  const course = buildRobotCourse()
  const capabilities = new Set(
    course.paths.flatMap((path) => path.lessons.flatMap((lesson) => lesson.capabilities)),
  )

  it("maps every ability to a capability a published lesson unlocks", () => {
    for (const ability of ABILITY_DEFINITIONS) {
      expect(capabilities, ability.capability).toContain(ability.capability)
    }
  })

  it("gives every lesson path exactly one evolution stage and three upgrades", () => {
    for (const path of LESSON_PATHS) {
      expect(ROBOT_STAGES.filter((stage) => stage.path === path)).toHaveLength(1)
      expect(ROBOT_UPGRADES.filter((upgrade) => upgrade.path === path)).toHaveLength(3)
    }
  })

  it("keeps each region in its own slot", () => {
    const slots = LESSON_PATHS.map((path) => REGION_SLOTS[path].id)
    expect(new Set(slots).size).toBe(slots.length)
  })

  it("uses unique catalog ids", () => {
    for (const catalog of [ROBOT_STAGES, ROBOT_UPGRADES, ROBOT_PALETTES]) {
      const ids = catalog.map((entry) => entry.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it("links course lessons to their published pages", () => {
    for (const path of course.paths) {
      for (const lesson of path.lessons) {
        expect(lesson.href).toBe(`/learn/${path.id}/${lesson.id}`)
      }
    }
  })
})

describe("robot palettes", () => {
  it.each(ROBOT_PALETTES.map((palette) => [palette.id, palette]))(
    "%s keeps graphical contrast of at least 3:1",
    (_id, palette) => {
      expect(contrast(palette.signal, ROBOT_SCREEN)).toBeGreaterThanOrEqual(3)
      expect(contrast(palette.body, ROBOT_INK)).toBeGreaterThanOrEqual(3)
      expect(contrast(palette.shade, ROBOT_INK)).toBeGreaterThanOrEqual(3)
    },
  )
})
