import { describe, expect, it } from "vitest"
import {
  analyzeBody,
  LESSON_REQUIRED_SECTIONS,
  PATTERN_REQUIRED_SECTIONS,
} from "@/lib/content/body"

describe("analyzeBody", () => {
  it("collects level-2 headings in document order", () => {
    const facts = analyzeBody("## Outcome\ntext\n\n## Why It Matters\nmore")
    expect(facts.headings).toEqual(["Outcome", "Why It Matters"])
  })

  it("ignores headings that are not level 2", () => {
    const facts = analyzeBody("# Title\n### Deep\n## Outcome")
    expect(facts.headings).toEqual(["Outcome"])
  })

  it("detects both platform tracks", () => {
    const facts = analyzeBody(
      '<PlatformTabs>\n  <Track platform="claude">a</Track>\n  <Track platform="codex">b</Track>\n</PlatformTabs>',
    )
    expect(facts.platformTracks.sort()).toEqual(["claude", "codex"])
  })

  it("detects only the track that is present", () => {
    const facts = analyzeBody(
      '<PlatformTabs>\n  <Track platform="claude">a</Track>\n</PlatformTabs>',
    )
    expect(facts.platformTracks).toEqual(["claude"])
  })

  it("counts security notes", () => {
    const facts = analyzeBody(
      "<SecurityNote>one</SecurityNote>\n\n<SecurityNote>two</SecurityNote>",
    )
    expect(facts.securityNoteCount).toBe(2)
  })

  it("collects declared reusable asset types", () => {
    const facts = analyzeBody('<ReusableAsset type="template">x</ReusableAsset>')
    expect(facts.reusableAssetTypes).toEqual(["template"])
  })

  it("collects diagram references and their raw reusable asset source", () => {
    const asset = '<ReusableAsset type="architecture">\nA real asset\n</ReusableAsset>'
    const facts = analyzeBody(
      `<Diagram id="chain-vs-monolith" />\n\n${asset}`,
    )
    expect(facts.diagramIds).toEqual(["chain-vs-monolith"])
    expect(analyzeBody('<Lab id="chain-reliability" />').labIds).toEqual(["chain-reliability"])
    expect(facts.reusableAssetSources).toEqual([asset])
  })

  it("resolves expression-wrapped string literal ids, same as a plain string attribute", () => {
    const facts = analyzeBody('<Diagram id={"chain-vs-monolith"} />')
    expect(facts.diagramIds).toEqual(["chain-vs-monolith"])
    expect(analyzeBody('<Lab id={"chain-reliability"} />').labIds).toEqual(["chain-reliability"])
  })

  it("returns empty facts for an empty body", () => {
    const facts = analyzeBody("")
    expect(facts).toEqual({
      headings: [],
      platformTracks: [],
      securityNoteCount: 0,
      reusableAssetTypes: [],
      diagramIds: [],
      labIds: [],
      reusableAssetSources: [],
    })
  })
})

describe("required section lists", () => {
  it("requires eleven lesson sections", () => {
    expect(LESSON_REQUIRED_SECTIONS).toHaveLength(11)
    expect(LESSON_REQUIRED_SECTIONS).toContain("Implementation")
    expect(LESSON_REQUIRED_SECTIONS).toContain("Your Reusable Asset")
  })

  it("requires sixteen pattern sections including the two most often omitted", () => {
    expect(PATTERN_REQUIRED_SECTIONS).toHaveLength(16)
    expect(PATTERN_REQUIRED_SECTIONS).toContain("When Not To Use")
    expect(PATTERN_REQUIRED_SECTIONS).toContain("Failure Modes")
  })
})
