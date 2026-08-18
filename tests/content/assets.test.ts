import { describe, expect, it } from "vitest"
import { parseDiagramSpec } from "@/lib/content/assets"

const valid = {
  id: "chain-vs-monolith",
  title: "One prompt against four, on the same task",
  description: "A comparison of one large prompt and four contracted steps.",
  viewBox: [0, 0, 640, 320],
  bands: [{ label: "MONOLITHIC", y: 18 }],
  nodes: [
    {
      id: "n1",
      x: 12,
      y: 42,
      w: 146,
      h: 46,
      title: "Summarise",
      sub: "market report",
      tone: "default",
    },
  ],
  edges: [{ d: "M85 88 V 108", tone: "default", label: "structured output" }],
}

describe("diagram assets", () => {
  it("parses a valid diagram spec", () => {
    const result = parseDiagramSpec(valid, "assets/diagrams/chain-vs-monolith.json")
    expect(result.issues).toEqual([])
    expect(result.data).toEqual(valid)
  })

  it("requires a non-empty description", () => {
    const result = parseDiagramSpec(
      { ...valid, description: "" },
      "assets/diagrams/missing-description.json",
    )
    expect(result.data).toBeNull()
    expect(result.issues.some((issue) => issue.field === "description")).toBe(true)
  })

  it("rejects unknown tones", () => {
    const result = parseDiagramSpec(
      { ...valid, nodes: [{ ...valid.nodes[0], tone: "danger" }] },
      "assets/diagrams/unknown-tone.json",
    )
    expect(result.data).toBeNull()
    expect(result.issues.some((issue) => issue.field === "nodes.0.tone")).toBe(true)
  })

  it("accepts an edge with no label", () => {
    const result = parseDiagramSpec(
      { ...valid, edges: [{ d: "M85 88 V 108", tone: "default" }] },
      "assets/diagrams/unlabelled-edge.json",
    )
    expect(result.issues).toEqual([])
    expect(result.data?.edges[0].label).toBeUndefined()
  })

  it("rejects an empty edge label", () => {
    const result = parseDiagramSpec(
      { ...valid, edges: [{ d: "M85 88 V 108", tone: "default", label: "" }] },
      "assets/diagrams/empty-edge-label.json",
    )
    expect(result.data).toBeNull()
    expect(result.issues.some((issue) => issue.field === "edges.0.label")).toBe(true)
  })

  it("rejects unknown keys", () => {
    const result = parseDiagramSpec(
      { ...valid, extra: true },
      "assets/diagrams/unknown-key.json",
    )
    expect(result.data).toBeNull()
    expect(result.issues.some((issue) => issue.field === "extra")).toBe(true)
  })
})
