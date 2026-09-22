import { evaluateAttempt } from "./grade"
import type { DecisionAnswer, Mission, MissionDecision, MissionVariant } from "./types"

export const MISSIONS_KEY = "learn-ai:missions:v1"
export const MISSIONS_EVENT = "learn-ai:missions-updated"
export const HISTORY_LIMIT = 20
export const REWARD_RULE_VERSION = 1

export type PassStatus = "independent" | "guided"
export type OutcomeStatus = PassStatus | "failed"

export type Attempt = {
  id: string
  variantId: string
  revision: number
  step: number
  answers: Record<string, DecisionAnswer>
  /** Criterion ids whose hints were revealed during this attempt. */
  hints: string[]
  solution: boolean
  startedAt: string
  updatedAt: string
  /** Increments on every write; how two tabs notice they edited the same attempt. */
  seq: number
  result?: { criteria: Record<string, boolean>; status: OutcomeStatus; at: string }
}

export type Outcome = {
  attemptId: string
  variantId: string
  revision: number
  status: OutcomeStatus
  criteria: Record<string, boolean>
  at: string
}

export type RewardEntitlement = {
  earnedAt: string
  ruleVersion: number
  evidence: PassStatus | "self-reported"
}

export type MissionRecord = {
  revision: number
  attempt?: Attempt
  /** Variants whose hints or solution were seen in this revision; they can only yield guided passes. */
  assistedVariants: string[]
  outcomes: Outcome[]
  project: {
    rubricVersion: number
    checked: string[]
    confirmation?: { at: string; rubricVersion: number }
  }
  rewards: Record<string, RewardEntitlement>
}

export type MissionStore = { version: 1; missions: Record<string, MissionRecord> }

export function createStore(): MissionStore {
  return { version: 1, missions: {} }
}

export function createRecord(mission: Mission): MissionRecord {
  return {
    revision: mission.revision,
    assistedVariants: [],
    outcomes: [],
    project: { rubricVersion: mission.project.rubricVersion, checked: [] },
    rewards: {},
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

const validDate = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value))

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((entry): entry is string => typeof entry === "string"))] : []

const STATUSES: OutcomeStatus[] = ["independent", "guided", "failed"]

function booleanMap(value: unknown, allowed: string[]): Record<string, boolean> {
  const result: Record<string, boolean> = {}
  if (!isRecord(value)) return result
  for (const [key, entry] of Object.entries(value)) {
    if (allowed.includes(key) && typeof entry === "boolean") result[key] = entry
  }
  return result
}

function sanitizeAnswer(decision: MissionDecision, value: unknown): DecisionAnswer | undefined {
  if (decision.kind === "single") {
    return typeof value === "string" && decision.options.some((option) => option.id === value) ? value : undefined
  }
  if (decision.kind === "multi") {
    const ids = strings(value).filter((id) => decision.options.some((option) => option.id === id))
    return ids.length > 0 ? ids : undefined
  }
  if (!isRecord(value)) return undefined
  const assigned: Record<string, string> = {}
  for (const item of decision.items) {
    const category = value[item.id]
    if (typeof category === "string" && decision.categories.some((entry) => entry.id === category)) {
      assigned[item.id] = category
    }
  }
  return Object.keys(assigned).length > 0 ? assigned : undefined
}

function parseAttempt(value: unknown, mission: Mission): Attempt | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || value.revision !== mission.revision) return undefined
  const variant = mission.variants.find((entry) => entry.id === value.variantId)
  if (!variant || !validDate(value.startedAt) || !validDate(value.updatedAt)) return undefined

  const answers: Record<string, DecisionAnswer> = {}
  if (isRecord(value.answers)) {
    for (const decision of variant.decisions) {
      const answer = sanitizeAnswer(decision, value.answers[decision.id])
      if (answer !== undefined) answers[decision.id] = answer
    }
  }
  const criterionIds = mission.criteria.map((criterion) => criterion.id)
  const attempt: Attempt = {
    id: value.id,
    variantId: variant.id,
    revision: mission.revision,
    step: typeof value.step === "number" ? Math.max(0, Math.min(variant.steps.length, Math.floor(value.step))) : 0,
    answers,
    hints: strings(value.hints).filter((id) => criterionIds.includes(id)),
    solution: value.solution === true,
    startedAt: value.startedAt,
    updatedAt: value.updatedAt,
    seq: typeof value.seq === "number" && Number.isFinite(value.seq) ? value.seq : 0,
  }
  if (isRecord(value.result) && STATUSES.includes(value.result.status as OutcomeStatus) && validDate(value.result.at)) {
    attempt.result = {
      criteria: booleanMap(value.result.criteria, criterionIds),
      status: value.result.status as OutcomeStatus,
      at: value.result.at,
    }
  }
  return attempt
}

/*
 * A saved record from an older revision keeps its history and rewards but not
 * its in-progress attempt or assistance flags: answers to changed decisions
 * cannot be trusted, and the new revision starts clean.
 */
