export const LAB_IDS = [
  "chain-reliability",
  "seam-validator",
  "router-bench",
  "rule-coverage",
  "schedule-simulator",
  "race-detector",
  "critique-panel",
  "loop-simulator",
  "memory-budget",
  "eval-sample-size",
  "chunking-lab",
  "retrieval-ranking",
] as const

export type LabId = (typeof LAB_IDS)[number]
