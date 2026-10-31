import { describe, expect, it } from "vitest"
import { getRegistry } from "@/lib/content/registry"
import { buildInventoryCatalog } from "@/lib/inventory/catalog"
import { inventoryIndexMarkdown } from "@/lib/inventory/markdown"

describe("inventory catalog from published content", () => {
  const registry = getRegistry()
  const { items, issues } = buildInventoryCatalog(registry)

  it("derives exactly one asset per published lesson with no validation issues", () => {
    expect(issues).toEqual([])
    expect(items).toHaveLength(Object.keys(registry.lessons).length)
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length)
    expect(new Set(items.map((item) => item.filename)).size).toBe(items.length)
  })

  it("uses stable lesson-slot identities and curriculum order", () => {
    for (const item of items) expect(item.id).toBe(`lesson:${item.lessonId}:reusable`)
    expect(items.map((item) => item.order)).toEqual(items.map((_, index) => index))
  })

  it("exports readable markdown with no component wrappers", () => {
    for (const item of items) {
      expect(item.markdown.startsWith(`# ${item.title}\n\n`)).toBe(true)
      expect(item.markdown).toContain(item.lessonHref)
      expect(item.markdown).not.toMatch(/<\/?ReusableAsset/)
      expect(item.body.length).toBeGreaterThan(0)
      expect(item.filename).toBe(`${item.lessonId}-${item.type}.md`)
    }
  })

  it("keeps fences balanced in every export", () => {
    for (const item of items) {
      const fences = item.markdown.split("\n").filter((line) => /^\s*(~~~|```)/.test(line))
      expect(fences.length % 2, item.lessonId).toBe(0)
    }
  })

  it("gives every asset a descriptive title, falling back to the lesson title", () => {
    const byLesson = Object.fromEntries(items.map((item) => [item.lessonId, item.title]))
    expect(byLesson["reading-the-diff"]).toBe("Behavioral Diff Review Checklist")
    expect(byLesson["project-memory"]).toBe("Project Memory")
    expect(byLesson["planning-before-execution"]).toBe("Plan Contract")
    for (const title of Object.values(byLesson)) expect(title.length).toBeGreaterThan(3)
  })

  it("hashes content, not the site origin, into the revision", () => {
    const again = buildInventoryCatalog(registry).items
    expect(again.map((item) => item.revision)).toEqual(items.map((item) => item.revision))
    for (const item of items) expect(item.revision).toMatch(/^[0-9a-f]{12}$/)
  })

  it("lists every collectable asset in the index twin", () => {
    const markdown = inventoryIndexMarkdown(items)
    for (const item of items) expect(markdown).toContain(`(/inventory/${item.lessonId})`)
  })
})
