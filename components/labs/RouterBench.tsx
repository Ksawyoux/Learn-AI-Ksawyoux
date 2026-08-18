"use client"

import { useMemo, useState } from "react"
import { benchRoutes, ROUTER_FIXTURES, type RouteLabel } from "@/lib/content/lab-computations"
import { LabNote, Slider, StatTiles } from "./shared"

const MECHANISMS = ["rule", "embedding", "model", "classifier"] as const

export function RouterBench() {
  const [fixtureId, setFixtureId] = useState(ROUTER_FIXTURES[0].id)
  const [text, setText] = useState(ROUTER_FIXTURES[0].text)
  const [truth, setTruth] = useState<RouteLabel>(ROUTER_FIXTURES[0].label)
  const [accuracy, setAccuracy] = useState(0.85)
  const [seed, setSeed] = useState(1)
  const result = useMemo(() => benchRoutes(text, truth, accuracy, seed), [accuracy, seed, text, truth])
  const selectFixture = (id: string) => {
    setFixtureId(id)
    const fixture = ROUTER_FIXTURES.find((candidate) => candidate.id === id)
    if (fixture) { setText(fixture.text); setTruth(fixture.label) }
  }
  return (
    <div className="lab-stack">
      <div className="lab-controls">
        <label htmlFor="router-fixture">Request fixture</label>
        <select id="router-fixture" value={fixtureId} onChange={(event) => selectFixture(event.target.value)}>
          {ROUTER_FIXTURES.map((fixture) => <option key={fixture.id} value={fixture.id}>{fixture.id}</option>)}
          <option value="custom">custom request</option>
        </select>
        <label htmlFor="router-truth">Ground truth</label>
        <select id="router-truth" value={truth} onChange={(event) => setTruth(event.target.value as RouteLabel)}>{["migration", "bugfix", "question", "unclear"].map((label) => <option key={label} value={label}>{label}</option>)}</select>
      </div>
      <label className="lab-field" htmlFor="router-text">Request<textarea id="router-text" value={text} onChange={(event) => { setFixtureId("custom"); setText(event.target.value) }} rows={3} /></label>
      <div className="lab-controls">
        <Slider id="router-accuracy" label="Simulated accuracy" min={0.5} max={1} step={0.05} value={accuracy} onChange={setAccuracy} display={accuracy.toFixed(2)} />
        <label className="lab-field-inline" htmlFor="router-seed">Seed<input id="router-seed" type="number" value={seed} onChange={(event) => setSeed(Number(event.target.value) || 1)} /></label>
        <button className="mini-button" type="button" onClick={() => setSeed((value) => value + 1)}>Re-run model</button>
      </div>
      <LabNote>Rule, embedding, and classifier rows are deterministic arithmetic. The model row is simulated in this page, with an authored latency estimate and a seeded result. No model runs here.</LabNote>
      <div className="router-table" role="table" aria-label="Routing mechanisms">
        <div className="router-row router-head" role="row"><span>Mechanism</span><span>Label</span><span>Latency estimate</span><span>Correct?</span><span>Deterministic?</span></div>
        {MECHANISMS.map((mechanism) => {
          const row = result[mechanism]
          return <div className="router-row" role="row" key={mechanism}><span>{mechanism}{mechanism === "model" ? " (simulated)" : ""}</span><span>{row.label}</span><span>{row.latencyMs} ms</span><span data-pass={row.correct ? "true" : "false"}>{row.correct ? "yes" : "no"}</span><span>{row.deterministic ? "yes" : "no"}</span></div>
        })}
      </div>
      <StatTiles items={[{ label: "Ground truth", value: truth, foot: "authored fixture label" }, { label: "Model seed", value: String(seed), foot: "only this row can change on re-run" }]} />
    </div>
  )
}
