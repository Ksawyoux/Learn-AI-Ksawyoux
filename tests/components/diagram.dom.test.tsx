/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Diagram } from "@/components/mdx/Diagram"
import { Figure } from "@/components/mdx/Figure"
import type { DiagramSpec } from "@/lib/content/assets"

afterEach(cleanup)

const spec: DiagramSpec = {
  id: "chain-vs-monolith",
  title: "One prompt against four",
  description: "A comparison diagram.",
  viewBox: [0, 0, 320, 160],
  bands: [{ label: "MONOLITHIC", y: 18 }],
  nodes: [
    {
      id: "n1",
      x: 12,
      y: 42,
      w: 146,
      h: 46,
      title: "Summarise",
      sub: "market report",
      tone: "default",
    },
  ],
  edges: [{ d: "M85 88 V 108", tone: "accent", label: "handoff" }],
}

describe("Diagram and Figure", () => {
  it("renders accessible SVG metadata and intended diagram classes", () => {
    render(<Diagram id={spec.id} spec={spec} />)
    const svg = screen.getByRole("img")
    expect(svg.getAttribute("aria-labelledby")).toContain("diagram-chain-vs-monolith")
    expect(screen.getByText(spec.description)).toBeDefined()
    expect(document.querySelector(".d-node")).toBeDefined()
    expect(document.querySelector(".d-edge-accent")).toBeDefined()
    expect(document.querySelector(".d-band")).toBeDefined()
  })

  it("opens zoom, handles keyboard zoom and pan, and restores opener focus", () => {
    render(
      <Figure id={spec.id} caption="A caption">
        <Diagram id={spec.id} spec={spec} />
      </Figure>,
    )
    const opener = screen.getByRole("button", { name: /expand/i })
    fireEvent.click(opener)
    const dialog = screen.getByRole("dialog")
    expect(dialog).toBeDefined()
    fireEvent.keyDown(dialog, { key: "+" })
    expect(screen.getByText("125%")).toBeDefined()
    fireEvent.keyDown(dialog, { key: "ArrowRight" })
    const canvas = document.querySelector(".zoom-canvas")
    expect(canvas?.getAttribute("style")).toContain("translate")
    fireEvent.keyDown(dialog, { key: "Escape" })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(document.activeElement).toBe(opener)
  })
})
