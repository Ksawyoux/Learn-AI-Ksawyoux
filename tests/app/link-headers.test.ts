import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * `public/_headers` is read by the Cloudflare asset handler, not by anything in
 * the bundle, so nothing else in this suite would notice it breaking. These
 * assertions encode what was measured against `wrangler dev` rather than what
 * the syntax appears to promise.
 */
const source = readFileSync(join(process.cwd(), "public", "_headers"), "utf8")

type Rule = { path: string; headers: Record<string, string> }

function parseRules(): Rule[] {
  const rules: Rule[] = []

  for (const raw of source.split("\n")) {
    const line = raw.trimEnd()
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue

    if (!raw.startsWith(" ") && !raw.startsWith("\t")) {
      rules.push({ path: line.trim(), headers: {} })
      continue
    }

    const match = line.trim().match(/^([A-Za-z-]+):\s*(.+)$/)
    const current = rules.at(-1)
    if (match && current) current.headers[match[1].toLowerCase()] = match[2]
  }

  return rules
}

/** Split one Link header into its comma-separated link-values. */
function linkValues(header: string): string[] {
  return header
    .split(/,(?=\s*<)/)
    .map((value) => value.trim())
    .filter(Boolean)
}

function relOf(value: string): string | null {
  return value.match(/rel="([^"]+)"/)?.[1] ?? null
}

const rules = parseRules()
const linkRules = rules.filter((rule) => rule.headers.link !== undefined)

describe("public/_headers", () => {
  it("declares the rules the deployment expects", () => {
    expect(rules.map((rule) => rule.path)).toEqual(["/*", "/.well-known/*", "/"])
  })

  /*
   * The handler applies every matching rule and concatenates their link-values
   * into one header — it does not override. Naming the same relation in both /*
   * and / served it twice, which is how this test came to exist.
   */
  it("never repeats a relation the wildcard rule already sets", () => {
    const wildcard = linkRules.find((rule) => rule.path === "/*")
    expect(wildcard).toBeDefined()

    const wildcardRels = new Set(
      linkValues(wildcard!.headers.link).map(relOf).filter(Boolean),
    )

    for (const rule of linkRules.filter((r) => r.path !== "/*")) {
      for (const value of linkValues(rule.headers.link)) {
        expect(wildcardRels.has(relOf(value))).toBe(false)
      }
    }
  })

  /*
   * A wildcard canonical would tell a crawler every page on the site collapses
   * into whichever target it names.
   */
  it("scopes rel=canonical to the exact homepage path", () => {
    for (const rule of linkRules) {
      const hasCanonical = linkValues(rule.headers.link).some(
        (value) => relOf(value) === "canonical",
      )
      if (hasCanonical) expect(rule.path).toBe("/")
    }
  })

  /*
   * Relative references resolve against the request URL, so the file stays
   * correct on every origin the site is served from — no build-time host needed.
   */
  it("targets only same-origin relative references", () => {
    for (const rule of linkRules) {
      for (const value of linkValues(rule.headers.link)) {
        const target = value.match(/^<([^>]+)>/)?.[1]
        expect(target).toBeDefined()
        expect(target!.startsWith("/")).toBe(true)
        expect(target!.startsWith("//")).toBe(false)
      }
    }
  })

  /*
   * An agent that follows a broken hint discounts the next one. Every target
   * here must be a path the export actually writes.
   */
  it("points only at resources this site serves", () => {
    const served = new Set(["/", "/icon.svg", "/learn", "/patterns"])

    for (const rule of linkRules) {
      for (const value of linkValues(rule.headers.link)) {
        const target = value.match(/^<([^>]+)>/)?.[1]
        expect(served.has(target!)).toBe(true)
      }
    }
  })

  /*
   * ARD requires the catalogue be readable cross-origin, and a registry fetching
   * it from a browser context gets an opaque failure without this.
   */
  it("allows cross-origin reads of the discovery documents", () => {
    const wellKnown = rules.find((rule) => rule.path === "/.well-known/*")

    expect(wellKnown).toBeDefined()
    expect(wellKnown!.headers["access-control-allow-origin"]).toBe("*")
  })
})
