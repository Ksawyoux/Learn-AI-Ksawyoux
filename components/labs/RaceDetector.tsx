"use client"

import { useMemo, useState } from "react"
import { computeRacePairs, DEFAULT_RACE_GRID, RACE_BRANCHES, RACE_FILES, type BranchFileState } from "@/lib/content/lab-computations"
import { LabNote, StatTiles } from "./shared"

const STATES: BranchFileState["mode"][] = ["none", "read", "write"]

export function RaceDetector() {
  const [grid, setGrid] = useState<BranchFileState[][]>(DEFAULT_RACE_GRID.map((row) => row.map((cell) => ({ ...cell }))))
  const result = useMemo(() => computeRacePairs(grid), [grid])
  const setMode = (branch: number, file: number, mode: BranchFileState["mode"]) => setGrid((current) => current.map((row, rowIndex) => row.map((cell, cellIndex) => rowIndex === branch && cellIndex === file ? { mode } : cell)))
  return (
    <div className="lab-stack">
      <div className="race-grid" role="grid" aria-label="Branch file access modes"><div /><div className="race-file-head">{RACE_FILES.map((file) => <span key={file}>{file}</span>)}</div>{RACE_BRANCHES.map((branch, branchIndex) => <div className="race-grid-row" role="row" key={branch}><strong>{branch}</strong>{RACE_FILES.map((file, fileIndex) => <div className="segmented" role="group" aria-label={`${branch} ${file}`} key={file}>{STATES.map((state) => <button className="segmented-button" type="button" aria-pressed={grid[branchIndex][fileIndex].mode === state} onClick={() => setMode(branchIndex, fileIndex, state)} key={state}>{state}</button>)}</div>)}</div>)}</div>
      <LabNote>Two writers for the same file can isolate in separate worktrees. A read of another branch&apos;s write is sequential — it needs that branch&apos;s actual result. The default grid creates exactly one unsafe pair.</LabNote>
      <StatTiles items={[{ label: "Unsafe pairs", value: String(result.unsafePairs) }, { label: "Worktrees required", value: String(result.worktrees), foot: "one per writer branch" }]} />
      <div className="race-table" role="table" aria-label="Branch pair verdicts">{result.pairs.map((pair) => <div className="race-row" key={pair.branches.join("/")}><span>{pair.branches.join(" + ")}</span><strong data-verdict={pair.verdict}>{pair.verdict}</strong><span>{pair.files.length > 0 ? pair.files.join(", ") : "no shared collision"}</span></div>)}</div>
    </div>
  )
}
