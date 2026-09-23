import type {
  DecisionAnswer,
  Mission,
  MissionDecision,
  MissionVariant,
} from "./types"

export function isAnswered(decision: MissionDecision, answer: DecisionAnswer | undefined): boolean {
  if (answer === undefined) return false
  if (decision.kind === "single") return typeof answer === "string" && answer.length > 0
  if (decision.kind === "multi") return Array.isArray(answer) && answer.length > 0
  return (
    typeof answer === "object" &&
    !Array.isArray(answer) &&
    decision.items.every((item) => typeof answer[item.id] === "string")
  )
}

export function gradeDecision(decision: MissionDecision, answer: DecisionAnswer | undefined): boolean {
  if (!isAnswered(decision, answer)) return false
  if (decision.kind === "single") return answer === decision.answer
  if (decision.kind === "multi") {
    const chosen = new Set(answer as string[])
    return chosen.size === decision.answer.length && decision.answer.every((id) => chosen.has(id))
  }
  const assigned = answer as Record<string, string>
  return decision.items.every((item) => assigned[item.id] === decision.answer[item.id])
}

export type CriterionResult = { id: string; passed: boolean }
export type AttemptResult = { criteria: CriterionResult[]; passed: boolean }

/*
 * Every criterion is essential. A missed boundary is reported as a failed
 * criterion, never averaged into a passing percentage.
 */
export function evaluateAttempt(
  mission: Mission,
  variant: MissionVariant,
  answers: Record<string, DecisionAnswer>,
): AttemptResult {
  const byId = new Map(variant.decisions.map((decision) => [decision.id, decision]))
  const criteria = mission.criteria.map((criterion) => ({
    id: criterion.id,
    passed: criterion.decisionIds.every((decisionId) => {
      const decision = byId.get(decisionId)
      return decision ? gradeDecision(decision, answers[decisionId]) : false
    }),
  }))
  return { criteria, passed: criteria.every((criterion) => criterion.passed) }
}

export function unansweredDecisions(
  variant: MissionVariant,
  answers: Record<string, DecisionAnswer>,
): string[] {
  return variant.decisions
    .filter((decision) => !isAnswered(decision, answers[decision.id]))
    .map((decision) => decision.id)
}
