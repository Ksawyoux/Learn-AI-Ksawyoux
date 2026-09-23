import type { LessonPath } from "@/lib/content/types"

export type MissionChoice = { id: string; label: string }

/*
 * Every decision is a structured choice with one authored answer, so grading
 * is a pure comparison. Free prose is never scored: keyword matching would
 * pretend to assess something it cannot see.
 */
export type SingleDecision = {
  kind: "single"
  id: string
  prompt: string
  options: MissionChoice[]
  answer: string
}

/** Pass requires exactly the answer set: every required option and nothing else. */
export type MultiDecision = {
  kind: "multi"
  id: string
  prompt: string
  options: MissionChoice[]
  answer: string[]
}

export type ClassifyDecision = {
  kind: "classify"
  id: string
  prompt: string
  categories: MissionChoice[]
  items: (MissionChoice & { detail?: string })[]
  answer: Record<string, string>
}

export type MissionDecision = SingleDecision | MultiDecision | ClassifyDecision

export type DecisionAnswer = string | string[] | Record<string, string>

export type EvidenceKind = "brief" | "diff" | "terminal" | "source" | "config" | "table" | "transcript"

export type MissionEvidence = {
  id: string
  title: string
  kind: EvidenceKind
  /** Date, version, or path shown beside the title. */
  meta?: string
  body: string
}

export type MissionStep = {
  id: string
  title: string
  intro: string
  decisionIds: string[]
  evidenceIds: string[]
}

/*
 * Criteria are published before an attempt and shared by every variant: each
 * variant authors decisions under the same ids, which is what makes two
 * variants equivalent rather than merely similar.
 */
export type MissionCriterion = {
  id: string
  label: string
  decisionIds: string[]
  /** Says what went wrong without giving the answer away. */
  feedback: string
  hint: string
  lessonId: string
}

export type MissionVariant = {
  id: string
  title: string
  scenario: string
  evidence: MissionEvidence[]
  decisions: MissionDecision[]
  steps: MissionStep[]
  /** Worked explanation per decision id, shown only on request. */
  solution: Record<string, string>
}

export type RubricItem = { id: string; label: string; detail: string }

export type ProjectBrief = {
  rubricVersion: number
  goal: string
  prerequisites: string[]
  scope: string[]
  artifact: string
  steps: string[]
  platformNotes: { claude: string; codex: string }
  checks: string[]
  rubric: RubricItem[]
  starter: { summary: string; files: { path: string; body: string }[] }
  minutes: [number, number]
}

export type MissionReward = { id: string; label: string; description: string }

export type Mission = {
  id: string
  path: LessonPath
  region: string
  landmark: string
  title: string
  summary: string
  /** Bumped when criteria or answers change; older results become historical. */
  revision: number
  capstoneLessonId: string
  preparation: string[]
  minutes: [number, number]
  criteria: MissionCriterion[]
  variants: MissionVariant[]
  project: ProjectBrief
  rewards: { browser: MissionReward; project: MissionReward }
}
