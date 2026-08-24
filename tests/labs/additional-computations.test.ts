import { describe, expect, it } from "vitest"
import {
  chunkDocument,
  computeEvalSampleSize,
  computeMemoryBudget,
  isChunkBoundaryBroken,
  rankCorpus,
} from "@/lib/content/lab-computations"

describe("memory budget computation", () => {
  it("compares selected strategy and full-buffer arithmetic", () => {
    const result = computeMemoryBudget({
      turns: 20,
      tokensPerTurn: 600,
      contextBudget: 32000,
      strategy: "sliding-window",
      windowSize: 4,
      compression: 0.15,
      retrieveK: 3,
    })

    expect(result.contexts[0]).toBe(2100)
    expect(result.contexts[19]).toBe(3900)
    expect(result.fullBufferContexts[19]).toBe(13500)
    expect(result.selectedCumulative).toBe(74400)
    expect(result.fullBufferCumulative).toBe(156000)
    expect(result.selectedOverflowTurn).toBeNull()
    expect(result.fullBufferOverflowTurn).toBeNull()
    expect(result.selectedToFullRatio).toBeCloseTo(75000 / 156000)
  })

  it("reports the first turn over a small budget", () => {
    const result = computeMemoryBudget({
      turns: 30,
      tokensPerTurn: 2000,
      contextBudget: 8000,
      strategy: "full-buffer",
      windowSize: 4,
      compression: 0.15,
      retrieveK: 3,
    })

    expect(result.selectedOverflowTurn).toBe(4)
    expect(result.fullBufferOverflowTurn).toBe(4)
  })
})

describe("evaluation sample-size computation", () => {
  it("rounds the two-proportion estimate up and exposes confidence rows", () => {
    const result = computeEvalSampleSize({
      baseline: 0.9,
      delta: 0.05,
      confidence: 0.95,
      power: 0.8,
      available: 50,
    })

    expect(result.casesPerArm).toBe(686)
    expect(result.totalCases).toBe(1372)
    expect(result.confidenceRows.map((row) => row.confidence)).toEqual([0.8, 0.9, 0.95, 0.99])
    expect(result.detectableDelta).toBeGreaterThan(0.05)
    expect(result.detectableDelta).toBeLessThan(0.3)
  })
})

describe("preview chunking port", () => {
  it("keeps heading chunks clean and resolves their source sections", () => {
    const result = chunkDocument("heading", 240)

    expect(result.chunks).toHaveLength(6)
    expect(result.cutMidIdea).toBe(0)
    expect(result.chunks[1].text.startsWith("## When to revert")).toBe(true)
    expect(result.chunks[1].citation).toBe("reverting-a-release.md § When to revert")
  })

  it("marks fixed chunks that cross headings or hard boundaries", () => {
    const result = chunkDocument("fixed", 240)

    expect(result.chunks.length).toBeGreaterThan(1)
    expect(result.cutMidIdea).toBeGreaterThan(0)
    expect(result.chunks.some(isChunkBoundaryBroken)).toBe(true)
    expect(result.averageSize).toBe(Math.round(result.chunks.reduce((sum, chunk) => sum + chunk.text.length, 0) / result.chunks.length))
  })
})

describe("preview retrieval ranking port", () => {
  it("keeps semantic ranking deterministic and filters superseded documents", () => {
    const semantic = rankCorpus(0, "semantic", false, false)
    const filtered = rankCorpus(0, "semantic", false, true)

    expect(semantic.ranked[0].index).toBe(1)
    expect(semantic.correctRank).toBe(2)
    expect(filtered.ranked.some((entry) => entry.index === 1)).toBe(false)
    expect(filtered.ranked).toHaveLength(7)
  })

  it("lets expansion change lexical ranking while hybrid uses RRF", () => {
    const bare = rankCorpus(0, "lexical", false, false)
    const expanded = rankCorpus(0, "lexical", true, false)
    const hybrid = rankCorpus(0, "hybrid", true, true)

    expect(bare.ranked[0].index).toBe(1)
    expect(expanded.ranked[0].index).toBe(0)
    expect(hybrid.unit).toBe("rrf")
    expect(hybrid.ranked).toHaveLength(7)
  })
})
