import { describe, expect, it } from "vitest"
import { computeChainReliability } from "@/lib/content/lab-computations"

describe("computeChainReliability", () => {
  it("compounds independent step success and validation retries", () => {
    const result = computeChainReliability({
      steps: 4,
      stepSuccess: 0.92,
      validationCatches: 0.8,
      validate: true,
    })
    const effective = 0.92 + 0.08 * 0.8 * 0.92
    expect(result.validated).toBeCloseTo(effective ** 4)
    expect(result.validatedByStep[3]).toBeCloseTo(result.validated)
    expect(result.failedPer100).toBeCloseTo((1 - result.validated) * 100)
  })
})
