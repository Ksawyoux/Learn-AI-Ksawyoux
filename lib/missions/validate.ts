import { z } from "zod"
import type { Registry } from "@/lib/content/registry"
import { LESSON_PATHS, type ContentIssue } from "@/lib/content/types"
import type { Mission, MissionVariant } from "./types"

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const id = z.string().regex(KEBAB, "must be kebab-case")
const text = z.string().trim().min(1)
const choice = z.object({ id, label: text })
const range = z.tuple([z.number().int().positive(), z.number().int().positive()])

const decision = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("single"), id, prompt: text, options: z.array(choice).min(2), answer: id }),
  z.object({ kind: z.literal("multi"), id, prompt: text, options: z.array(choice).min(3), answer: z.array(id).min(1) }),
  z.object({
    kind: z.literal("classify"),
    id,
    prompt: text,
    categories: z.array(choice).min(2),
    items: z.array(choice.extend({ detail: z.string().optional() })).min(3),
    answer: z.record(z.string(), id),
  }),
])

const variant = z.object({
  id,
  title: text,
  scenario: text,
  evidence: z.array(
    z.object({
      id,
      title: text,
      kind: z.enum(["brief", "diff", "terminal", "source", "config", "table", "transcript"]),
      meta: z.string().optional(),
      body: text,
    }),
  ).min(1),
  decisions: z.array(decision).min(3),
  steps: z.array(
    z.object({ id, title: text, intro: text, decisionIds: z.array(id).min(1), evidenceIds: z.array(id) }),
  ).min(2),
  solution: z.record(z.string(), text),
})

const reward = z.object({ id: z.string().min(1), label: text, description: text })

export const missionSchema = z.object({
  id,
  path: z.enum([...LESSON_PATHS] as [string, ...string[]]),
  region: text,
  landmark: text,
  title: text,
  summary: text.max(220),
  revision: z.number().int().positive(),
  capstoneLessonId: id,
  preparation: z.array(id).min(1),
  minutes: range,
  criteria: z.array(
    z.object({ id, label: text, decisionIds: z.array(id).min(1), feedback: text, hint: text, lessonId: id }),
  ).min(3),
  variants: z.array(variant).min(2),
  project: z.object({
    rubricVersion: z.number().int().positive(),
    goal: text,
    prerequisites: z.array(text).min(1),
    scope: z.array(text).min(1),
    artifact: text,
    steps: z.array(text).min(3),
    platformNotes: z.object({ claude: text, codex: text }),
    checks: z.array(text).min(1),
    rubric: z.array(z.object({ id, label: text, detail: text })).min(3),
    starter: z.object({
      summary: text,
      files: z.array(z.object({ path: text, body: text })).min(1),
    }),
    minutes: range,
  }),
  rewards: z.object({ browser: reward, project: reward }),
})

function duplicates(values: string[]): string[] {
  const seen = new Set<string>()
  return [...new Set(values.filter((value) => seen.has(value) || !seen.add(value)))]
}

