import { describe, expect, it } from "vitest"
import {
  DEFAULT_FILTERS,
  filterCards,
  filterCollected,
  filtersToSearch,
  parseFilters,
  splitInventory,
  type InventoryCard,
} from "@/lib/inventory/view"

const card = (lessonId: string, order: number, overrides: Partial<InventoryCard> = {}): InventoryCard => ({
  id: `lesson:${lessonId}:reusable`,
  lessonId,
  title: lessonId,
  type: "checklist",
  typeLabel: "Checklist",
  lessonTitle: `${lessonId} lesson`,
  path: "orientation",
  revision: "r1",
  lessonHref: `/learn/orientation/${lessonId}`,
  pathLabel: "Orientation",
  worldName: "Basecamp",
  order,
  ...overrides,
})

const cards = [
  card("alpha", 0, { title: "Zebra Checklist" }),
  card("beta", 1, { title: "Agent Tool Allowlist", type: "config", typeLabel: "Configuration", path: "ai-operator", worldName: "Workshop" }),
  card("gamma", 2, { title: "Middle Rubric", type: "rubric", typeLabel: "Rubric" }),
]

const store = {
  version: 1 as const,
  items: {
    "lesson:alpha:reusable": { lessonId: "alpha", title: "Zebra Checklist", type: "checklist", collectedAt: "2026-09-01T00:00:00.000Z", lastSeenRevision: "r1" },
    "lesson:beta:reusable": { lessonId: "beta", title: "Agent Tool Allowlist", type: "config", collectedAt: "2026-09-10T00:00:00.000Z", lastSeenRevision: "r0" },
    "lesson:gone:reusable": { lessonId: "gone", title: "Old Thing", type: "template" },
  },
}

describe("splitInventory", () => {
  it("separates collected, retired, and uncollected items with statuses", () => {
    const split = splitInventory(cards, store)
    expect(split.collected.map((row) => [row.card.lessonId, row.status])).toEqual([
      ["alpha", "current"],
      ["beta", "updated"],
    ])
    expect(split.retired.map((row) => row.item.title)).toEqual(["Old Thing"])
    expect(split.uncollected.map((c) => c.lessonId)).toEqual(["gamma"])
  })
})

describe("filters and sorting", () => {
  const { collected } = splitInventory(cards, store)

  it("sorts by recently collected by default, then title and curriculum order", () => {
    expect(filterCollected(collected, DEFAULT_FILTERS).map((row) => row.card.lessonId)).toEqual(["beta", "alpha"])
    expect(filterCollected(collected, { ...DEFAULT_FILTERS, sort: "title" }).map((row) => row.card.lessonId)).toEqual(["beta", "alpha"])
    expect(filterCollected(collected, { ...DEFAULT_FILTERS, sort: "curriculum" }).map((row) => row.card.lessonId)).toEqual(["alpha", "beta"])
  })

  it("filters by type, region, and text across title, lesson, and region", () => {
    expect(filterCollected(collected, { ...DEFAULT_FILTERS, type: "config" })).toHaveLength(1)
    expect(filterCollected(collected, { ...DEFAULT_FILTERS, region: "orientation" }).map((row) => row.card.lessonId)).toEqual(["alpha"])
    expect(filterCollected(collected, { ...DEFAULT_FILTERS, query: "workshop" }).map((row) => row.card.lessonId)).toEqual(["beta"])
    expect(filterCollected(collected, { ...DEFAULT_FILTERS, query: "alpha lesson" }).map((row) => row.card.lessonId)).toEqual(["alpha"])
    expect(filterCards(cards, { ...DEFAULT_FILTERS, type: "rubric" }).map((c) => c.lessonId)).toEqual(["gamma"])
  })

  it("sorts undated legacy records after dated ones", () => {
    const legacy = splitInventory(cards, {
      version: 1,
      items: {
        "lesson:alpha:reusable": { lessonId: "alpha", title: "Z", type: "checklist" },
        "lesson:gamma:reusable": { lessonId: "gamma", title: "M", type: "rubric", collectedAt: "2026-09-01T00:00:00.000Z" },
      },
    })
    expect(filterCollected(legacy.collected, DEFAULT_FILTERS).map((row) => row.card.lessonId)).toEqual(["gamma", "alpha"])
  })
})

describe("filters in the URL", () => {
  it("round-trips and ignores unknown values", () => {
    const filters = { query: "diff", type: "checklist" as const, region: "ai-user" as const, sort: "title" as const }
    expect(parseFilters(filtersToSearch(filters))).toEqual(filters)
    expect(filtersToSearch(DEFAULT_FILTERS)).toBe("")
    expect(parseFilters("?type=spaceship&region=moon&sort=random")).toEqual(DEFAULT_FILTERS)
  })
})
