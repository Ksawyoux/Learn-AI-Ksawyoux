/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Collapse } from "@/components/mdx/Collapse"

afterEach(cleanup)

describe("Collapse", () => {
  it("toggles its details body from the summary control", () => {
    render(
      <Collapse title="More detail">
        <p>Hidden until opened.</p>
      </Collapse>,
    )
    const details = document.querySelector("details")
    expect(details?.open).toBe(false)
    fireEvent.click(screen.getByText("More detail"))
    expect(details?.open).toBe(true)
    expect(screen.getByText("Hidden until opened.")).toBeDefined()
  })
})
