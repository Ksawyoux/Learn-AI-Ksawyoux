"use client"

import { useMemo, useState } from "react"
import { computeMemoryBudget, type MemoryStrategy } from "@/lib/content/lab-computations"
import { LabNote, Slider, StatTiles } from "./shared"

function pointsFor(values: readonly number[], max: number): string {
  return values.map((value, index) => {
    const x = 36 + (index / Math.max(1, values.length - 1)) * 528
    const y = 24 + (1 - value / max) * 146
    return x + "," + y
  }).join(" ")
}

export function MemoryBudget() {
  const [turns, setTurns] = useState(20)
  const [tokensPerTurn, setTokensPerTurn] = useState(600)
  const [contextBudget, setContextBudget] = useState(32000)
  const [strategy, setStrategy] = useState<MemoryStrategy>("full-buffer")
  const [windowSize, setWindowSize] = useState(4)
  const [compression, setCompression] = useState(0.15)
  const [retrieveK, setRetrieveK] = useState(3)
  const result = useMemo(() => computeMemoryBudget({ turns, tokensPerTurn, contextBudget, strategy, windowSize, compression, retrieveK }), [turns, tokensPerTurn, contextBudget, strategy, windowSize, compression, retrieveK])
  const chartMax = Math.max(result.contextBudget, ...result.fullBufferContexts, ...result.contexts) * 1.08
  const overflowIndex = result.selectedOverflowTurn === null ? -1 : result.selectedOverflowTurn - 1
  const overflowX = overflowIndex < 0 ? 0 : 36 + (overflowIndex / Math.max(1, result.contexts.length - 1)) * 528
  const overflowY = overflowIndex < 0 ? 0 : 24 + (1 - result.contexts[overflowIndex] / chartMax) * 146
  const fullOverflow = result.fullBufferOverflowTurn === null ? "none" : "turn " + result.fullBufferOverflowTurn

  return (
    <div className="lab-stack">
      <div className="lab-controls">
        <Slider id="memory-turns" label="Turns" min={1} max={30} step={1} value={turns} onChange={setTurns} />
        <Slider id="memory-tokens" label="Tokens / turn" min={100} max={2000} step={50} value={tokensPerTurn} onChange={setTokensPerTurn} />
        <Slider id="memory-budget" label="Context budget" min={8000} max={128000} step={4000} value={contextBudget} onChange={setContextBudget} />
        <label className="lab-field-inline" htmlFor="memory-strategy">Strategy<select id="memory-strategy" value={strategy} onChange={(event) => setStrategy(event.target.value as MemoryStrategy)}><option value="full-buffer">Full buffer</option><option value="sliding-window">Sliding window</option><option value="summarize">Summarize</option><option value="retrieve">Retrieve</option></select></label>
        {strategy === "sliding-window" ? <Slider id="memory-window" label="Window" min={1} max={10} step={1} value={windowSize} onChange={setWindowSize} /> : null}
        {strategy === "summarize" ? <Slider id="memory-compression" label="Compression" min={0.05} max={0.5} step={0.05} value={compression} onChange={setCompression} display={compression.toFixed(2)} /> : null}
        {strategy === "retrieve" ? <Slider id="memory-retrieve-k" label="Retrieved k" min={1} max={8} step={1} value={retrieveK} onChange={setRetrieveK} /> : null}
      </div>
      <LabNote>Token counts are authored estimates, not measured usage. The model includes a 1,500-token system-and-instructions base and treats each turn as the same size.</LabNote>
      <div className="memory-chart-wrap"><svg className="lab-svg memory-chart" viewBox="0 0 600 210" role="img" aria-labelledby="memory-chart-title"><title id="memory-chart-title">Context tokens by conversation turn</title><line className="chart-budget" x1="36" y1={24 + (1 - result.contextBudget / chartMax) * 146} x2="564" y2={24 + (1 - result.contextBudget / chartMax) * 146} /><polyline className="chart-reference" points={pointsFor(result.fullBufferContexts, chartMax)} fill="none" /><polyline className="chart-line" points={pointsFor(result.contexts, chartMax)} fill="none" /><text x="40" y="194">turn 1</text><text x="524" y="194">turn {result.turns}</text><text x="42" y="17">tokens</text><text x="470" y={Math.max(18, 20 + (1 - result.contextBudget / chartMax) * 146)}>budget {result.contextBudget.toLocaleString()}</text>{overflowIndex >= 0 ? <circle className="chart-overflow" cx={overflowX} cy={overflowY} r="4" /> : null}</svg><div className="memory-legend"><span><i className="memory-key selected" /> selected strategy</span><span><i className="memory-key reference" /> full buffer</span><span><i className="memory-key budget" /> context budget</span></div></div>
      <StatTiles items={[{ label: "Overflows at turn", value: result.selectedOverflowTurn === null ? "none" : String(result.selectedOverflowTurn), foot: "full buffer: " + fullOverflow }, { label: "Cumulative tokens sent", value: result.selectedCumulative.toLocaleString(), foot: "full buffer " + result.fullBufferCumulative.toLocaleString() }, { label: "Vs full buffer", value: result.selectedToFullRatio.toFixed(2) + "×", foot: "selected / full-buffer cumulative" }]} />
    </div>
  )
}
