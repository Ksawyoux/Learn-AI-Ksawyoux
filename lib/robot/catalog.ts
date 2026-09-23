import type { LessonPath } from "@/lib/content/types"

export const ROBOT_CHASSIS = [
  { id: "capsule", label: "Capsule", description: "Soft corners and a compact stance." },
  { id: "vector", label: "Vector", description: "Angled panels and a quick silhouette." },
  { id: "stack", label: "Stack", description: "Layered modules with a sturdy base." },
] as const

export const ROBOT_FACES = [
  { id: "curious", label: "Curious", description: "Two bright eyes and a small smile." },
  { id: "focus", label: "Focus", description: "A precise visor built for concentration." },
  { id: "signal", label: "Signal", description: "A responsive waveform display." },
  { id: "terminal", label: "Terminal", description: "A tiny prompt waiting for the next task." },
] as const

export const ROBOT_ANTENNAS = [
  { id: "spark", label: "Spark", description: "A single signal mast." },
  { id: "fork", label: "Fork", description: "A branching receiver." },
  { id: "loop", label: "Loop", description: "A circular listening array." },
] as const

/*
 * The robot is an object the learner owns, so its materials are fixed data
 * rather than theme tokens: a cobalt robot stays cobalt in dark theme. Body
 * and shade sit against ROBOT_INK outlines; signal glows on the terminal-dark
 * face screen. tests/robot/catalog.test.ts holds every pair to 3:1, the WCAG
 * floor for graphical objects.
 */
export const ROBOT_INK = "#1d1d1f"
export const ROBOT_SCREEN = "#1d1d1f"

export const ROBOT_PALETTES = [
  { id: "ember", label: "Ember", description: "Warm ceramic with a burnt orange signal.", body: "#f2d4c2", shade: "#d9a88c", signal: "#ff8a4c" },
  { id: "cobalt", label: "Cobalt", description: "Cool blue plates with a bright core.", body: "#c9d8f2", shade: "#93aede", signal: "#6fb6ff" },
  { id: "moss", label: "Moss", description: "Muted green panels with a lime signal.", body: "#d3dfc4", shade: "#a7bd8e", signal: "#b5e36b" },
  { id: "orchid", label: "Orchid", description: "Soft violet plates with a lilac glow.", body: "#dccdf0", shade: "#b79fdc", signal: "#d7a6ff" },
  { id: "solar", label: "Solar", description: "Golden panels with a sunlit signal.", body: "#f3e0a6", shade: "#d9bd62", signal: "#ffd24a" },
  { id: "graphite", label: "Graphite", description: "Quiet neutral plates with a clear signal.", body: "#d6d6db", shade: "#a9a9b1", signal: "#f5f5f7" },
] as const

export type ChassisId = (typeof ROBOT_CHASSIS)[number]["id"]
export type FaceId = (typeof ROBOT_FACES)[number]["id"]
export type AntennaId = (typeof ROBOT_ANTENNAS)[number]["id"]
export type PaletteId = (typeof ROBOT_PALETTES)[number]["id"]

export type RobotAppearance = {
  chassis: ChassisId
  face: FaceId
  antenna: AntennaId
  palette: PaletteId
}

export const DEFAULT_APPEARANCE: RobotAppearance = {
  chassis: "capsule",
  face: "curious",
  antenna: "spark",
  palette: "ember",
}

export const ROBOT_STAGES = [
  {
    id: "prototype",
    label: "Prototype",
    path: null,
    description: "The starter form. Ready to learn beside you.",
  },
  {
    id: "scout",
    label: "Scout",
    path: "orientation",
    description: "Glowing foot lights for its first steps into the field.",
  },
  {
    id: "navigator",
    label: "Navigator",
    path: "ai-user",
    description: "Side sensors tuned to how a model behaves.",
  },
  {
    id: "operator",
    label: "Operator",
    path: "ai-operator",
    description: "Reinforced shoulder plates for repeatable agent work.",
  },
  {
    id: "architect",
    label: "Architect",
    path: "agentic-system-design",
    description: "An orbit ring for coordinating larger systems.",
  },
] as const satisfies ReadonlyArray<{
  id: string
  label: string
  path: LessonPath | null
  description: string
}>

