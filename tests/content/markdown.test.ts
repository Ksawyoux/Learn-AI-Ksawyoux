import { describe, expect, it } from "vitest"
import { bodyToMarkdown, estimateTokens } from "@/lib/content/markdown"

describe("bodyToMarkdown", () => {
  it("unwraps platform tabs into a heading per track", () => {
    const out = bodyToMarkdown(
      [
        "<PlatformTabs>",
        '  <Track platform="claude">',
        "",
        "Write it as a skill.",
        "",
        "  </Track>",
        '  <Track platform="codex">',
        "",
        "Write it into AGENTS.md.",
        "",
        "  </Track>",
        "</PlatformTabs>",
      ].join("\n"),
    )

    expect(out).toContain("### Claude Code")
    expect(out).toContain("### Codex")
    expect(out).toContain("Write it as a skill.")
    expect(out).toContain("Write it into AGENTS.md.")
    expect(out).not.toContain("<Track")
    expect(out).not.toContain("PlatformTabs")
  })

  /*
   * A track carries its own `##` headings, so a track rendered at `###` would be
   * outranked by its own children and the outline would invert.
   */
  it("demotes headings inside a track so the track outranks them", () => {
    const out = bodyToMarkdown(
      [
        '<Track platform="claude">',
        "",
        "## Producing a report",
        "",
        "### A detail",
        "",
        "</Track>",
        "",
        "## Back at top level",
      ].join("\n"),
    )

    expect(out).toContain("#### Producing a report")
    expect(out).toContain("##### A detail")
    expect(out).toContain("\n## Back at top level")
  })

  /*
   * Lessons show file contents that legitimately contain markdown headings and
   * component-looking text. Rewriting inside a fence would corrupt the sample.
   */
  it("leaves fenced content untouched", () => {
    const out = bodyToMarkdown(
      [
        "~~~",
        "## This is a heading in a file the reader is being shown",
        '<Diagram id="not-real" />',
        "~~~",
      ].join("\n"),
    )

    expect(out).toContain(
      "## This is a heading in a file the reader is being shown",
    )
    expect(out).toContain('<Diagram id="not-real" />')
  })

  it("keeps a fenced block inside a track from triggering the heading shift", () => {
    const out = bodyToMarkdown(
      ['<Track platform="codex">', "", "~~~", "## Inside a fence", "~~~", "", "</Track>"].join("\n"),
    )

    expect(out).toContain("## Inside a fence")
    expect(out).not.toContain("#### Inside a fence")
  })

  it("renders captions for diagrams and labs rather than dropping them", () => {
    const out = bodyToMarkdown(
      [
        '<Diagram id="chain-vs-monolith" caption="Asked once and asked as a chain." />',
        '<Lab id="chain-reliability" caption="Independent failures are assumed." />',
      ].join("\n"),
    )

    expect(out).toContain(
      "_Diagram (chain-vs-monolith) — Asked once and asked as a chain._",
    )
    expect(out).toContain(
      "_Interactive lab (chain-reliability) — Independent failures are assumed._",
    )
  })

  it("turns a security note into a section of its own", () => {
    const out = bodyToMarkdown(
      ["<SecurityNote>", "Every seam is an injection point.", "</SecurityNote>"].join("\n"),
    )

    expect(out).toContain("## Security")
    expect(out).toContain("Every seam is an injection point.")
    expect(out).not.toContain("SecurityNote")
  })

  it("renders a demo as a console transcript", () => {
    const out = bodyToMarkdown('<Demo id="why-terminal-agents:claude" />')

    expect(out).toContain("```console")
    expect(out).toContain("$ claude")
    expect(out).toContain("Claude Code v2.1.234")
  })

  it("drops an unknown demo id instead of emitting an empty block", () => {
    const out = bodyToMarkdown('<Demo id="does-not-exist" />')

    expect(out.trim()).toBe("")
  })

  it("leaves ordinary prose and tables alone", () => {
    const body = [
      "Some prose with **bold** and `code`.",
      "",
      "| a | b |",
      "|---|---|",
      "| 1 | 2 |",
    ].join("\n")

    expect(bodyToMarkdown(body).trim()).toBe(body)
  })
})

describe("estimateTokens", () => {
  it("scales with length and never returns zero for real content", () => {
    expect(estimateTokens("")).toBe(0)
    expect(estimateTokens("a")).toBe(1)
    expect(estimateTokens("a".repeat(400))).toBe(100)
  })
})
