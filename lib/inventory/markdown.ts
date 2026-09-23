import { REGIONS } from "@/lib/content/labels"
import { LESSON_PATHS } from "@/lib/content/types"
import type { InventoryItem } from "./catalog"
import { inventoryDetailHref } from "./catalog"

/**
 * The `/inventory` twin for agents. A personal collection lives in the
 * learner's browser and cannot be rendered server-side, so this lists the
 * whole catalog: every asset a learner can collect, grouped by region.
 */
export function inventoryIndexMarkdown(items: InventoryItem[]): string {
  const lines = [
    "# Inventory",
    "",
    "> Every lesson ends with a reusable asset. Marking a lesson as explored adds its asset to the learner's inventory, which is stored in their browser. This is the full catalog of collectable assets.",
    "",
  ]
  for (const path of LESSON_PATHS) {
    const inRegion = items.filter((item) => item.path === path)
    if (inRegion.length === 0) continue
    lines.push(`## ${REGIONS[path].worldName} (${REGIONS[path].label})`, "")
    for (const item of inRegion) {
      lines.push(
        `- [${item.title}](${inventoryDetailHref(item.lessonId)}) — ${item.typeLabel}, from [${item.lessonTitle}](${item.lessonHref})`,
      )
    }
    lines.push("")
  }
  return `${lines.join("\n").trim()}\n`
}
