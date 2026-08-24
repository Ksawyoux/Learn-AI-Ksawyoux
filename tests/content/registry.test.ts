import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { buildRegistry, ContentValidationError } from "@/lib/content/registry"

const VALID = fileURLToPath(
  new URL("../fixtures/registry-valid", import.meta.url),
)
const INVALID = fileURLToPath(
  new URL("../fixtures/content", import.meta.url),
)

describe("buildRegistry", () => {
  it("throws ContentValidationError when any document is invalid", () => {
    expect(() => buildRegistry(INVALID)).toThrow(ContentValidationError)
  })

  it("lists every issue on the thrown error", () => {
    try {
      buildRegistry(INVALID)
      expect.unreachable("should have thrown")
    } catch (error) {
      expect(error).toBeInstanceOf(ContentValidationError)
      expect((error as ContentValidationError).issues.length).toBeGreaterThan(0)
    }
  })

  it("indexes lessons and patterns by id when content is valid", () => {
    const registry = buildRegistry(VALID)
    expect(registry.lessons["valid-lesson"]).toBeDefined()
    expect(registry.patterns["valid-pattern"]).toBeDefined()
    expect(registry.diagrams["fixture-diagram"]?.description).toBe(
      "A diagram used to verify registry exposure.",
    )
    expect(registry.lessons["valid-lesson"]?.reusableAssetSource).toBe(
      '<ReusableAsset type="template">A starter instruction file.</ReusableAsset>',
    )
  })

  it("builds a search index covering lessons and patterns", () => {
    const registry = buildRegistry(VALID)
    const kinds = registry.searchIndex.map((d) => d.kind)
    expect(kinds).toContain("lesson")
    expect(kinds).toContain("pattern")
  })

  it("gives every search entry a resolvable href", () => {
    const registry = buildRegistry(VALID)
    for (const doc of registry.searchIndex) {
      expect(doc.href.startsWith("/learn/") || doc.href.startsWith("/patterns/")).toBe(
        true,
      )
    }
  })
})
