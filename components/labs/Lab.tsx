"use client"

import dynamic from "next/dynamic"
import type { ComponentType, ReactNode } from "react"
import type { LabId } from "@/lib/content/labs"

function LabLoadingPlaceholder({ id }: { id: LabId }) {
  return (
    <div className={`lab-loading lab-loading-${id}`} aria-hidden="true">
      <div className="lab-loading-controls">
        <span className="skeleton lab-loading-control" />
        <span className="skeleton lab-loading-control" />
        <span className="skeleton lab-loading-control-short" />
      </div>
      <span className="skeleton lab-loading-note" />
      <div className="lab-loading-results">
        <span className="skeleton lab-loading-result" />
        <span className="skeleton lab-loading-result" />
        <span className="skeleton lab-loading-result-short" />
      </div>
    </div>
  )
}

type LabComponent = ComponentType

const ChainReliability = dynamic(
  () => import("./ChainReliability").then((module) => module.ChainReliability),
  { loading: () => <LabLoadingPlaceholder id="chain-reliability" /> },
)
const SeamValidator = dynamic(
  () => import("./SeamValidator").then((module) => module.SeamValidator),
  { loading: () => <LabLoadingPlaceholder id="seam-validator" /> },
)
const RouterBench = dynamic(
  () => import("./RouterBench").then((module) => module.RouterBench),
  { loading: () => <LabLoadingPlaceholder id="router-bench" /> },
)
const RuleCoverage = dynamic(
  () => import("./RuleCoverage").then((module) => module.RuleCoverage),
  { loading: () => <LabLoadingPlaceholder id="rule-coverage" /> },
)
const ScheduleSimulator = dynamic(
  () => import("./ScheduleSimulator").then((module) => module.ScheduleSimulator),
  { loading: () => <LabLoadingPlaceholder id="schedule-simulator" /> },
)
const RaceDetector = dynamic(
  () => import("./RaceDetector").then((module) => module.RaceDetector),
  { loading: () => <LabLoadingPlaceholder id="race-detector" /> },
)
const CritiquePanel = dynamic(
  () => import("./CritiquePanel").then((module) => module.CritiquePanel),
  { loading: () => <LabLoadingPlaceholder id="critique-panel" /> },
)
const LoopSimulator = dynamic(
  () => import("./LoopSimulator").then((module) => module.LoopSimulator),
  { loading: () => <LabLoadingPlaceholder id="loop-simulator" /> },
)
const MemoryBudget = dynamic(
  () => import("./MemoryBudget").then((module) => module.MemoryBudget),
  { loading: () => <LabLoadingPlaceholder id="memory-budget" /> },
)
const EvalSampleSize = dynamic(
  () => import("./EvalSampleSize").then((module) => module.EvalSampleSize),
  { loading: () => <LabLoadingPlaceholder id="eval-sample-size" /> },
)
const ChunkingLab = dynamic(
  () => import("./ChunkingLab").then((module) => module.ChunkingLab),
  { loading: () => <LabLoadingPlaceholder id="chunking-lab" /> },
)
const RetrievalRanking = dynamic(
  () => import("./RetrievalRanking").then((module) => module.RetrievalRanking),
  { loading: () => <LabLoadingPlaceholder id="retrieval-ranking" /> },
)

export const LAB_COMPONENTS = {
  "chain-reliability": ChainReliability,
  "seam-validator": SeamValidator,
  "router-bench": RouterBench,
  "rule-coverage": RuleCoverage,
  "schedule-simulator": ScheduleSimulator,
  "race-detector": RaceDetector,
  "critique-panel": CritiquePanel,
  "loop-simulator": LoopSimulator,
  "memory-budget": MemoryBudget,
  "eval-sample-size": EvalSampleSize,
  "chunking-lab": ChunkingLab,
  "retrieval-ranking": RetrievalRanking,
} satisfies Record<LabId, LabComponent>

export function resolveLabComponent(id: LabId): LabComponent {
  return LAB_COMPONENTS[id]
}

export function Lab({ id, caption }: { id: LabId; caption?: ReactNode }) {
  const Component = resolveLabComponent(id)
  return (
    <section className="lab" id={`lab-${id}`}>
      <div className="lab-bar">
        <span className="lab-label">Interactive</span>
        <span className="lab-id">{id}</span>
      </div>
      <div className="lab-body"><Component /></div>
      {caption ? <p className="lab-caption">{caption}</p> : null}
    </section>
  )
}
