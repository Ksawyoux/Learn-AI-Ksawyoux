"use client"

import { useMemo, useState } from "react"
import {
  computeSchedule,
  type ScheduleGraphId,
  type ScheduleMode,
} from "@/lib/content/lab-computations"
import { LabNote, Slider, StatTiles } from "./shared"

const MODES: ScheduleMode[] = ["sequential", "fan-out", "pool"]

/**
 * Two graphs rather than one: on a chain-dominated graph, widening the pool
 * changes nothing, and seeing that is the point. A single graph would teach
 * only whichever half it happened to be.
 */
const GRAPHS: { id: ScheduleGraphId; label: string }[] = [
  { id: "chain", label: "chain-dominated" },
  { id: "wide", label: "mostly independent" },
]

export function ScheduleSimulator() {
  const [mode, setMode] = useState<ScheduleMode>("fan-out")
  const [pool, setPool] = useState(3)
  const [graph, setGraph] = useState<ScheduleGraphId>("wide")
  const result = useMemo(() => computeSchedule(mode, pool, graph), [mode, pool, graph])
  const sequential = computeSchedule("sequential", pool, graph)
  const modeResults = MODES.map(
    (candidate) => [candidate, computeSchedule(candidate, pool, graph)] as const,
  )
  const maxTime = result.makespan || 1
  return (
    <div className="lab-stack">
      <div className="lab-controls">
        <label htmlFor="schedule-graph">Task graph</label>
        <select
          id="schedule-graph"
          value={graph}
          onChange={(event) => setGraph(event.target.value as ScheduleGraphId)}
        >
          {GRAPHS.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>{candidate.label}</option>
          ))}
        </select>
        <label htmlFor="schedule-mode">Mode</label>
        <select id="schedule-mode" value={mode} onChange={(event) => setMode(event.target.value as ScheduleMode)}>{MODES.map((candidate) => <option key={candidate} value={candidate}>{candidate}</option>)}</select>
        {mode === "pool" ? <Slider id="schedule-pool" label="Pool size" min={1} max={6} step={1} value={pool} onChange={setPool} /> : null}
      </div>
      <LabNote>List scheduling starts ready tasks earliest, breaking ties by task id. Durations and dependencies are authored inputs, not measurements.</LabNote>
      <div className="gantt-wrap"><svg className="lab-svg gantt" viewBox="0 0 680 250" role="img" aria-labelledby="gantt-title"><title id="gantt-title">Computed task schedule</title>{result.tasks.map((task, index) => { const y = 22 + index * 34; const x = 130 + (task.start / maxTime) * 510; const width = (task.duration / maxTime) * 510; const critical = result.criticalPath.includes(task.id); return <g key={task.id} data-critical={critical ? "true" : "false"}><text x="8" y={y + 15}>{task.id} · {task.duration}s</text><rect className="gantt-bar" x={x} y={y} width={width} height="20" rx="6" /><text className="gantt-label" x={x + 8} y={y + 14}>{task.start}s → {task.finish}s</text></g>})}<line className="gantt-cap" x1="130" y1="10" x2="130" y2="230" /><line className="gantt-cap" x1="640" y1="10" x2="640" y2="230" /></svg></div>
      <StatTiles items={[{ label: "Makespan", value: `${result.makespan}s`, foot: mode }, { label: "Speedup", value: `${(sequential.makespan / result.makespan).toFixed(2)}×`, foot: "against sequential" }, { label: "Speedup ceiling", value: `${result.speedupCeiling.toFixed(2)}×`, foot: "sequential total / longest chain" }]} />
      <div className="mode-summary">{modeResults.map(([candidate, candidateResult]) => <span key={candidate}><strong>{candidate}</strong> {candidateResult.makespan}s</span>)}</div>
      <p className="lab-note">Critical path: <code>{result.criticalPath.join(" → ")}</code>. Parallelising cannot beat the longest dependency chain.</p>
    </div>
  )
}
