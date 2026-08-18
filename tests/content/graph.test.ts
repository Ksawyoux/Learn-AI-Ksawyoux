import { describe, expect, it } from "vitest"
import { buildGraph } from "@/lib/content/graph"
import type { LessonDoc, PatternDoc } from "@/lib/content/types"

function lesson(
  id: string,
  overrides: Partial<LessonDoc["frontmatter"]> = {},
): LessonDoc {
  return {
    filePath: `lessons/orientation/${id}.mdx`,
    body: "",
    frontmatter: {
      lesson_id: id,
      title: id,
      summary: "s",
      level: 0,
      path: "orientation",
      duration_minutes: 10,
      prerequisites: [],
      capabilities_unlocked: ["c"],
      related_patterns: [],
      reusable_asset_type: "template",
      status: "published",
      ...overrides,
    },
  }
}

function pattern(id: string, overrides = {}): PatternDoc {
  return {
    filePath: `patterns/${id}.mdx`,
    body: "",
    frontmatter: {
      pattern_id: id,
      name: id,
      summary: "s",
      category: "safety",
      complexity: "beginner",
      related_level: 1,
      combines_with: [],
      alternatives: [],
      status: "published",
      ...overrides,
    },
  }
}

describe("buildGraph", () => {
  it("orders a linear chain by prerequisite", () => {
    const graph = buildGraph(
      [lesson("c", { prerequisites: ["b"] }), lesson("b", { prerequisites: ["a"] }), lesson("a")],
      [],
    )
    expect(graph.issues).toEqual([])
    expect(graph.pathOrder.orientation).toEqual(["a", "b", "c"])
  })

  it("derives prev and next from the order", () => {
    const graph = buildGraph(
      [lesson("a"), lesson("b", { prerequisites: ["a"] })],
      [],
    )
    expect(graph.prevNext.a).toEqual({ prev: null, next: "b" })
    expect(graph.prevNext.b).toEqual({ prev: "a", next: null })
  })

  it("breaks ties deterministically by level then id", () => {
    const graph = buildGraph(
      [lesson("zebra", { level: 0 }), lesson("apple", { level: 1 })],
      [],
    )
    expect(graph.pathOrder.orientation).toEqual(["zebra", "apple"])
  })

  it("reports a dangling prerequisite", () => {
    const graph = buildGraph([lesson("a", { prerequisites: ["ghost"] })], [])
    expect(graph.issues[0].message).toMatch(/ghost/)
    expect(graph.issues[0].field).toBe("prerequisites")
  })

  it("reports a cycle", () => {
    const graph = buildGraph(
      [
        lesson("a", { prerequisites: ["b"] }),
        lesson("b", { prerequisites: ["a"] }),
      ],
      [],
    )
    expect(graph.issues.some((i) => /cycle/i.test(i.message))).toBe(true)
  })

  it("allows a prerequisite that crosses into another path", () => {
    const graph = buildGraph(
      [
        lesson("a"),
        lesson("b", { path: "ai-user", level: 1, prerequisites: ["a"] }),
      ],
      [],
    )
    expect(graph.issues).toEqual([])
    expect(graph.pathOrder["ai-user"]).toEqual(["b"])
  })

  it("reports an unresolvable related_patterns reference", () => {
    const graph = buildGraph(
      [lesson("a", { related_patterns: ["nope"] })],
      [pattern("real")],
    )
    expect(graph.issues.some((i) => i.field === "related_patterns")).toBe(true)
  })

  it("reports unresolvable combines_with and alternatives", () => {
    const graph = buildGraph(
      [],
      [pattern("a", { combines_with: ["ghost"], alternatives: ["phantom"] })],
    )
    const fields = graph.issues.map((i) => i.field)
    expect(fields).toContain("combines_with")
    expect(fields).toContain("alternatives")
  })

  it("excludes drafts from ordering", () => {
    const graph = buildGraph(
      [lesson("a"), lesson("d", { status: "draft" })],
      [],
    )
    expect(graph.pathOrder.orientation).toEqual(["a"])
  })

  it("orders lessons in the agentic system design path and resolves prev/next", () => {
    const graph = buildGraph(
      [
        lesson("critique", {
          path: "agentic-system-design",
          prerequisites: ["chain"],
        }),
        lesson("chain", { path: "agentic-system-design" }),
      ],
      [],
    )
    expect(graph.issues).toEqual([])
    expect(graph.pathOrder["agentic-system-design"]).toEqual(["chain", "critique"])
    expect(graph.prevNext.critique).toEqual({ prev: "chain", next: null })
  })
})
