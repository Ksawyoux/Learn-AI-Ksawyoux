/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { LessonProgress } from "@/components/curriculum/LessonProgress"
import { InventoryCollection } from "@/components/inventory/InventoryCollection"
import { InventoryItemStatus } from "@/components/inventory/InventoryItemStatus"
import { ReusableAsset } from "@/components/mdx/ReusableAsset"
import { INVENTORY_KEY, parseInventory } from "@/lib/inventory/store"
import type { InventoryCard } from "@/lib/inventory/view"

const card = (lessonId: string, order: number, overrides: Partial<InventoryCard> = {}): InventoryCard => ({
  id: `lesson:${lessonId}:reusable`,
  lessonId,
  title: `${lessonId} checklist`,
  type: "checklist",
  typeLabel: "Checklist",
  lessonTitle: `Lesson ${lessonId}`,
  path: "orientation",
  revision: "rev-1",
  lessonHref: `/learn/orientation/${lessonId}`,
  pathLabel: "Orientation",
  worldName: "Basecamp",
  order,
  ...overrides,
})

const first = card("first", 0, { title: "Behavioral Diff Review Checklist" })
const second = card("second", 1, { title: "Agent Tool Allowlist", type: "config", typeLabel: "Configuration", path: "ai-operator", worldName: "Workshop" })
const cards = [first, second]

function saved() {
  return parseInventory(window.localStorage.getItem(INVENTORY_KEY)).store
}

function seedProgress(lessons: Record<string, { exploredAt?: string }>) {
  window.localStorage.setItem("learn-ai:progress:v2", JSON.stringify({ version: 2, lessons }))
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  window.history.replaceState(null, "", "/inventory")
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("lesson completion collects the asset", () => {
  it("adds the item when the lesson is marked explored, and keeps it after undo", async () => {
    const { unmount } = render(<LessonProgress lessonId="first" asset={first} />)
    expect(await screen.findByText(/That adds/)).toBeDefined()
    expect(saved().items[first.id]).toBeUndefined()

    fireEvent.click(screen.getByRole("button", { name: "Mark as explored" }))
    expect(await screen.findByText(/added to your inventory/)).toBeDefined()
    expect(screen.getByRole("link", { name: "View it" }).getAttribute("href")).toBe("/inventory/first")
    expect(saved().items[first.id]?.collectedAt).toBeDefined()
    expect(saved().items[first.id]?.pendingNotice).toBeUndefined()

    fireEvent.click(screen.getByRole("button", { name: "Undo explored milestone" }))
    expect(await screen.findByText(/Not marked explored/)).toBeDefined()
    expect(saved().items[first.id]).toBeDefined()
    unmount()

    fireEvent.click(await renderAndFind())
    expect(Object.keys(saved().items)).toEqual([first.id])

    async function renderAndFind() {
      render(<LessonProgress lessonId="first" asset={first} />)
      return screen.findByRole("button", { name: "Mark as explored" })
    }
  })

  it("does not announce a second addition when the lesson is explored again after Undo", async () => {
    render(<LessonProgress lessonId="first" asset={first} />)
    fireEvent.click(await screen.findByRole("button", { name: "Mark as explored" }))
    expect(await screen.findByText(/added to your inventory/)).toBeDefined()
    fireEvent.click(screen.getByRole("button", { name: "Undo explored milestone" }))
    await new Promise((resolve) => setTimeout(resolve, 5))
    fireEvent.click(await screen.findByRole("button", { name: "Mark as explored" }))

    await screen.findByRole("button", { name: "Undo explored milestone" })
    expect(screen.queryByText(/added to your inventory/)).toBeNull()
    expect(screen.getByRole("link", { name: "in your inventory" })).toBeDefined()
  })

  it("treats an earlier milestone as backfill, not a new addition, on a plain visit", async () => {
    seedProgress({ first: { exploredAt: "2026-09-01T10:00:00.000Z" } })
    render(<LessonProgress lessonId="first" asset={first} />)
    expect(await screen.findByRole("link", { name: "in your inventory" })).toBeDefined()
    expect(screen.queryByText(/added to your inventory/)).toBeNull()
    expect(saved().items[first.id]?.pendingNotice).toBe(true)
  })

  it("does not collect anything from a visit alone", async () => {
    render(<LessonProgress lessonId="first" asset={first} />)
    await screen.findByRole("button", { name: "Mark as explored" })
    expect(saved().items).toEqual({})
  })
})

describe("ReusableAsset actions", () => {
  it("copies the normalized export and names the download after the lesson", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } })
    render(
      <ReusableAsset type="checklist" source={"# Title\n\nbody\n"} filename="first-checklist.md" entry={first}>
        <p>body</p>
      </ReusableAsset>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    expect(writeText).toHaveBeenCalledWith("# Title\n\nbody\n")
    expect(await screen.findByText("Copied")).toBeDefined()
    expect(screen.getByText("Yours to keep")).toBeDefined()
  })

  it("reports a blocked clipboard instead of claiming success", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    })
    Object.defineProperty(document, "execCommand", { configurable: true, value: vi.fn().mockReturnValue(false) })
    render(
      <ReusableAsset type="checklist" source="x">
        <p>x</p>
      </ReusableAsset>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    expect(await screen.findByText("Copy blocked — use Download instead")).toBeDefined()
    expect(screen.queryByText("Copied")).toBeNull()
  })

  it("shows In your inventory once the item is collected", async () => {
    seedProgress({ first: { exploredAt: "2026-09-20T10:00:00.000Z" } })
    render(
      <ReusableAsset type="checklist" source="x" entry={first}>
        <p>x</p>
      </ReusableAsset>,
    )
    const link = await screen.findByRole("link", { name: /In your inventory/ })
    expect(link.getAttribute("href")).toBe("/inventory/first")
  })
})

