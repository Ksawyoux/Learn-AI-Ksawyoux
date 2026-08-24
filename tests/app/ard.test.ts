import { describe, expect, it } from "vitest"
import { buildAiCatalog } from "@/lib/content/ard"
import { buildServerCard } from "@/lib/content/mcp"
import { SITE_ORIGIN } from "@/lib/site"

const catalog = buildAiCatalog()
const domain = new URL(SITE_ORIGIN).hostname

describe("ARD manifest", () => {
  it("declares the spec version and a host block", () => {
    expect(catalog.specVersion).toBe("1.0")
    expect(catalog.host.displayName).toBeTruthy()
    expect(catalog.host.identifier).toBe(domain)
  })

  /*
   * The spec is explicit that the namespace identifier is `air` and the
   * publisher segment is an FQDN — not an origin, so no scheme and no slashes.
   * The older ai-catalog page still shows `urn:ai:`, which is what this guards.
   */
  it("gives every entry a well-formed urn:air identifier", () => {
    for (const entry of catalog.entries) {
      expect(entry.identifier).toMatch(
        new RegExp(`^urn:air:${domain.replace(/\./g, "\\.")}:[a-z-]+:[a-z-]+$`),
      )
      expect(entry.identifier).not.toContain("://")
      expect(entry.identifier.startsWith("urn:ai:")).toBe(false)
    }
  })

  it("uses unique identifiers", () => {
    const ids = catalog.entries.map((entry) => entry.identifier)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("carries an IANA media type and exactly one of url or data", () => {
    for (const entry of catalog.entries) {
      expect(entry.type).toMatch(/^[a-z]+\/[a-z0-9.+-]+$/)
      expect(entry.url).toBeTruthy()
      expect(entry).not.toHaveProperty("data")
    }
  })

  it("keeps 2 to 5 representative queries per entry", () => {
    for (const entry of catalog.entries) {
      expect(entry.representativeQueries.length).toBeGreaterThanOrEqual(2)
      expect(entry.representativeQueries.length).toBeLessThanOrEqual(5)
      for (const query of entry.representativeQueries) {
        expect(query.trim().length).toBeGreaterThan(0)
      }
    }
  })

  /*
   * A catalogue is read by agents deciding what to connect to, so an entry
   * pointing off-origin or at a path this build never writes is worse than an
   * absent entry. The build enforces the same thing and fails on a mismatch.
   */
  it("advertises only same-origin URLs", () => {
    for (const entry of catalog.entries) {
      expect(new URL(entry.url).origin).toBe(SITE_ORIGIN)
    }
  })

  /*
   * A catalogue reader GETs the entry URL. The /mcp endpoint only answers
   * JSON-RPC POSTs and returns 405 to a GET, so the entry has to name the card
   * — and the card is what carries the transport URL onward.
   */
  it("points the MCP entry at the card, which in turn names the endpoint", () => {
    const mcp = catalog.entries.find((entry) =>
      entry.type.includes("mcp-server-card"),
    )

    expect(mcp).toBeDefined()
    expect(mcp!.url).toBe(`${SITE_ORIGIN}/.well-known/mcp/server-card.json`)
    expect(mcp!.url).not.toBe(`${SITE_ORIGIN}/mcp`)

    expect(buildServerCard("1.0.0").transport.url).toBe(`${SITE_ORIGIN}/mcp`)
  })
})
