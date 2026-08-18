/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ReusableAsset } from "@/components/mdx/ReusableAsset"

afterEach(cleanup)

describe("ReusableAsset and AssetActions", () => {
  it("copies the build-time markdown source and toggles its body", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    })
    const source = '<ReusableAsset type="architecture">\nA real asset\n</ReusableAsset>'
    render(
      <ReusableAsset type="architecture" source={source}>
        <p>A rendered asset</p>
      </ReusableAsset>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    expect(writeText).toHaveBeenCalledWith(source)

    const collapse = screen.getByRole("button", { name: "Collapse" })
    fireEvent.click(collapse)
    expect(collapse.getAttribute("aria-expanded")).toBe("false")
    expect(document.querySelector(".asset")?.getAttribute("data-collapsed")).toBe(
      "true",
    )
  })
})