export type RobotStageId = (typeof ROBOT_STAGES)[number]["id"]

export const ROBOT_UPGRADES = [
  { id: "terminal-badge", path: "orientation", label: "Terminal badge", description: "A field badge for running an agent from the terminal." },
  { id: "core-ring", path: "orientation", label: "Core ring", description: "A brighter ring around the robot's learning core." },
  { id: "tool-capsule", path: "orientation", label: "Tool capsule", description: "A compact chest module for your first reusable setup." },
  { id: "sensor-visor", path: "ai-user", label: "Sensor visor", description: "A wide lens for inspecting model output." },
  { id: "signal-fins", path: "ai-user", label: "Signal fins", description: "Twin receivers for context and verification signals." },
  { id: "context-display", path: "ai-user", label: "Context display", description: "A context meter across the robot's brow." },
  { id: "memory-pack", path: "ai-operator", label: "Memory pack", description: "A labeled pack reflecting rules and project facts." },
  { id: "tool-arm", path: "ai-operator", label: "Tool arm", description: "A precise utility arm for repeatable workflows." },
  { id: "permission-shell", path: "ai-operator", label: "Permission shell", description: "A protective plate that reflects scoped access." },
  { id: "planning-projector", path: "agentic-system-design", label: "Planning projector", description: "Projects the next bounded sequence of work." },
  { id: "routing-array", path: "agentic-system-design", label: "Routing array", description: "A small network that visualizes work moving to a handler." },
  { id: "evaluation-lens", path: "agentic-system-design", label: "Evaluation lens", description: "A calibrated lens for inspecting system behavior." },
] as const satisfies ReadonlyArray<{
  id: string
  path: LessonPath
  label: string
  description: string
}>

export type RobotUpgradeId = (typeof ROBOT_UPGRADES)[number]["id"]

export const ABILITY_DEFINITIONS = [
  { capability: "runs-terminal-agent", label: "Terminal core", description: "Set up and run a terminal agent against a real project." },
  { capability: "persists-project-facts", label: "Memory pack", description: "Keep project facts available without turning them into permanent rules." },
  { capability: "scopes-agent-permissions", label: "Permission shield", description: "Choose where reading, writing, and approval boundaries belong." },
  { capability: "routes-work-to-handler", label: "Routing projector", description: "Send work to a handler using explicit, inspectable routing rules." },
  { capability: "plans-before-executing", label: "Planning module", description: "Separate planning from execution before a system changes anything." },
  { capability: "builds-eval-harness", label: "Evaluation lens", description: "Build a repeatable harness for checking an agentic system." },
] as const

export type AbilityDefinition = (typeof ABILITY_DEFINITIONS)[number]

/*
 * One slot per region is what lets any mix of earned upgrades compose without
 * collisions: the three items inside a region share a slot and are mutually
 * exclusive by design, and no two regions ever draw in the same place.
 */
export const REGION_SLOTS: Record<LessonPath, { id: string; label: string }> = {
  orientation: { id: "chest", label: "Chest" },
  "ai-user": { id: "head", label: "Head" },
  "ai-operator": { id: "side", label: "Side" },
  "agentic-system-design": { id: "shoulder", label: "Shoulder" },
}

export const REGION_LABELS: Record<LessonPath, string> = {
  orientation: "Orientation",
  "ai-user": "AI User",
  "ai-operator": "AI Operator",
  "agentic-system-design": "Agentic System Design",
}

export function isCatalogId<T extends { id: string }>(
  value: unknown,
  catalog: readonly T[],
): value is T["id"] {
  return typeof value === "string" && catalog.some((entry) => entry.id === value)
}

export function stageForPath(path: LessonPath): RobotStageId {
  return ROBOT_STAGES.find((stage) => stage.path === path)?.id ?? "prototype"
}

export function upgradesForPath(path: LessonPath) {
  return ROBOT_UPGRADES.filter((upgrade) => upgrade.path === path)
}
