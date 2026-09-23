import { LESSON_PATHS, REUSABLE_ASSET_TYPES, type LessonPath, type ReusableAssetType } from "@/lib/content/types"
import { itemStatus, type CollectedItem, type InventoryStore, type ItemStatus } from "./store"
import type { InventoryEntry } from "./types"

/** Everything the collection page needs about one catalog item. */
export type InventoryCard = InventoryEntry & {
  lessonHref: string
  pathLabel: string
  worldName: string
  order: number
}

export type CollectedRow = {
  card: InventoryCard
  item: CollectedItem
  status: ItemStatus
}

/** A saved record whose lesson is no longer published. */
export type RetiredRow = { id: string; item: CollectedItem }

export const SORTS = ["recent", "title", "curriculum"] as const
export type SortOrder = (typeof SORTS)[number]

export type InventoryFilters = {
  query: string
  type: ReusableAssetType | ""
  region: LessonPath | ""
  sort: SortOrder
}

export const DEFAULT_FILTERS: InventoryFilters = { query: "", type: "", region: "", sort: "recent" }

export function isFiltered(filters: InventoryFilters): boolean {
  return filters.query.trim() !== "" || filters.type !== "" || filters.region !== ""
}

/** Filters live in the URL so Back to inventory, reload, and a shared link all restore them. */
export function parseFilters(search: string): InventoryFilters {
  const params = new URLSearchParams(search)
  const type = params.get("type") ?? ""
  const region = params.get("region") ?? ""
  const sort = params.get("sort") ?? ""
  return {
    query: params.get("q") ?? "",
    type: (REUSABLE_ASSET_TYPES as readonly string[]).includes(type) ? (type as ReusableAssetType) : "",
    region: (LESSON_PATHS as readonly string[]).includes(region) ? (region as LessonPath) : "",
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as SortOrder) : "recent",
  }
}

export function filtersToSearch(filters: InventoryFilters): string {
  const params = new URLSearchParams()
  if (filters.query.trim()) params.set("q", filters.query.trim())
  if (filters.type) params.set("type", filters.type)
  if (filters.region) params.set("region", filters.region)
  if (filters.sort !== "recent") params.set("sort", filters.sort)
  const search = params.toString()
  return search ? `?${search}` : ""
}

export function splitInventory(cards: InventoryCard[], store: InventoryStore) {
  const byId = new Map(cards.map((card) => [card.id, card]))
  const collected: CollectedRow[] = []
  const retired: RetiredRow[] = []
  for (const [id, item] of Object.entries(store.items)) {
    const card = byId.get(id)
    if (card) collected.push({ card, item, status: itemStatus(item, card.revision) })
    else retired.push({ id, item })
  }
  const uncollected = cards.filter((card) => !store.items[card.id])
  return { collected, retired, uncollected }
}

function matches(card: InventoryCard, filters: InventoryFilters): boolean {
  if (filters.type && card.type !== filters.type) return false
  if (filters.region && card.path !== filters.region) return false
  const query = filters.query.trim().toLowerCase()
  if (!query) return true
  return [card.title, card.typeLabel, card.lessonTitle, card.pathLabel, card.worldName].some((field) =>
    field.toLowerCase().includes(query),
  )
}

function collectedTime(item: CollectedItem): number {
  return item.collectedAt ? Date.parse(item.collectedAt) : Number.NEGATIVE_INFINITY
}

export function filterCollected(rows: CollectedRow[], filters: InventoryFilters): CollectedRow[] {
  const visible = rows.filter((row) => matches(row.card, filters))
  const byTitle = (a: CollectedRow, b: CollectedRow) => a.card.title.localeCompare(b.card.title)
  if (filters.sort === "title") return visible.sort(byTitle)
  if (filters.sort === "curriculum") return visible.sort((a, b) => a.card.order - b.card.order)
  /* Undated legacy records sort after every dated one, then by curriculum order. */
  return visible.sort(
    (a, b) => collectedTime(b.item) - collectedTime(a.item) || a.card.order - b.card.order,
  )
}

export function filterCards(cards: InventoryCard[], filters: InventoryFilters): InventoryCard[] {
  const visible = cards.filter((card) => matches(card, filters))
  return filters.sort === "title"
    ? visible.sort((a, b) => a.title.localeCompare(b.title))
    : visible.sort((a, b) => a.order - b.order)
}
