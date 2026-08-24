/** @vitest-environment jsdom */
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  ContentsRail,
  selectActiveSection,
  type SectionObservation,
} from "@/components/layout/ContentsRail"

afterEach(cleanup)
afterEach(() => vi.unstubAllGlobals())

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  private readonly callback: IntersectionObserverCallback

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    MockIntersectionObserver.instances.push(this)
  }

  observe() {}
  disconnect() {}

  trigger(entries: Partial<IntersectionObserverEntry>[]) {
    this.callback(
      entries as IntersectionObserverEntry[],
      this as unknown as IntersectionObserver,
    )
  }
}

function observation(
  target: HTMLElement,
  top: number,
  isIntersecting = true,
): Partial<IntersectionObserverEntry> {
  return {
    target,
    isIntersecting,
    boundingClientRect: { top } as DOMRectReadOnly,
  }
}

describe("ContentsRail", () => {
  it("selects the intersecting heading nearest the reading line", () => {
    const observations: SectionObservation[] = [
      { id: "later", isIntersecting: true, top: 260 },
      { id: "current", isIntersecting: true, top: 80 },
      { id: "past", isIntersecting: false, top: -40 },
    ]

    expect(selectActiveSection(observations, "past")).toBe("current")
  })

  it("updates the rail location from IntersectionObserver entries", () => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver)

    render(
      <>
        <h2 id="outcome">Outcome</h2>
        <h2 id="mental-model">Mental Model</h2>
        <ContentsRail sections={["Outcome", "Mental Model"]} />
      </>,
    )

    const headings = screen.getAllByRole("heading")
    const observer = MockIntersectionObserver.instances[0]
    act(() => observer.trigger([observation(headings[1], 120)]))

    expect(
      screen.getByRole("link", { name: "Mental Model" }).getAttribute("aria-current"),
    ).toBe("location")
    expect(screen.getByRole("link", { name: "Outcome" }).getAttribute("aria-current")).toBe(
      null,
    )
  })
})
