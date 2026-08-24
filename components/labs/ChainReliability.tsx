"use client"

import { useState } from "react"
import { computeChainReliability } from "@/lib/content/lab-computations"
import { formatPercent, LabNote, ScoreBar, Slider, StatTiles } from "./shared"

export function ChainReliability() {
  const [steps, setSteps] = useState(4)
  const [stepSuccess, setStepSuccess] = useState(0.92)
  const [validationCatches, setValidationCatches] = useState(0.8)
  const [validate, setValidate] = useState(false)
  const result = computeChainReliability({ steps, stepSuccess, validationCatches, validate })
  return (
    <div className="lab-stack">
      <div className="lab-controls">
        <Slider id="chain-steps" label="Steps" min={1} max={8} step={1} value={steps} onChange={setSteps} />
        <Slider id="chain-success" label="Step success" min={0.7} max={0.99} step={0.01} value={stepSuccess} onChange={setStepSuccess} display={stepSuccess.toFixed(2)} />
        <Slider id="chain-catches" label="Validation catches" min={0} max={1} step={0.05} value={validationCatches} onChange={setValidationCatches} display={validationCatches.toFixed(2)} />
        <label className="check-row"><input type="checkbox" checked={validate} onChange={(event) => setValidate(event.target.checked)} /> Validate and retry once</label>
      </div>
      <LabNote>This is a model, not a measurement. It assumes independent failures, while real step failures often correlate through shared prompts, tools, and state.</LabNote>
      <div className="lab-score-list">
        <ScoreBar label="Unvalidated" value={result.unvalidated} note={formatPercent(result.unvalidated)} />
        <ScoreBar label="Validated" value={result.validated} note={formatPercent(result.validated)} testId="chain-validated-value" />
      </div>
      <StatTiles items={[{ label: "Failed runs per 100", value: result.failedPer100.toFixed(1), foot: validate ? "one retry for caught failures" : "no validation retry" }]} />
      <div className="lab-step-list" aria-label="Cumulative success by step">
        {result.unvalidatedByStep.map((value, index) => (
          <div className="lab-step-row" key={index}>
            <span>Step {index + 1}</span>
            <span>{formatPercent(value)} unvalidated</span>
            <span>{formatPercent(result.validatedByStep[index])} validated</span>
          </div>
        ))}
      </div>
    </div>
  )
}
