import { describe, expect, it } from "vitest"
import { LAB_COMPONENTS, resolveLabComponent } from "@/components/labs/Lab"
import { LAB_IDS } from "@/lib/content/labs"

describe("dynamic lab component map", () => {
  it("keeps every LabId mapped to a loadable component", () => {
    expect(Object.keys(LAB_COMPONENTS)).toEqual([...LAB_IDS])

    for (const id of LAB_IDS) {
      expect(resolveLabComponent(id)).toBe(LAB_COMPONENTS[id])
      expect(resolveLabComponent(id)).toBeDefined()
    }
  })
})