export function parseRecord(value: unknown, mission: Mission): MissionRecord {
  const record = createRecord(mission)
  if (!isRecord(value)) return record
  const sameRevision = value.revision === mission.revision

  if (Array.isArray(value.outcomes)) {
    record.outcomes = value.outcomes
      .filter(
        (entry): entry is Record<string, unknown> =>
          isRecord(entry) &&
          typeof entry.attemptId === "string" &&
          typeof entry.variantId === "string" &&
          typeof entry.revision === "number" &&
          STATUSES.includes(entry.status as OutcomeStatus) &&
          validDate(entry.at),
      )
      .map((entry) => ({
        attemptId: entry.attemptId as string,
        variantId: entry.variantId as string,
        revision: entry.revision as number,
        status: entry.status as OutcomeStatus,
        criteria: booleanMap(entry.criteria, Object.keys(isRecord(entry.criteria) ? entry.criteria : {})),
        at: entry.at as string,
      }))
      .slice(0, HISTORY_LIMIT * 2)
  }

  if (isRecord(value.rewards)) {
    const known = [mission.rewards.browser.id, mission.rewards.project.id]
    for (const [rewardId, entry] of Object.entries(value.rewards)) {
      if (
        known.includes(rewardId) &&
        isRecord(entry) &&
        validDate(entry.earnedAt) &&
        typeof entry.ruleVersion === "number" &&
        ["independent", "guided", "self-reported"].includes(entry.evidence as string)
      ) {
        record.rewards[rewardId] = {
          earnedAt: entry.earnedAt,
          ruleVersion: entry.ruleVersion,
          evidence: entry.evidence as RewardEntitlement["evidence"],
        }
      }
    }
  }

  if (sameRevision) {
    record.attempt = parseAttempt(value.attempt, mission)
    record.assistedVariants = strings(value.assistedVariants).filter((id) =>
      mission.variants.some((variant) => variant.id === id),
    )
  }

  if (isRecord(value.project)) {
    const rubricIds = mission.project.rubric.map((item) => item.id)
    if (value.project.rubricVersion === mission.project.rubricVersion) {
      record.project.checked = strings(value.project.checked).filter((id) => rubricIds.includes(id))
    }
    const confirmation = value.project.confirmation
    if (isRecord(confirmation) && validDate(confirmation.at) && typeof confirmation.rubricVersion === "number") {
      record.project.confirmation = { at: confirmation.at, rubricVersion: confirmation.rubricVersion }
    }
  }

  return record
}

export function parseStore(raw: string | null, missions: Mission[]): MissionStore {
  const store = createStore()
  if (!raw) return store
  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value) || value.version !== 1 || !isRecord(value.missions)) return store
    for (const mission of missions) {
      if (mission.id in value.missions) store.missions[mission.id] = parseRecord(value.missions[mission.id], mission)
    }
    return store
  } catch {
    return store
  }
}

export function recordFor(store: MissionStore, mission: Mission): MissionRecord {
  return store.missions[mission.id] ?? createRecord(mission)
}

export function variantOf(mission: Mission, variantId: string): MissionVariant {
  return mission.variants.find((variant) => variant.id === variantId) ?? mission.variants[0]
}

function touch(attempt: Attempt, now: string, patch: Partial<Attempt>): Attempt {
  return { ...attempt, ...patch, updatedAt: now, seq: attempt.seq + 1 }
}

