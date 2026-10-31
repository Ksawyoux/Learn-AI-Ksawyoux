"use client"

import Link from "next/link"
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react"
import { ASSET_TYPE_LABELS, REGIONS } from "@/lib/content/labels"
import { LESSON_PATHS } from "@/lib/content/types"
import { clearNotices } from "@/lib/inventory/store"
import {
  DEFAULT_FILTERS,
  filterCards,
  filterCollected,
  filtersToSearch,
  isFiltered,
  parseFilters,
  splitInventory,
  type CollectedRow,
  type InventoryCard,
  type InventoryFilters,
  type SortOrder,
} from "@/lib/inventory/view"
import { recommendLesson } from "@/lib/progress"
import { AssetTypeIcon } from "./AssetTypeIcon"
import { rememberReturn, takeRestoreScroll } from "./returnState"
import { useInventory } from "./useInventory"

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })

const SORT_LABELS: Record<SortOrder, string> = {
  recent: "Recently collected",
  title: "Title",
  curriculum: "Curriculum order",
}

function CollectedState({ row }: { row: CollectedRow }) {
  const { item, status } = row
  return (
    <span className="inventory-row-state">
      {status === "new" ? <span className="inventory-flag">New</span> : null}
      {status === "updated" ? <span className="inventory-flag">Updated since your last visit</span> : null}
      <span className="inventory-row-date">
        {item.collectedAt
          ? `Collected ${dateFormat.format(new Date(item.collectedAt))}`
          : "Collected from previous progress"}
      </span>
    </span>
  )
}

function Row({
  card,
  state,
  muted = false,
  onOpen,
}: {
  card: InventoryCard
  state: ReactNode
  muted?: boolean
  onOpen: () => void
}) {
  return (
    <li className="inventory-row" data-muted={muted || undefined}>
      <span className="inventory-row-icon">
        <AssetTypeIcon type={card.type} />
      </span>
      <span className="inventory-row-main">
        <Link className="inventory-row-title" href={`/inventory/${card.lessonId}`} onClick={onOpen}>
          {card.title}
        </Link>
        <span className="inventory-row-meta">
          {card.typeLabel} · {card.lessonTitle} · {card.worldName}
        </span>
      </span>
      {state}
    </li>
  )
}

