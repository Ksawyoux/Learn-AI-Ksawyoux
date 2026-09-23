import type { LessonPath, ReusableAssetType } from "@/lib/content/types"

/**
 * The public facts about one collectable asset: small enough to ship to the
 * browser, and all reconciliation needs. Content stays in the static build.
 */
export type InventoryEntry = {
  id: string
  lessonId: string
  title: string
  type: ReusableAssetType
  typeLabel: string
  lessonTitle: string
  path: LessonPath
  revision: string
}

/**
 * One identity per lesson asset slot. It survives title, type, and content
 * changes, so none of those can create a duplicate item.
 */
export function inventoryAssetId(lessonId: string): string {
  return `lesson:${lessonId}:reusable`
}
