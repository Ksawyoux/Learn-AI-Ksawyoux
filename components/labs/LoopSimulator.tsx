"use client"

import { useMemo, useState } from "react"
import { simulateLoop } from "@/lib/content/lab-computations"
import { LabNote, Slider, StatTiles } from "./shared"

export function LoopSimulator() {
  const [defects, setDefects] = useState(8)
  const [detection, setDetection] = useState(0.6)
  const [fixSuccess, setFixSuccess] = useState(0.8)
  const [regression, setRegression] = useState(0.1)
  const [cap, setCap] = useState(2)
  const [seed, setSeed] = useState(11)
  const result = useMemo(() => simulateLoop({ defects, detection, fixSuccess, regression, cap, seed }), [cap, defects, detection, fixSuccess, regression, seed])
  const max = Math.max(defects, ...result.rounds.map((round) => round.remaining), 1)
  const chartWidth = 520
  const chartHeight = 150
  const points = result.rounds.map((round, index) => `${32 + (index / Math.max(1, cap - 1)) * chartWidth},${20 + (1 - round.remaining / max) * chartHeight}`).join(" ")
  return (
    <div className="lab-stack">
      <div className="lab-controls"><Slider id="loop-defects" label="Defects" min={1} max={12} step={1} value={defects} onChange={setDefects} /><Slider id="loop-detection" label="Detection" min={0.1} max={0.95} step={0.05} value={detection} onChange={setDetection} display={detection.toFixed(2)} /><Slider id="loop-fix" label="Fix success" min={0.3} max={1} step={0.05} value={fixSuccess} onChange={setFixSuccess} display={fixSuccess.toFixed(2)} /><Slider id="loop-regression" label="Regression" min={0} max={0.4} step={0.05} value={regression} onChange={setRegression} display={regression.toFixed(2)} /><Slider id="loop-cap" label="Round cap" min={1} max={6} step={1} value={cap} onChange={setCap} /><label className="lab-field-inline" htmlFor="loop-seed">Seed<input id="loop-seed" type="number" value={seed} onChange={(event) => setSeed(Number(event.target.value) || 1)} /></label></div>
      <LabNote>Each round uses a seeded PRNG for each remaining defect, fix attempt, and regression attempt. Same inputs and seed produce the same table.</LabNote>
      <div className="loop-chart"><svg className="lab-svg" viewBox="0 0 600 200" role="img" aria-labelledby="loop-chart-title"><title id="loop-chart-title">Remaining defects by critique round</title><line className="chart-axis" x1="32" y1="20" x2="32" y2="170" /><line className="chart-axis" x1="32" y1="170" x2="568" y2="170" /><line className="chart-cap" x1={32 + (cap / Math.max(1, cap)) * chartWidth} y1="20" x2={32 + (cap / Math.max(1, cap)) * chartWidth} y2="170" /><polyline className="chart-line" points={points} fill="none" /><text x="40" y="190">round</text><text x="540" y="190">cap {cap}</text></svg></div>
      <StatTiles items={[{ label: "Verdict", value: result.verdict }, { label: "Remaining", value: String(result.remaining), foot: `seed ${seed}` }]} />
      <div className="loop-table" role="table" aria-label="Critique loop rounds"><div className="loop-row loop-head"><span>Round</span><span>Found</span><span>Fixed</span><span>Introduced</span><span>Remaining</span></div>{result.rounds.map((round) => <div className="loop-row" key={round.round}><span>{round.round}</span><span>{round.found}</span><span>{round.fixed}</span><span>{round.introduced}</span><span>{round.remaining}</span></div>)}</div>
    </div>
  )
}