function checkVariant(mission: Mission, v: MissionVariant, issue: (field: string, message: string) => void) {
  const where = `variants.${v.id}`
  const decisionIds = v.decisions.map((d) => d.id)
  const evidenceIds = new Set(v.evidence.map((e) => e.id))

  for (const dup of duplicates(decisionIds)) issue(`${where}.decisions`, `duplicate decision id "${dup}"`)
  for (const dup of duplicates(v.evidence.map((e) => e.id))) issue(`${where}.evidence`, `duplicate evidence id "${dup}"`)
  for (const dup of duplicates(v.steps.map((s) => s.id))) issue(`${where}.steps`, `duplicate step id "${dup}"`)

  const stepped = v.steps.flatMap((s) => s.decisionIds)
  for (const decisionId of decisionIds) {
    if (!stepped.includes(decisionId)) issue(`${where}.steps`, `decision "${decisionId}" is not reachable from any step`)
    if (!v.solution[decisionId]) issue(`${where}.solution`, `decision "${decisionId}" has no worked solution`)
  }
  for (const dup of duplicates(stepped)) issue(`${where}.steps`, `decision "${dup}" appears in more than one step`)
  for (const step of v.steps) {
    for (const decisionId of step.decisionIds) {
      if (!decisionIds.includes(decisionId)) issue(`${where}.steps.${step.id}`, `unknown decision "${decisionId}"`)
    }
    for (const evidenceId of step.evidenceIds) {
      if (!evidenceIds.has(evidenceId)) issue(`${where}.steps.${step.id}`, `unknown evidence "${evidenceId}"`)
    }
  }
  const shown = new Set(v.steps.flatMap((s) => s.evidenceIds))
  for (const evidenceId of evidenceIds) {
    if (!shown.has(evidenceId)) issue(`${where}.evidence`, `evidence "${evidenceId}" is never shown`)
  }

  for (const criterion of mission.criteria) {
    for (const decisionId of criterion.decisionIds) {
      if (!decisionIds.includes(decisionId)) {
        issue(`${where}`, `criterion "${criterion.id}" needs decision "${decisionId}", which this variant lacks`)
      }
    }
  }
  const graded = new Set(mission.criteria.flatMap((c) => c.decisionIds))
  for (const decisionId of decisionIds) {
    if (!graded.has(decisionId)) issue(`${where}.decisions`, `decision "${decisionId}" is not graded by any criterion`)
  }

  for (const d of v.decisions) {
    const field = `${where}.decisions.${d.id}`
    if (d.kind === "single" || d.kind === "multi") {
      const options = d.options.map((o) => o.id)
      for (const dup of duplicates(options)) issue(field, `duplicate option "${dup}"`)
      const answers = d.kind === "single" ? [d.answer] : d.answer
      for (const answer of answers) if (!options.includes(answer)) issue(field, `answer "${answer}" is not an option`)
      if (d.kind === "multi" && d.answer.length === d.options.length) {
        issue(field, "every option is correct, so the decision tests nothing")
      }
    } else {
      const categories = d.categories.map((c) => c.id)
      for (const item of d.items) {
        const answer = d.answer[item.id]
        if (!answer) issue(field, `item "${item.id}" has no answer`)
        else if (!categories.includes(answer)) issue(field, `item "${item.id}" answers unknown category "${answer}"`)
      }
      for (const key of Object.keys(d.answer)) {
        if (!d.items.some((item) => item.id === key)) issue(field, `answer for unknown item "${key}"`)
      }
    }
  }
}

/** Structural and cross-reference checks against the published registry. Returns every issue found. */
export function validateMissions(missions: Mission[], registry: Pick<Registry, "lessons" | "pathOrder">): ContentIssue[] {
  const issues: ContentIssue[] = []

  for (const dup of duplicates(missions.map((m) => m.id))) {
    issues.push({ file: "lib/missions", message: `duplicate mission id "${dup}"` })
  }
  const rewardIds = missions.flatMap((m) => [m.rewards.browser.id, m.rewards.project.id])
  for (const dup of duplicates(rewardIds)) {
    issues.push({ file: "lib/missions", message: `duplicate reward id "${dup}"` })
  }

  for (const mission of missions) {
    const file = `lib/missions/content/${mission.id}`
    const issue = (field: string, message: string) => issues.push({ file, field, message })

    const parsed = missionSchema.safeParse(mission)
    if (!parsed.success) {
      for (const problem of parsed.error.issues) issue(problem.path.join("."), problem.message)
      continue
    }

    const lessonRefs = [
      ["capstoneLessonId", mission.capstoneLessonId],
      ...mission.preparation.map((lessonId) => ["preparation", lessonId]),
      ...mission.criteria.map((c) => [`criteria.${c.id}.lessonId`, c.lessonId]),
    ]
    for (const [field, lessonId] of lessonRefs) {
      if (!registry.lessons[lessonId]) issue(field, `"${lessonId}" is not a published lesson`)
    }
    const order = registry.pathOrder[mission.path as keyof Registry["pathOrder"]] ?? []
    if (order.length > 0 && order[order.length - 1] !== mission.capstoneLessonId) {
      issue("capstoneLessonId", `"${mission.capstoneLessonId}" is not the last lesson of ${mission.path}`)
    }

    for (const dup of duplicates(mission.criteria.map((c) => c.id))) issue("criteria", `duplicate criterion "${dup}"`)
    for (const dup of duplicates(mission.variants.map((v) => v.id))) issue("variants", `duplicate variant "${dup}"`)
    for (const dup of duplicates(mission.project.rubric.map((r) => r.id))) issue("project.rubric", `duplicate rubric item "${dup}"`)
    for (const variantEntry of mission.variants) checkVariant(mission, variantEntry, issue)
  }

  const paths = missions.map((m) => m.path)
  for (const dup of duplicates(paths)) issues.push({ file: "lib/missions", message: `two missions for path "${dup}"` })

  return issues
}
