/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ChainReliability } from "@/components/labs/ChainReliability"

afterEach(cleanup)

describe("ChainReliability", () => {
  it("recomputes the rendered probability when a range control changes", () => {
    render(<ChainReliability />)
    const before = screen.getByTestId("chain-validated-value").textContent
    fireEvent.change(screen.getByLabelText("Steps"), { target: { value: "8" } })
    const after = screen.getByTestId("chain-validated-value").textContent
    expect(after).not.toBe(before)
  })
})
