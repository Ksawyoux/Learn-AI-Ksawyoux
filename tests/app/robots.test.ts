import { describe, expect, it } from "vitest"
import { CONTENT_SIGNAL, ROBOTS_RULES, renderRobotsTxt } from "@/lib/robots"
import { SITE_ORIGIN } from "@/lib/site"

const text = renderRobotsTxt()
const lines = text.split("\n")

/** Directive values, ignoring comments and blank lines. */
function directive(name: string): string[] {
  return lines
    .filter((line) => !line.startsWith("#"))
    .map((line) => line.match(new RegExp(`^${name}:\\s*(.+)$`, "i"))?.[1])
    .filter((value): value is string => value !== undefined)
}

describe("robots.txt", () => {
  it("serves a single wildcard group that allows the whole site", () => {
    expect(directive("User-agent")).toEqual(["*"])
    expect(directive("Allow")).toContain("/")
  })

  /*
   * The invariant, not today's values: RFC 9309 matches by path prefix, so a
   * disallow rule that any of these URLs starts with takes them out of the
   * index. Blocking `/_next/` is the common version of this mistake — it
   * withholds the CSS and JS, and the crawler judges a page it could not render.
   */
  it("never blocks a lesson or the assets needed to render one", () => {
    const mustStayCrawlable = [
      "/",
      "/learn",
      "/learn/agentic-system-design/chaining-steps",
      "/patterns",
      "/_next/static/chunks/main.js",
      "/_next/static/css/app.css",
    ]

    for (const prefix of directive("Disallow")) {
      for (const url of mustStayCrawlable) {
        expect(url.startsWith(prefix)).toBe(false)
      }
    }
  })

  it("points at a sitemap on this same host", () => {
    const [sitemap, ...rest] = directive("Sitemap")

    expect(rest).toHaveLength(0)
    expect(sitemap).toBe(`${SITE_ORIGIN}/sitemap.xml`)
    expect(new URL(sitemap).origin).toBe(SITE_ORIGIN)
  })
})

describe("Content Signals", () => {
  it("declares all three signals exactly once, inside the group", () => {
    const signals = directive("Content-Signal")
    expect(signals).toEqual([CONTENT_SIGNAL])

    /*
     * The directive is scoped to a user-agent group, so it has to sit after the
     * User-agent line rather than in the preamble.
     */
    const agentAt = lines.findIndex((line) => line.startsWith("User-agent:"))
    const signalAt = lines.findIndex((line) => line.startsWith("Content-Signal:"))
    expect(agentAt).toBeGreaterThanOrEqual(0)
    expect(signalAt).toBe(agentAt + 1)
  })

  it("uses only the three defined signals and yes/no values", () => {
    const parsed = CONTENT_SIGNAL.split(",").map((pair) => {
      const [key, value] = pair.split("=").map((piece) => piece.trim())
      return { key, value }
    })

    expect(parsed.map((entry) => entry.key).sort()).toEqual([
      "ai-input",
      "ai-train",
      "search",
    ])

    for (const { value } of parsed) {
      expect(["yes", "no"]).toContain(value)
    }
  })

  /*
   * The build serves a markdown representation to any agent that asks for one.
   * Declaring ai-input=no while doing that would be inviting agents in and then
   * asking them not to use what they read — if that combination is ever wanted,
   * it should be a deliberate edit here, not a drift.
   */
  it("keeps ai-input consistent with serving markdown to agents", () => {
    expect(CONTENT_SIGNAL).toContain("ai-input=yes")
  })

  it("explains each signal in a preamble comment", () => {
    for (const signal of ["search", "ai-input", "ai-train"]) {
      expect(text).toMatch(new RegExp(`^# ${signal}:`, "m"))
    }
  })
})

describe("rule data", () => {
  it("renders every declared rule into the file", () => {
    for (const path of ROBOTS_RULES.allow) {
      expect(directive("Allow")).toContain(path)
    }
    for (const path of ROBOTS_RULES.disallow) {
      expect(directive("Disallow")).toContain(path)
    }
  })
})
