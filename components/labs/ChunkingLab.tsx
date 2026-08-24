"use client"

import { useMemo, useState } from "react"
import { chunkDocument, isChunkBoundaryBroken, type ChunkStrategy } from "@/lib/content/lab-computations"
import { LabNote, Slider, StatTiles } from "./shared"

const STRATEGIES: Array<{ id: ChunkStrategy; label: string }> = [
  { id: "fixed", label: "Fixed size" },
  { id: "overlap", label: "Fixed + overlap" },
  { id: "paragraph", label: "Paragraph" },
  { id: "heading", label: "Heading-aware" },
  { id: "sentence", label: "Sentence window" },
]

const VERDICTS: Record<ChunkStrategy, string> = {
  fixed: "Every boundary is arbitrary. Watch the numbered steps split — the reader gets step 2 without step 1, and the citation can only name a character range.",
  overlap: "Overlap repairs some hard cuts and buys index size in exchange. Note the repeated text: those near-duplicates now compete for the same top-k slots.",
  paragraph: "Boundaries are clean because the author put them there — but a procedure written as one paragraph stays one chunk, however long it is.",
  heading: "Every chunk is a section, ends where the author ended it, and carries a citation a reviewer can open. This is the default for technical documentation.",
  sentence: "Precise for fact lookup, wrong for procedures: step order is the content, and this strategy shreds it. Use it when you retrieve a sentence then expand around it.",
}

export function ChunkingLab() {
  const [strategy, setStrategy] = useState<ChunkStrategy>("heading")
  const [size, setSize] = useState(240)
  const result = useMemo(() => chunkDocument(strategy, size), [strategy, size])
  return (
    <div className="lab-stack">
      <LabNote>Source: <code>docs/knowledge/reverting-a-release.md</code> — a real runbook, 1,421 characters across 5 sections. Every number below is computed from the strategy you pick.</LabNote>
      <div className="lab-controls" role="group" aria-label="Chunking strategy">{STRATEGIES.map((item) => <button className="mini-button" type="button" key={item.id} aria-pressed={strategy === item.id} onClick={() => setStrategy(item.id)}>{item.label}</button>)}</div>
      {strategy === "fixed" || strategy === "overlap" ? <Slider id="chunk-size" label="Chunk size" min={120} max={600} step={20} value={size} onChange={setSize} display={size + " chars"} /> : null}
      <StatTiles items={[{ label: "Chunks", value: String(result.chunks.length), foot: "from 1 document" }, { label: "Avg size", value: result.averageSize + " chars", foot: "min " + result.minSize + " / max " + result.maxSize }, { label: "Cut mid-idea", value: result.cutMidIdea + " of " + result.chunks.length, emphasis: result.cutMidIdea > 0, foot: result.cutMidIdea === 0 ? "every boundary is clean" : "citation not checkable" }, { label: "Index text", value: result.indexedShare + "%", foot: "of the source, after overlap" }]} />
      <LabNote>{VERDICTS[strategy]}</LabNote>
      <div className="chunk-list">{result.chunks.map((chunk, index) => <article className="chunk-card" data-broken={isChunkBoundaryBroken(chunk) ? "true" : undefined} key={chunk.start + "-" + chunk.end}><div className="chunk-head"><span className="chunk-index">{index + 1}</span><span className="chunk-cite">{chunk.citation}</span><span className="chunk-meta">{chunk.text.length} chars</span></div><p className="chunk-text">{chunk.text.length > 260 ? chunk.text.slice(0, 260) + "…" : chunk.text}</p></article>)}</div>
    </div>
  )
}
