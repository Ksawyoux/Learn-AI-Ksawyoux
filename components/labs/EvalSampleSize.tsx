"use client"

import { useMemo, useState } from "react"
import { computeEvalSampleSize, type EvalConfidence, type EvalPower } from "@/lib/content/lab-computations"
import { LabNote, Slider, StatTiles } from "./shared"

export function EvalSampleSize() {
  const [baseline, setBaseline] = useState(0.9)
  const [delta, setDelta] = useState(0.05)
  const [confidence, setConfidence] = useState<EvalConfidence>(0.95)
  const [power, setPower] = useState<EvalPower>(0.8)
  const [available, setAvailable] = useState(50)
  const result = useMemo(() => computeEvalSampleSize({ baseline, delta, confidence, power, available }), [baseline, delta, confidence, power, available])

  return (
    <div className="lab-stack">
      <div className="lab-controls">
        <Slider id="eval-baseline" label="Baseline" min={0.5} max={0.99} step={0.01} value={baseline} onChange={setBaseline} display={baseline.toFixed(2)} />
        <Slider id="eval-delta" label="Regression" min={0.01} max={0.2} step={0.01} value={delta} onChange={setDelta} display={delta.toFixed(2)} />
        <label className="lab-field-inline" htmlFor="eval-confidence">Confidence<select id="eval-confidence" value={confidence} onChange={(event) => setConfidence(Number(event.target.value) as EvalConfidence)}><option value="0.8">80%</option><option value="0.9">90%</option><option value="0.95">95%</option><option value="0.99">99%</option></select></label>
        <label className="lab-field-inline" htmlFor="eval-power">Power<select id="eval-power" value={power} onChange={(event) => setPower(Number(event.target.value) as EvalPower)}><option value="0.8">80%</option><option value="0.9">90%</option></select></label>
        <Slider id="eval-available" label="Available / arm" min={10} max={500} step={10} value={available} onChange={setAvailable} />
      </div>
      <LabNote>This assumes independent cases and a fixed sample. Repeatedly peeking at a running eval invalidates the stated confidence.</LabNote>
      <StatTiles items={[{ label: "Cases per arm", value: result.casesPerArm.toLocaleString(), foot: (result.confidence * 100).toFixed(0) + "% confidence, " + (result.power * 100).toFixed(0) + "% power" }, { label: "Total cases", value: result.totalCases.toLocaleString(), foot: "two equal arms" }, { label: "With your N, detectable regression", value: (result.detectableDelta * 100).toFixed(1) + "%", foot: result.available + " cases per arm" }]} />
      <div className="lab-table-wrap"><table className="lab-table"><thead><tr><th>Confidence</th><th>Cases per arm</th><th>Two-arm total</th></tr></thead><tbody>{result.confidenceRows.map((row) => <tr key={row.confidence}><td>{(row.confidence * 100).toFixed(0)}%</td><td>{row.casesPerArm.toLocaleString()}</td><td>{(row.casesPerArm * 2).toLocaleString()}</td></tr>)}</tbody></table></div>
    </div>
  )
}
