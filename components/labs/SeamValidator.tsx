"use client"

import { useState } from "react"
import { SEAM_FIXTURES, validateSeam, type SeamFixtureId } from "@/lib/content/lab-computations"
import { LabNote, StatTiles } from "./shared"

const FAILURE_ACTIONS = {
  pass: "continue",
  fail: "stop / retry with the error / narrow the step",
} as const

export function SeamValidator() {
  const [fixture, setFixture] = useState<SeamFixtureId>("valid")
  const [source, setSource] = useState(SEAM_FIXTURES.valid)
  const [outcome, setOutcome] = useState<keyof typeof FAILURE_ACTIONS>("pass")
  const result = validateSeam(source)
  return (
    <div className="lab-stack">
      <div className="lab-controls">
        <label htmlFor="seam-fixture">Fixture</label>
        <select id="seam-fixture" value={fixture} onChange={(event) => { const next = event.target.value as SeamFixtureId; setFixture(next); setSource(SEAM_FIXTURES[next]) }}>
          {(Object.keys(SEAM_FIXTURES) as SeamFixtureId[]).map((id) => <option key={id} value={id}>{id}</option>)}
        </select>
      </div>
      <label className="lab-field" htmlFor="seam-json">Handoff JSON<textarea id="seam-json" value={source} onChange={(event) => setSource(event.target.value)} rows={10} /></label>
      <div className="validator-list" aria-label="Seam validation rules">
        {result.rules.map((rule) => <div className="validator-row" data-pass={rule.pass ? "true" : "false"} key={`${rule.name}-${rule.path}`}><span aria-hidden="true">{rule.pass ? "PASS" : "FAIL"}</span><span>{rule.name}</span><code>{rule.path}</code><span>{rule.detail}</span></div>)}
      </div>
      <StatTiles items={[{ label: "Structural result", value: result.structuralPass ? "PASS" : "FAIL", foot: "hand-implemented schema" }]} />
      {result.untrustedContent && result.structuralPass ? <p className="lab-warning">Structure valid, content untrusted. The seam passes this string as data; no step may execute it.</p> : null}
      <div className="lab-controls">
        <label htmlFor="seam-outcome">Resulting outcome</label>
        <select id="seam-outcome" value={outcome} onChange={(event) => setOutcome(event.target.value as keyof typeof FAILURE_ACTIONS)}>
          <option value="pass">pass</option>
          <option value="fail">fail</option>
        </select>
        <strong>{FAILURE_ACTIONS[outcome]}</strong>
      </div>
      <LabNote>Validation checks structure at the seam. It does not make a string trustworthy or turn it into instructions.</LabNote>
    </div>
  )
}
