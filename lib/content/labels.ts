import type { LessonPath, ReusableAssetType } from "./types"

/**
 * Display names shared by the curriculum map, the lesson asset panel, and the
 * inventory. Kept in one place so an asset reads as the same kind of thing on
 * every surface that shows it.
 */
export const REGIONS: Record<LessonPath, { label: string; worldName: string; blurb: string }> = {
  orientation: {
    label: "Orientation",
    worldName: "Basecamp",
    blurb:
      "Get an agent running against a real project and ship one change you actually reviewed.",
  },
  "ai-user": {
    label: "AI User",
    worldName: "Observatory",
    blurb:
      "Understand what the model is doing well enough to drive it deliberately instead of hopefully.",
  },
  "ai-operator": {
    label: "AI Operator",
    worldName: "Workshop",
    blurb:
      "Configure a workspace an agent can work inside repeatedly, and safely enough to leave running.",
  },
  "agentic-system-design": {
    label: "Agentic System Design",
    worldName: "Systems Citadel",
    blurb:
      "Compose the patterns into systems: chain, route, parallelise, and critique work an agent does on your behalf.",
  },
}

export const ASSET_TYPE_LABELS: Record<ReusableAssetType, string> = {
  template: "Template",
  config: "Configuration",
  skill: "Skill",
  snippet: "Snippet",
  diagram: "Diagram",
  checklist: "Checklist",
  rubric: "Rubric",
  framework: "Framework",
  architecture: "Architecture",
  "threat-model": "Threat model",
  "eval-harness": "Eval harness",
  "decision-record": "Decision record",
}