export function startAttempt(record: MissionRecord, mission: Mission, variantId: string, now: string): MissionRecord {
  const variant = variantOf(mission, variantId)
  return {
    ...record,
    attempt: {
      id: `${variant.id}-${Date.parse(now).toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      variantId: variant.id,
      revision: mission.revision,
      step: 0,
      answers: {},
      hints: [],
      solution: false,
      startedAt: now,
      updatedAt: now,
      seq: (record.attempt?.seq ?? 0) + 1,
    },
  }
}

/** Prefers a variant never assisted in this revision, then any other variant, then the same one. */
export function freshVariantId(mission: Mission, record: MissionRecord): string {
  const current = record.attempt?.variantId
  const unassisted = mission.variants.filter((variant) => !record.assistedVariants.includes(variant.id))
  const pick =
    unassisted.find((variant) => variant.id !== current) ??
    mission.variants.find((variant) => variant.id !== current) ??
    mission.variants[0]
  return pick.id
}

export function setAnswer(record: MissionRecord, decisionId: string, answer: DecisionAnswer, now: string): MissionRecord {
  if (!record.attempt || record.attempt.result) return record
  return {
    ...record,
    attempt: touch(record.attempt, now, { answers: { ...record.attempt.answers, [decisionId]: answer } }),
  }
}

export function setStep(record: MissionRecord, step: number, now: string): MissionRecord {
  if (!record.attempt || record.attempt.step === step) return record
  return { ...record, attempt: touch(record.attempt, now, { step }) }
}

function markAssisted(record: MissionRecord, variantId: string): string[] {
  return record.assistedVariants.includes(variantId) ? record.assistedVariants : [...record.assistedVariants, variantId]
}

export function revealHint(record: MissionRecord, criterionId: string, now: string): MissionRecord {
  const attempt = record.attempt
  if (!attempt || attempt.hints.includes(criterionId)) return record
  return {
    ...record,
    assistedVariants: markAssisted(record, attempt.variantId),
    attempt: touch(attempt, now, { hints: [...attempt.hints, criterionId] }),
  }
}

export function revealSolution(record: MissionRecord, now: string): MissionRecord {
  const attempt = record.attempt
  if (!attempt || attempt.solution) return record
  return {
    ...record,
    assistedVariants: markAssisted(record, attempt.variantId),
    attempt: touch(attempt, now, { solution: true }),
  }
}

export function isAssisted(record: MissionRecord, attempt: Attempt): boolean {
  return attempt.hints.length > 0 || attempt.solution || record.assistedVariants.includes(attempt.variantId)
}

/*
 * History is bounded, but the outcomes that carry current evidence (the best
 * independent and guided passes of this revision) always survive trimming.
 */
function trimOutcomes(outcomes: Outcome[], revision: number): Outcome[] {
  if (outcomes.length <= HISTORY_LIMIT) return outcomes
  const keep = new Set<Outcome>(outcomes.slice(0, HISTORY_LIMIT))
  for (const status of ["independent", "guided"] as const) {
    const best = outcomes.find((entry) => entry.revision === revision && entry.status === status)
    if (best) keep.add(best)
  }
  return outcomes.filter((entry) => keep.has(entry))
}

export function submitAttempt(record: MissionRecord, mission: Mission, now: string): MissionRecord {
  const attempt = record.attempt
  if (!attempt || attempt.result) return record
  const variant = variantOf(mission, attempt.variantId)
  const evaluation = evaluateAttempt(mission, variant, attempt.answers)
  const status: OutcomeStatus = !evaluation.passed ? "failed" : isAssisted(record, attempt) ? "guided" : "independent"
  const criteria = Object.fromEntries(evaluation.criteria.map((entry) => [entry.id, entry.passed]))

  const rewards = { ...record.rewards }
  if (status !== "failed") {
    const rewardId = mission.rewards.browser.id
    const existing = rewards[rewardId]
    if (!existing) {
      rewards[rewardId] = { earnedAt: now, ruleVersion: REWARD_RULE_VERSION, evidence: status }
    } else if (existing.evidence === "guided" && status === "independent") {
      rewards[rewardId] = { ...existing, evidence: "independent" }
    }
  }

  return {
    ...record,
    attempt: touch(attempt, now, { result: { criteria, status, at: now }, step: variant.steps.length }),
    outcomes: trimOutcomes(
      [{ attemptId: attempt.id, variantId: attempt.variantId, revision: mission.revision, status, criteria, at: now }, ...record.outcomes],
      mission.revision,
    ),
    rewards,
  }
}

export function currentPass(record: MissionRecord, mission: Mission): PassStatus | null {
  const current = record.outcomes.filter((entry) => entry.revision === mission.revision)
  if (current.some((entry) => entry.status === "independent")) return "independent"
  if (current.some((entry) => entry.status === "guided")) return "guided"
  return null
}

export function hasHistoricalPass(record: MissionRecord, mission: Mission): boolean {
  return record.outcomes.some((entry) => entry.revision !== mission.revision && entry.status !== "failed")
}

export function toggleRubricItem(record: MissionRecord, itemId: string, checked: boolean): MissionRecord {
  const has = record.project.checked.includes(itemId)
  if (has === checked) return record
  return {
    ...record,
    project: {
      ...record.project,
      checked: checked ? [...record.project.checked, itemId] : record.project.checked.filter((id) => id !== itemId),
    },
  }
}

export function canConfirmProject(record: MissionRecord, mission: Mission): boolean {
  return mission.project.rubric.every((item) => record.project.checked.includes(item.id))
}

/** Records the learner's own confirmation. The reward it grants is labeled self-reported everywhere. */
export function confirmProject(record: MissionRecord, mission: Mission, now: string): MissionRecord {
  if (!canConfirmProject(record, mission)) return record
  const current = record.project.confirmation?.rubricVersion === mission.project.rubricVersion
  const rewardId = mission.rewards.project.id
  if (current && record.rewards[rewardId]) return record
  return {
    ...record,
    project: {
      ...record.project,
      confirmation: current ? record.project.confirmation : { at: now, rubricVersion: mission.project.rubricVersion },
    },
    rewards: record.rewards[rewardId]
      ? record.rewards
      : { ...record.rewards, [rewardId]: { earnedAt: now, ruleVersion: REWARD_RULE_VERSION, evidence: "self-reported" } },
  }
}

export function projectConfirmedForCurrentRubric(record: MissionRecord, mission: Mission): boolean {
  return record.project.confirmation?.rubricVersion === mission.project.rubricVersion
}
