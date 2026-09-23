import type { DecisionAnswer, MissionDecision, MissionVariant } from "@/lib/missions/types"

export function correctAnswer(decision: MissionDecision): DecisionAnswer {
  if (decision.kind === "single") return decision.answer
  if (decision.kind === "multi") return [...decision.answer]
  return { ...decision.answer }
}

/** A wrong but complete answer, so grading fails on content rather than on missing input. */
export function wrongAnswer(decision: MissionDecision): DecisionAnswer {
  if (decision.kind === "single") return decision.options.find((option) => option.id !== decision.answer)!.id
  if (decision.kind === "multi") {
    const extra = decision.options.find((option) => !decision.answer.includes(option.id))!
    return [...decision.answer, extra.id]
  }
  const [first, ...rest] = decision.items
  const other = decision.categories.find((category) => category.id !== decision.answer[first.id])!
  return { ...decision.answer, [first.id]: other.id, ...Object.fromEntries(rest.map((item) => [item.id, decision.answer[item.id]])) }
}

export function correctAnswers(variant: MissionVariant): Record<string, DecisionAnswer> {
  return Object.fromEntries(variant.decisions.map((decision) => [decision.id, correctAnswer(decision)]))
}