describe("InventoryCollection", () => {
  it("explains automatic collection and links the next lesson when empty", async () => {
    render(<InventoryCollection cards={cards} />)
    expect(await screen.findByText(/Nothing collected yet/)).toBeDefined()
    expect(screen.getByRole("link", { name: "Continue with Lesson first" }).getAttribute("href")).toBe(
      "/learn/orientation/first",
    )
    expect(screen.getByText(/0/, { selector: "strong" })).toBeDefined()
  })

  it("backfills explored lessons once, with one summary and their original dates", async () => {
    seedProgress({
      first: { exploredAt: "2026-09-01T10:00:00.000Z" },
      second: { exploredAt: "2026-09-10T10:00:00.000Z" },
    })
    const { unmount } = render(<InventoryCollection cards={cards} />)
    expect(await screen.findByText("Your completed lessons added 2 assets.")).toBeDefined()

    const list = screen.getByRole("list", { name: "Collected" })
    const rows = within(list).getAllByRole("listitem")
    expect(rows.map((row) => within(row).getByRole("link").textContent)).toEqual([
      "Agent Tool Allowlist",
      "Behavioral Diff Review Checklist",
    ])
    expect(within(rows[1]).getByText(/^Collected Sep 1, 2026$/)).toBeDefined()
    expect(within(rows[1]).getByText("New")).toBeDefined()
    unmount()

    render(<InventoryCollection cards={cards} />)
    await screen.findByRole("list", { name: "Collected" })
    expect(screen.queryByText(/Your completed lessons added/)).toBeNull()
  })

  it("filters, reports no matches, and resets", async () => {
    seedProgress({ first: { exploredAt: "2026-09-01T10:00:00.000Z" } })
    render(<InventoryCollection cards={cards} />)
    const search = await screen.findByRole("searchbox", { name: "Search" })

    fireEvent.change(search, { target: { value: "allowlist" } })
    expect(screen.getByText(/No collected assets match “allowlist”/)).toBeDefined()
    expect(window.location.search).toBe("?q=allowlist")

    fireEvent.click(screen.getAllByRole("button", { name: "Reset filters" })[0])
    expect(screen.getByRole("link", { name: "Behavioral Diff Review Checklist" })).toBeDefined()
    expect(window.location.search).toBe("")
  })

  it("restores filters from the URL", async () => {
    window.history.replaceState(null, "", "/inventory?region=ai-operator")
    seedProgress({
      first: { exploredAt: "2026-09-01T10:00:00.000Z" },
      second: { exploredAt: "2026-09-10T10:00:00.000Z" },
    })
    render(<InventoryCollection cards={cards} />)
    const list = await screen.findByRole("list", { name: "Collected" })
    expect(within(list).getAllByRole("listitem")).toHaveLength(1)
    expect((screen.getByRole("combobox", { name: "Region" }) as HTMLSelectElement).value).toBe("ai-operator")
  })

  it("keeps retired records visible as unavailable and counts them separately", async () => {
    window.localStorage.setItem(
      INVENTORY_KEY,
      JSON.stringify({
        version: 1,
        items: { "lesson:gone:reusable": { lessonId: "gone", title: "Old Rubric", type: "rubric", collectedAt: "2026-08-01T00:00:00.000Z" } },
      }),
    )
    render(<InventoryCollection cards={cards} />)
    expect(await screen.findByRole("heading", { name: "Retired" })).toBeDefined()
    expect(screen.getByText("Old Rubric")).toBeDefined()
    expect(screen.queryByRole("link", { name: "Old Rubric" })).toBeNull()
    expect(screen.getByText(/1 retired/)).toBeDefined()
  })

  it("works for the visit and says so when storage is blocked", async () => {
    seedProgress({ first: { exploredAt: "2026-09-01T10:00:00.000Z" } })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    render(<InventoryCollection cards={cards} />)
    expect(await screen.findByRole("link", { name: "Behavioral Diff Review Checklist" })).toBeDefined()
    expect(screen.getByText(/not saving site data/)).toBeDefined()
  })
})

describe("InventoryItemStatus", () => {
  it("offers the lesson when the item is not collected yet", async () => {
    render(<InventoryItemStatus entry={first} lessonHref={first.lessonHref} />)
    expect(await screen.findByText("Not collected yet.")).toBeDefined()
    expect(saved().items).toEqual({})
  })

  it("announces an update once and records the current revision as seen", async () => {
    window.localStorage.setItem(
      INVENTORY_KEY,
      JSON.stringify({
        version: 1,
        items: { [first.id]: { lessonId: "first", title: "Old title", type: "checklist", collectedAt: "2026-09-01T10:00:00.000Z", lastSeenRevision: "rev-0" } },
      }),
    )
    seedProgress({ first: { exploredAt: "2026-09-01T10:00:00.000Z" } })
    render(<InventoryItemStatus entry={first} lessonHref={first.lessonHref} />)

    expect(await screen.findByText(/Updated since your last visit/)).toBeDefined()
    expect(saved().items[first.id]?.lastSeenRevision).toBe("rev-1")
    expect(saved().items[first.id]?.title).toBe(first.title)
  })

  it("says the item stays collected when the lesson is no longer explored", async () => {
    window.localStorage.setItem(
      INVENTORY_KEY,
      JSON.stringify({ version: 1, items: { [first.id]: { lessonId: "first", title: "x", type: "checklist" } } }),
    )
    render(<InventoryItemStatus entry={first} lessonHref={first.lessonHref} />)
    expect(await screen.findByText(/collected from previous progress/)).toBeDefined()
    expect(screen.getByText(/no longer marked explored/)).toBeDefined()
  })
})
