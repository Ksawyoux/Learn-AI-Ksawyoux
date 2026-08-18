import type { ReactNode } from "react"
import type { LabId } from "@/lib/content/labs"
import { ChainReliability } from "./ChainReliability"
import { CritiquePanel } from "./CritiquePanel"
import { LoopSimulator } from "./LoopSimulator"
import { MemoryBudget } from "./MemoryBudget"
import { EvalSampleSize } from "./EvalSampleSize"
import { ChunkingLab } from "./ChunkingLab"
import { RetrievalRanking } from "./RetrievalRanking"
import { RaceDetector } from "./RaceDetector"
import { RouterBench } from "./RouterBench"
import { RuleCoverage } from "./RuleCoverage"
import { ScheduleSimulator } from "./ScheduleSimulator"
import { SeamValidator } from "./SeamValidator"

const LAB_COMPONENTS = {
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
} as const

export function Lab({ id, caption }: { id: LabId; caption?: ReactNode }) {
  const Component = LAB_COMPONENTS[id]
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
