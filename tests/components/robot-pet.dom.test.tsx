/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { RobotPet } from "@/components/robot/RobotPet"

vi.mock("next/navigation", () => ({ usePathname: () => "/learn/orientation/why-terminal-agents" }))

beforeEach(() => {
  window.localStorage.clear()
  vi.useFakeTimers()
})

afterEach(() => {
  window.getSelection()?.removeAllRanges()
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function selectText(element: Element) {
  const range = document.createRange()
  range.selectNodeContents(element)
  const selection = window.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
  fireEvent(document, new Event("selectionchange"))
}

describe("floating robot pet", () => {
  it("explains a selected lesson sentence automatically, then invites a follow-up", async () => {
    const fetcher = vi.fn(async (_url: RequestInfo | URL, _options?: RequestInit) => ({
      ok: true,
      json: async () => ({ reply: "A tool call lets the agent ask another program to do a specific job." }),
    }))
    vi.stubGlobal("fetch", fetcher)
    const main = document.createElement("main")
    main.innerHTML = "<p>The agent can call a tool to inspect the project.</p>"
    document.body.append(main)
    render(<RobotPet />)

    selectText(main.querySelector("p")!)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(fetcher).toHaveBeenCalledTimes(1)
    const body = JSON.parse(String(fetcher.mock.calls[0][1]?.body))
    expect(body.selection).toBe("The agent can call a tool to inspect the project.")
    expect(screen.getByRole("region", { name: "Byte says" })).toBeTruthy()
    expect(screen.getByText(/A tool call lets the agent/)).toBeTruthy()
    expect(screen.getByText(/Want more\? Ask a follow-up/)).toBeTruthy()

    fireEvent(document, new Event("selectionchange"))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    expect(fetcher).toHaveBeenCalledTimes(1)
    main.remove()
  })

  it("ignores selections outside the reading surface", async () => {
    const fetcher = vi.fn()
    vi.stubGlobal("fetch", fetcher)
    const paragraph = document.createElement("p")
    paragraph.textContent = "This is outside the lesson content."
    document.body.append(paragraph)
    render(<RobotPet />)

    selectText(paragraph)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(fetcher).not.toHaveBeenCalled()
    paragraph.remove()
  })
})
