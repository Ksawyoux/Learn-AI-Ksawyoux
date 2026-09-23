/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MissionClient } from "@/components/missions/MissionClient"
import { MISSIONS_KEY, parseStore } from "@/lib/missions/store"
import { launchSequence } from "@/lib/missions/content/launch-sequence"

const lessons = {
  "your-first-real-task": { title: "Your First Real Task", href: "/learn/orientation/your-first-real-task" },
}

function stored() {
  return parseStore(window.localStorage.getItem(MISSIONS_KEY), [launchSequence]).missions[launchSequence.id]
}

const next = () => fireEvent.click(screen.getByRole("button", { name: /Next step|Review answers/ }))

function answerCountdown({ wrongScope = false } = {}) {
  fireEvent.click(screen.getByRole("checkbox", { name: "src/countdown.ts" }))
  if (!wrongScope) fireEvent.click(screen.getByRole("checkbox", { name: "src/countdown.test.ts" }))
  else fireEvent.click(screen.getByRole("checkbox", { name: "src/theme.css" }))
  next()
  fireEvent.click(screen.getByRole("radio", { name: "The color change in src/theme.css" }))
  fireEvent.click(screen.getByRole("radio", { name: "A: pad seconds to two digits" }))
  next()
  fireEvent.click(screen.getByRole("checkbox", { name: "Run npm test -- countdown yourself" }))
  fireEvent.click(screen.getByRole("checkbox", { name: "A test that 65 seconds shows 1:05" }))
  fireEvent.click(screen.getByRole("checkbox", { name: /70 seconds shows 1:10/ }))
  next()
  fireEvent.click(screen.getByRole("radio", { name: /Remove the theme change/ }))
  next()
}

beforeEach(() => window.localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("MissionClient browser mission", () => {
  it("completes an independent pass and saves the emblem entitlement", async () => {
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))
    expect(screen.getByText("The countdown display")).toBeTruthy()

    answerCountdown()
    expect(screen.getByRole("heading", { name: "Review and submit" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Submit answers" }))

    expect(screen.getByRole("heading", { name: "Mission complete: independent pass" })).toBeTruthy()
    expect(screen.getByText("Launch emblem earned")).toBeTruthy()
    expect(screen.getAllByText("Met")).toHaveLength(4)
    expect(stored().rewards["mission:launch-sequence:emblem"].evidence).toBe("independent")
    expect(screen.getByRole("tab", { name: /Browser mission/ }).textContent).toContain("Independent pass")
  })

  it("keeps submit disabled until every decision is answered, and resumes after reload", async () => {
    const { unmount } = render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))
    fireEvent.click(screen.getByRole("checkbox", { name: "src/countdown.ts" }))
    next()
    fireEvent.click(screen.getByRole("button", { name: /Review and submit/ }))
    expect((screen.getByRole("button", { name: "Submit answers" }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getAllByRole("button", { name: "Not answered yet, go to step" })[0])
    unmount()

    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    expect(await screen.findByRole("heading", { name: "Inspect the patch" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /Scope the task/ }))
    expect((screen.getByRole("checkbox", { name: "src/countdown.ts" }) as HTMLInputElement).checked).toBe(true)
  })

  it("warns before a hint and records the pass as guided", async () => {
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))
    fireEvent.click(screen.getByRole("button", { name: "Need a hint?" }))
    expect(screen.getByText(/makes a pass on this scenario a guided completion/)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Show the hint" }))
    expect(screen.getByText(/A test file for the behavior belongs in scope/)).toBeTruthy()

    answerCountdown()
    expect(screen.getByText(/a pass will be recorded as guided/)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Submit answers" }))
    expect(screen.getByRole("heading", { name: "Mission complete: guided completion" })).toBeTruthy()
    expect(stored().assistedVariants).toEqual(["countdown"])
  })

  it("explains a failed criterion and offers a fresh scenario", async () => {
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))
    answerCountdown({ wrongScope: true })
    fireEvent.click(screen.getByRole("button", { name: "Submit answers" }))

    expect(screen.getByRole("heading", { name: "3 of 4 criteria met" })).toBeTruthy()
    const missed = screen.getByText("Not met").closest("li") as HTMLElement
    expect(within(missed).getByText(/includes work the brief never asked for/)).toBeTruthy()
    expect(within(missed).getByRole("link", { name: "Revisit Your First Real Task" })).toBeTruthy()
    expect(screen.queryByText("Launch emblem earned")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Try a fresh scenario" }))
    expect(screen.getByText("The fuel gauge")).toBeTruthy()
  })

  it("shows the worked solution only after confirmation", async () => {
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))
    answerCountdown({ wrongScope: true })
    fireEvent.click(screen.getByRole("button", { name: "Submit answers" }))
    fireEvent.click(screen.getByRole("button", { name: "Show the worked solution" }))
    expect(screen.queryByRole("heading", { name: "Worked solution" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Show the solution" }))
    expect(screen.getByRole("heading", { name: "Worked solution" })).toBeTruthy()
    expect(stored().assistedVariants).toContain("countdown")
  })

  it("asks which version to keep when another tab changes the same attempt", async () => {
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))

    act(() => {
      const raw = JSON.parse(window.localStorage.getItem(MISSIONS_KEY)!)
      const attempt = raw.missions["launch-sequence"].attempt
      attempt.seq += 5
      attempt.step = 2
      window.localStorage.setItem(MISSIONS_KEY, JSON.stringify(raw))
      window.dispatchEvent(new StorageEvent("storage", { key: MISSIONS_KEY }))
    })

    expect(await screen.findByRole("alert")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Load the saved version" }))
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.getByRole("heading", { name: "Choose your checks" })).toBeTruthy()
  })

  it("works for the visit and says so when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("button", { name: "Start the browser mission" }))
    expect(screen.getByText(/not saving site data/)).toBeTruthy()
    expect(screen.getByText("The countdown display")).toBeTruthy()
    fireEvent.click(screen.getByRole("checkbox", { name: "src/countdown.ts" }))
    expect((screen.getByRole("checkbox", { name: "src/countdown.ts" }) as HTMLInputElement).checked).toBe(true)
  })
})

describe("MissionClient project extension", () => {
  it("records a self-reported completion only after every rubric item and the confirmation", async () => {
    render(<MissionClient missionId="launch-sequence" lessons={lessons} />)
    fireEvent.click(await screen.findByRole("tab", { name: /Your project/ }))

    const record = screen.getByRole("button", { name: "Record project completion" }) as HTMLButtonElement
    expect(record.disabled).toBe(true)
    for (const item of launchSequence.project.rubric) {
      fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(item.label) }))
    }
    expect(record.disabled).toBe(true)
    fireEvent.click(screen.getByRole("checkbox", { name: "I completed and checked these steps myself." }))
    expect(record.disabled).toBe(false)
    fireEvent.click(record)

    expect(screen.getByText("Project completed (self-reported)")).toBeTruthy()
    expect(screen.getByText(/not an independent assessment/)).toBeTruthy()
    expect(stored().rewards["mission:launch-sequence:project"].evidence).toBe("self-reported")
    expect(screen.getByRole("tab", { name: /Your project/ }).textContent).toContain("Completed (self-reported)")
  })
})