export function InventoryCollection({ cards }: { cards: InventoryCard[] }) {
  const { inventory, progress, update, canPersist } = useInventory(cards)
  const [filters, setFilters] = useState<InventoryFilters>(DEFAULT_FILTERS)
  const [ready, setReady] = useState(false)
  const [backfilled, setBackfilled] = useState(0)
  const restoredScroll = useRef(false)
  const announced = useRef(new Set<string>())
  const id = useId()

  useEffect(() => {
    setFilters(parseFilters(window.location.search))
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    const search = filtersToSearch(filters)
    if (search !== window.location.search) {
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}`)
    }
  }, [filters, ready])

  /*
   * The backfill summary is shown once. Its count is captured before the
   * pending flags are cleared, so it stays on screen for this visit and does
   * not come back on reload.
   */
  useEffect(() => {
    if (!inventory) return
    const pending = Object.entries(inventory.items)
      .filter(([assetId, item]) => item.pendingNotice && !announced.current.has(assetId))
      .map(([assetId]) => assetId)
    if (pending.length === 0) return
    for (const assetId of pending) announced.current.add(assetId)
    setBackfilled((current) => current + pending.length)
    update(clearNotices)
  }, [inventory, update])

  useEffect(() => {
    if (!inventory || restoredScroll.current) return
    restoredScroll.current = true
    const y = takeRestoreScroll()
    if (y !== null) window.requestAnimationFrame(() => window.scrollTo(0, y))
  }, [inventory])

  const split = useMemo(() => (inventory ? splitInventory(cards, inventory) : null), [cards, inventory])

  if (!inventory || !progress || !split || !ready) {
    return <div className="inventory-loading" aria-busy="true" aria-label="Loading your inventory" />
  }

  const collected = filterCollected(split.collected, filters)
  const uncollected = filterCards(split.uncollected, filters)
  const filtered = isFiltered(filters)
  const types = ASSET_TYPE_LABELS
  const presentTypes = [...new Set(cards.map((card) => card.type))]
  const ordered = [...cards].sort((a, b) => a.order - b.order)
  const nextId = recommendLesson(ordered.map((card) => card.lessonId), progress)
  const next = ordered.find((card) => card.lessonId === nextId)
  const open = () => rememberReturn(filtersToSearch(filters))
  const set = (patch: Partial<InventoryFilters>) => setFilters((current) => ({ ...current, ...patch }))

  return (
    <div className="inventory">
      <p className="inventory-summary">
        <strong>{split.collected.length}</strong> of {cards.length} collected
        {split.retired.length > 0 ? ` · ${split.retired.length} retired` : null}
      </p>

      <div className="inventory-notices" role="status" aria-live="polite">
        {backfilled > 0 ? (
          <p className="inventory-notice">
            Your completed lessons added {backfilled} {backfilled === 1 ? "asset" : "assets"}.
          </p>
        ) : null}
      </div>
      {!canPersist ? (
        <p className="inventory-notice inventory-notice-warning">
          This browser is not saving site data. Your inventory works for this visit, but it will not be kept.
        </p>
      ) : null}

      <div className="inventory-layout">
        <form className="inventory-filters" role="search" aria-label="Filter your inventory" onSubmit={(event) => event.preventDefault()}>
          <label className="inventory-field">
            <span>Search</span>
            <input
              type="search"
              value={filters.query}
              placeholder="Title or lesson"
              onChange={(event) => set({ query: event.target.value })}
            />
          </label>
          <label className="inventory-field">
            <span>Type</span>
            <select value={filters.type} onChange={(event) => set({ type: event.target.value as InventoryFilters["type"] })}>
              <option value="">All types</option>
              {presentTypes.map((type) => (
                <option key={type} value={type}>
                  {types[type]}
                </option>
              ))}
            </select>
          </label>
          <label className="inventory-field">
            <span>Region</span>
            <select value={filters.region} onChange={(event) => set({ region: event.target.value as InventoryFilters["region"] })}>
              <option value="">All regions</option>
              {LESSON_PATHS.map((path) => (
                <option key={path} value={path}>
                  {REGIONS[path].worldName} · {REGIONS[path].label}
                </option>
              ))}
            </select>
          </label>
          <label className="inventory-field">
            <span>Sort by</span>
            <select value={filters.sort} onChange={(event) => set({ sort: event.target.value as SortOrder })}>
              {(Object.keys(SORT_LABELS) as SortOrder[]).map((sort) => (
                <option key={sort} value={sort}>
                  {SORT_LABELS[sort]}
                </option>
              ))}
            </select>
          </label>
          {filtered ? (
            <button type="button" className="asset-action inventory-reset" onClick={() => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort })}>
              Reset filters
            </button>
          ) : null}
        </form>

        <div className="inventory-results">
          <h2 id={`${id}-collected`} className="inventory-heading">
            Collected
          </h2>
          {split.collected.length === 0 ? (
            <div className="inventory-empty">
              <p>
                Nothing collected yet. When you mark a lesson as explored, its reusable asset lands here
                automatically, ready to copy or download.
              </p>
              {next ? (
                <Link className="button button-primary" href={next.lessonHref}>
                  Continue with {next.lessonTitle}
                </Link>
              ) : null}
            </div>
          ) : collected.length === 0 ? (
            <div className="inventory-empty">
              <p>No collected assets match {describeFilters(filters)}.</p>
              <button type="button" className="button button-quiet" onClick={() => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort })}>
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="inventory-list" aria-labelledby={`${id}-collected`}>
              {collected.map((row) => (
                <Row key={row.card.id} card={row.card} state={<CollectedState row={row} />} onOpen={open} />
              ))}
            </ul>
          )}

          {split.retired.length > 0 ? (
            <section className="inventory-retired" aria-labelledby={`${id}-retired`}>
              <h2 id={`${id}-retired`} className="inventory-heading">
                Retired
              </h2>
              <p className="inventory-muted">
                These lessons have been removed from the site. Your record is kept, but there is no published
                version to open or download.
              </p>
              <ul className="inventory-list">
                {split.retired.map(({ id: assetId, item }) => (
                  <li key={assetId} className="inventory-row" data-muted>
                    <span className="inventory-row-icon">
                      {item.type in ASSET_TYPE_LABELS ? (
                        <AssetTypeIcon type={item.type as keyof typeof ASSET_TYPE_LABELS} />
                      ) : null}
                    </span>
                    <span className="inventory-row-main">
                      <span className="inventory-row-title">{item.title}</span>
                      <span className="inventory-row-meta">
                        {ASSET_TYPE_LABELS[item.type as keyof typeof ASSET_TYPE_LABELS] ?? item.type} · Unavailable
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {split.uncollected.length > 0 ? (
            <details className="inventory-remaining">
              <summary>
                Still to collect <span className="inventory-muted">({uncollected.length}{filtered ? ` of ${split.uncollected.length}` : ""})</span>
              </summary>
              <p className="inventory-muted">
                Every asset is open to read on its lesson now. Mark the lesson explored to add it here.
              </p>
              {uncollected.length > 0 ? (
                <ul className="inventory-list">
                  {uncollected.map((card) => (
                    <Row
                      key={card.id}
                      card={card}
                      muted
                      onOpen={open}
                      state={<span className="inventory-row-state inventory-row-date">Not collected</span>}
                    />
                  ))}
                </ul>
              ) : (
                <p className="inventory-muted">None match {describeFilters(filters)}.</p>
              )}
            </details>
          ) : null}

          <p className="inventory-muted inventory-footnote">
            Your inventory is saved in this browser. Clearing site data removes it, and it does not sync to other
            devices. Files you download are yours; the site never sees or changes them.
          </p>
        </div>
      </div>
    </div>
  )
}

function describeFilters(filters: InventoryFilters): string {
  const parts: string[] = []
  if (filters.query.trim()) parts.push(`“${filters.query.trim()}”`)
  if (filters.type) parts.push(ASSET_TYPE_LABELS[filters.type])
  if (filters.region) parts.push(REGIONS[filters.region].worldName)
  return parts.length > 0 ? parts.join(" + ") : "these filters"
}
