export const LAB_IDS = [
  "chain-reliability",
  "seam-validator",
  "router-bench",
  "rule-coverage",
  "schedule-simulator",
  "race-detector",
  "critique-panel",
  "loop-simulator",
] as const

export type LabId = (typeof LAB_IDS)[number]
