/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { AdventureMap, type AdventurePath } from "@/components/curriculum/AdventureMap"

const paths: AdventurePath[] = [
  {
    id: "orientation",
    label: "Orientation",
    worldName: "Basecamp",
    blurb: "Prepare your tools and ship a reviewed change.",
    hours: 1.8,
    lessons: [
      {
        id: "first-lesson",
        title: "First lesson",
        summary: "Choose the right surface.",
        href: "/learn/orientation/first-lesson",
        durationMinutes: 20,
        assetLabel: "Framework",
      },
      {
        id: "second-lesson",
        title: "Second lesson",
        summary: "Make a real change.",
        href: "/learn/orientation/second-lesson",
        durationMinutes: 25,
        assetLabel: "Rubric",
      },
    ],
  },
  {
    id: "ai-user",
    label: "AI User",
    worldName: "Observatory",
    blurb: "Read signals and verify output.",
    hours: 3.1,
    lessons: [
      {
        id: "third-lesson",
        title: "Third lesson",
        summary: "Inspect the evidence.",
        href: "/learn/ai-user/third-lesson",
        durationMinutes: 25,
        assetLabel: "Checklist",
      },
    ],
  },
]

beforeEach(() => {
  window.localStorage.clear()
  window.history.replaceState(null, "", window.location.pathname)
})
afterEach(cleanup)

describe("AdventureMap", () => {
  it("keeps every region and lesson reachable while showing one selected mission", () => {
    render(<AdventureMap paths={paths} />)

    expect(screen.getByRole("tab", { name: /Basecamp/ }).getAttribute("aria-selected")).toBe("true")
    expect(screen.getByRole("button", { name: /First lesson/ })).toBeDefined()

    fireEvent.click(screen.getByRole("tab", { name: /Observatory/ }))
    fireEvent.click(screen.getByRole("button", { name: /Third lesson/ }))

    expect(screen.getByRole("heading", { name: "Third lesson" })).toBeDefined()
    expect(screen.getByRole("link", { name: "Start lesson" }).getAttribute("href")).toBe(
      "/learn/ai-user/third-lesson",
    )
  })

  it("switches to a list with the same canonical lesson links", () => {
    render(<AdventureMap paths={paths} />)

    fireEvent.click(screen.getByRole("button", { name: "List view" }))

    expect(screen.getByRole("link", { name: /First lesson/ }).getAttribute("href")).toBe(
      "/learn/orientation/first-lesson",
    )
    expect(screen.getByRole("link", { name: /Third lesson/ }).getAttribute("href")).toBe(
      "/learn/ai-user/third-lesson",
    )
  })

  it("returns to the selected mission after the map remounts", async () => {
    const first = render(<AdventureMap paths={paths} />)
    fireEvent.click(screen.getByRole("button", { name: /Second lesson/ }))
    first.unmount()

    render(<AdventureMap paths={paths} />)

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Second lesson" })).toBeDefined()
    })
  })

  it("opens on the region containing the last unfinished lesson", async () => {
    window.localStorage.setItem(
      "learn-ai:progress:v2",
      JSON.stringify({
        version: 2,
        lessons: {
          "third-lesson": {
            startedAt: "2026-09-22T10:00:00.000Z",
            lastVisitedAt: "2026-09-22T10:00:00.000Z",
          },
        },
        lastVisitedLessonId: "third-lesson",
      }),
    )

    render(<AdventureMap paths={paths} />)

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: /Observatory/ }).getAttribute("aria-selected")).toBe("true")
      expect(screen.getByRole("heading", { name: "Third lesson" })).toBeDefined()
    })
  })
})
