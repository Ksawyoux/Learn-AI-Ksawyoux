"use client"

import { useState } from "react"
import { computeCritiquePanel } from "@/lib/content/lab-computations"
import { LabNote, ScoreBar, Slider, StatTiles } from "./shared"

export function CritiquePanel() {
  const [defects, setDefects] = useState(6)
  const [detection, setDetection] = useState(0.55)
  const [critics, setCritics] = useState(1)
  const [selfReviewPenalty, setSelfReviewPenalty] = useState(0.5)
  const [falseFindings, setFalseFindings] = useState(1)
  const [independent, setIndependent] = useState(true)
  const result = computeCritiquePanel({ defects, detection, critics, selfReviewPenalty, falseFindings, independent })
  const max = Math.max(defects, result.noise, 1)
  return (
    <div className="lab-stack">
      <div className="lab-controls"><Slider id="critique-defects" label="Defects" min={1} max={10} step={1} value={defects} onChange={setDefects} /><Slider id="critique-detection" label="Detection" min={0.1} max={0.95} step={0.05} value={detection} onChange={setDetection} display={detection.toFixed(2)} /><Slider id="critique-critics" label="Critics" min={1} max={5} step={1} value={critics} onChange={setCritics} /><Slider id="critique-penalty" label="Self-review penalty" min={0.1} max={1} step={0.1} value={selfReviewPenalty} onChange={setSelfReviewPenalty} display={selfReviewPenalty.toFixed(1)} /><Slider id="critique-noise" label="False findings / critic" min={0} max={5} step={1} value={falseFindings} onChange={setFalseFindings} /><label className="check-row"><input type="checkbox" checked={independent} onChange={(event) => setIndependent(event.target.checked)} /> Assume independent critics</label></div>
      <LabNote>This is a model of review, not a measurement. Independent mode assumes critics catch defects independently; correlated mode only crudely relaxes that assumption.</LabNote>
      <div className="lab-score-list"><ScoreBar label="Caught" value={result.caught} max={max} note={result.caught.toFixed(1)} /><ScoreBar label="Missed" value={result.missed} max={max} note={result.missed.toFixed(1)} /><ScoreBar label="Review noise" value={result.noise} max={max} note={result.noise.toFixed(1)} /></div>
      <StatTiles items={[{ label: "Panel caught", value: result.caught.toFixed(1), foot: result.mode }, { label: "Self-review caught", value: result.selfReviewCaught.toFixed(1), emphasis: true, foot: "same detection rate" }, { label: "Noise", value: result.noise.toFixed(1), foot: "false findings" }]} />
    </div>
  )
}
