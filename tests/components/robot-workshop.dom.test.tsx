/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { RobotWorkshop } from "@/components/robot/RobotWorkshop"
import { PROGRESS_KEY, createEmptyProgress, markLessonExplored } from "@/lib/progress"
import { ROBOT_PROFILE_KEY, createRobotProfile, type RobotProfile } from "@/lib/robot/profile"
import type { RobotCourse } from "@/lib/robot/rules"

const course: RobotCourse = {
  paths: [
    {
      id: "orientation",
      label: "Orientation",
      lessons: [
        { id: "install", title: "Install your agent", href: "/learn/orientation/install", capabilities: ["runs-terminal-agent"] },
        { id: "first-task", title: "Your first task", href: "/learn/orientation/first-task", capabilities: [] },
      ],
    },
    {
      id: "ai-user",
      label: "AI User",
      lessons: [{ id: "context", title: "The context window", href: "/learn/ai-user/context", capabilities: [] }],
    },
  ],
}

function storeProfile(profile: Partial<RobotProfile>) {
  window.localStorage.setItem(
    ROBOT_PROFILE_KEY,
    JSON.stringify({ ...createRobotProfile(), created: true, name: "Bolt", ...profile }),
  )
}

function storedProfile(): RobotProfile {
  return JSON.parse(window.localStorage.getItem(ROBOT_PROFILE_KEY) ?? "null")
}

function storeExplored(...ids: string[]) {
  const progress = ids.reduce(
    (current, id) => markLessonExplored(current, id, "2026-09-22T10:00:00.000Z"),
    createEmptyProgress(),
  )
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
}

beforeEach(() => {
  window.localStorage.clear()
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    callback(0)
    return 0
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("RobotWorkshop setup", () => {
  it("validates the name and saves a new robot at the end of setup", async () => {
    render(<RobotWorkshop course={course} />)

    const name = await screen.findByLabelText("Name")
    fireEvent.change(name, { target: { value: "   " } })
    expect(screen.getByText("Give your robot a name.")).toBeTruthy()
    expect((screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement).disabled).toBe(true)

    fireEvent.change(name, { target: { value: "x".repeat(25) } })
    expect(screen.getByText("Use 24 characters or fewer.")).toBeTruthy()

    fireEvent.change(name, { target: { value: "  Zoë 🤖 " } })
    expect(screen.getByLabelText("5 of 24 characters")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))

    fireEvent.click(screen.getByRole("radio", { name: /Vector/ }))
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    fireEvent.click(screen.getByRole("radio", { name: /Cobalt/ }))
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    fireEvent.click(screen.getByRole("button", { name: "Save Zoë 🤖" }))

    expect(storedProfile()).toMatchObject({
      created: true,
      name: "Zoë 🤖",
      appearance: { chassis: "vector", palette: "cobalt" },
    })
    expect(await screen.findByRole("tab", { name: "Appearance" })).toBeTruthy()
  })

  it("keeps the robot for the visit and says so when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    render(<RobotWorkshop course={course} />)
    await screen.findByLabelText("Name")
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    fireEvent.click(screen.getByRole("button", { name: "Save Byte" }))

    expect(await screen.findByRole("tab", { name: "Appearance" })).toBeTruthy()
    expect(screen.getByText(/your robot lasts for this visit only/)).toBeTruthy()
  })
})

