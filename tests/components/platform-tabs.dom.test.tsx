/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { PlatformTabs, Track } from "@/components/mdx/PlatformTabs"

afterEach(cleanup)

describe("PlatformTabs", () => {
  it("shows the Claude track by default", () => {
    render(
      <PlatformTabs>
        <Track platform="claude">claude steps</Track>
        <Track platform="codex">codex steps</Track>
      </PlatformTabs>,
    )
    expect(screen.getByText("claude steps")).toBeDefined()
    expect(screen.queryByText("codex steps")).toBeNull()
  })

  it("switches to the Codex track when its tab is clicked", async () => {
    const { getByRole } = render(
      <PlatformTabs>
        <Track platform="claude">claude steps</Track>
        <Track platform="codex">codex steps</Track>
      </PlatformTabs>,
    )
    fireEvent.click(getByRole("tab", { name: /codex/i }))
    expect(screen.getByText("codex steps")).toBeDefined()
    expect(screen.queryByText("claude steps")).toBeNull()
  })
})