describe("RobotWorkshop editing", () => {
  it("applies or cancels a draft", async () => {
    storeProfile({})
    render(<RobotWorkshop course={course} />)

    fireEvent.click(await screen.findByRole("radio", { name: /Moss/ }))
    expect(screen.getByText("Unsaved changes")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
    expect(screen.queryByText("Unsaved changes")).toBeNull()
    expect((screen.getByRole("radio", { name: /Ember/ }) as HTMLInputElement).checked).toBe(true)

    fireEvent.click(screen.getByRole("radio", { name: /Solar/ }))
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sol" } })
    fireEvent.click(screen.getByRole("button", { name: "Apply" }))
    expect(storedProfile()).toMatchObject({ name: "Sol", appearance: { palette: "solar" } })
  })

  it("moves between tabs with the arrow keys", async () => {
    storeProfile({})
    render(<RobotWorkshop course={course} />)

    const appearance = await screen.findByRole("tab", { name: "Appearance" })
    appearance.focus()
    fireEvent.keyDown(appearance, { key: "ArrowRight" })
    const upgrades = screen.getByRole("tab", { name: "Upgrades" })
    expect(upgrades.getAttribute("aria-selected")).toBe("true")
    expect(document.activeElement).toBe(upgrades)
    fireEvent.keyDown(upgrades, { key: "End" })
    expect(screen.getByRole("tab", { name: "Abilities" }).getAttribute("aria-selected")).toBe("true")
  })

  it("previews an unearned part without equipping or saving it", async () => {
    storeProfile({})
    render(<RobotWorkshop course={course} />)

    fireEvent.click(await screen.findByRole("tab", { name: "Upgrades" }))
    const orientation = screen.getByRole("region", { name: /Orientation/ })
    expect(within(orientation).getByText("0 of 2 lessons explored")).toBeTruthy()
    fireEvent.click(within(orientation).getAllByRole("button", { name: "Preview" })[1])

    expect(screen.getByText(/Previewing Core ring/)).toBeTruthy()
    expect(screen.getByRole("img", { name: /wearing a core ring/ })).toBeTruthy()
    expect((screen.getByRole("button", { name: "Apply" }) as HTMLButtonElement).disabled).toBe(true)
    expect(storedProfile().equippedUpgrades).toEqual({})
    expect(within(orientation).getByRole("link", { name: /Next lesson: Install your agent/ })).toBeTruthy()
  })

  it("shows ability evidence honestly", async () => {
    storeProfile({})
    storeExplored("install")
    render(<RobotWorkshop course={course} />)

    fireEvent.click(await screen.findByRole("tab", { name: "Abilities" }))
    const terminal = screen.getByRole("heading", { name: "Terminal core" }).closest("li") as HTMLElement
    expect(within(terminal).getByText(/Yes, lesson explored/)).toBeTruthy()
    expect(within(terminal).getByText("No exercise available yet")).toBeTruthy()
    expect(within(terminal).getByRole("link", { name: /Revisit Install your agent/ })).toBeTruthy()
  })
})

describe("RobotWorkshop milestone journey", () => {
  it("turns a finished region into one reward, an upgrade choice, and a saved look", async () => {
    storeProfile({})
    storeExplored("install", "first-task")
    const { unmount } = render(<RobotWorkshop course={course} />)

    expect(await screen.findByText("Scout form and three upgrades earned")).toBeTruthy()
    const earnedAt = storedProfile().unlocks["stage:scout"].earnedAt
    expect(storedProfile().ownedUpgrades).toEqual(["terminal-badge", "core-ring", "tool-capsule"])

    fireEvent.click(screen.getByRole("button", { name: "Choose an upgrade" }))
    expect(screen.getByRole("tab", { name: "Upgrades" }).getAttribute("aria-selected")).toBe("true")
    expect(document.activeElement?.id).toBe("robot-region-orientation")
    expect(screen.queryByText("Scout form and three upgrades earned")).toBeNull()

    fireEvent.click(screen.getByRole("radio", { name: /Core ring/ }))
    fireEvent.click(screen.getByRole("tab", { name: "Appearance" }))
    fireEvent.click(screen.getByRole("radio", { name: /Scout/ }))
    fireEvent.click(screen.getByRole("button", { name: "Apply" }))
    unmount()

    render(<RobotWorkshop course={course} />)
    expect(await screen.findByRole("img", { name: /Bolt: .* in Scout form, .* wearing a core ring\./ })).toBeTruthy()
    expect(screen.queryByText("Scout form and three upgrades earned")).toBeNull()
    expect(storedProfile().unlocks["stage:scout"].earnedAt).toBe(earnedAt)
    expect(Object.keys(storedProfile().unlocks)).toHaveLength(4)
  })

  it("picks up a reward earned in another tab", async () => {
    storeProfile({})
    render(<RobotWorkshop course={course} />)
    await screen.findByRole("tab", { name: "Appearance" })

    act(() => {
      storeExplored("context")
      window.dispatchEvent(new StorageEvent("storage", { key: PROGRESS_KEY }))
    })
    expect(await screen.findByText("Navigator form and three upgrades earned")).toBeTruthy()
  })

  it("deletes the robot only after confirmation and leaves lesson progress alone", async () => {
    storeProfile({})
    storeExplored("install")
    render(<RobotWorkshop course={course} />)

    fireEvent.click(await screen.findByRole("button", { name: "Delete robot…" }))
    expect(screen.getByText(/Lesson progress is kept/)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Delete robot" }))

    expect(window.localStorage.getItem(ROBOT_PROFILE_KEY)).toBeNull()
    expect(window.localStorage.getItem(PROGRESS_KEY)).toContain("install")
    expect(await screen.findByRole("heading", { name: "Name your robot" })).toBeTruthy()
  })
})
