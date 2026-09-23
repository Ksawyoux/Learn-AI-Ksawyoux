import { createHash } from "node:crypto"
import { ASSET_TYPE_LABELS, REGIONS } from "@/lib/content/labels"
import { ContentValidationError, lessonHref, type Registry } from "@/lib/content/registry"
import { LESSON_PATHS, type ContentIssue } from "@/lib/content/types"
import { absoluteUrl } from "@/lib/site"
import { inventoryAssetId, type InventoryEntry } from "./types"
import { assetExportMarkdown, assetFilename, normalizeAssetSource } from "./export"

/**
 * The inventory catalog, derived from published lessons at build time.
 *
 * There is deliberately no second list of artifacts to maintain: a lesson's
 * `<ReusableAsset>` is the item. Browser storage keeps only which items a
 * learner has collected, never their content.
 */
export type InventoryItem = InventoryEntry & {
  lessonHref: string
  summary: string
  pathLabel: string
  worldName: string
  /** Position in the curriculum, for the "curriculum order" sort. */
  order: number
  filename: string
  /** Asset body only, for rendering on the detail page. */
  body: string
  /** The copied and downloaded text. Identical on every surface. */
  markdown: string
}

export function inventoryDetailHref(lessonId: string): string {
  return `/inventory/${lessonId}`
}

export function buildInventoryCatalog(registry: Registry): {
  items: InventoryItem[]
  issues: ContentIssue[]
} {
  const items: InventoryItem[] = []
  const issues: ContentIssue[] = []
  let order = 0

  for (const path of LESSON_PATHS) {
    for (const lessonId of registry.pathOrder[path]) {
      const lesson = registry.lessons[lessonId]
      const { frontmatter } = lesson
      const typeLabel = ASSET_TYPE_LABELS[frontmatter.reusable_asset_type]
      const normalized = normalizeAssetSource(lesson.reusableAssetSource ?? "")

      for (const problem of normalized.problems) {
        issues.push({ file: lesson.filePath, field: "ReusableAsset", message: problem })
      }
      if (normalized.problems.length > 0) continue

      const title = normalized.title ?? `${frontmatter.title} — ${typeLabel}`
      const href = lessonHref(lesson)
      const markdown = assetExportMarkdown({
        title,
        typeLabel,
        lessonTitle: frontmatter.title,
        lessonUrl: absoluteUrl(href),
        body: normalized.body,
      })

      items.push({
        id: inventoryAssetId(lessonId),
        lessonId,
        title,
        type: frontmatter.reusable_asset_type,
        typeLabel,
        lessonTitle: frontmatter.title,
        path,
        /*
         * Hashes the authored content only. The export header carries the
         * site origin, which differs between preview and production builds;
         * that must not read as "updated since your last visit".
         */
        revision: createHash("sha256")
          .update(`${title}\n${frontmatter.reusable_asset_type}\n${normalized.body}`)
          .digest("hex")
          .slice(0, 12),
        lessonHref: href,
        summary: frontmatter.summary,
        pathLabel: REGIONS[path].label,
        worldName: REGIONS[path].worldName,
        order: order++,
        filename: assetFilename(lessonId, frontmatter.reusable_asset_type),
        body: normalized.body,
        markdown,
      })
    }
  }

  const filenames = new Map<string, string>()
  for (const item of items) {
    const existing = filenames.get(item.filename)
    if (existing) {
      issues.push({
        file: item.lessonId,
        field: "ReusableAsset",
        message: `export filename ${item.filename} collides with ${existing}`,
      })
    }
    filenames.set(item.filename, item.lessonId)
  }

  return { items, issues }
}

let cached: InventoryItem[] | null = null

/** Throws the same validation error as the registry, so a bad asset fails the build. */
export function getInventoryCatalog(registry: Registry): InventoryItem[] {
  if (cached) return cached
  const { items, issues } = buildInventoryCatalog(registry)
  if (issues.length > 0) throw new ContentValidationError(issues)
  cached = items
  return items
}

export function toEntry(item: InventoryItem): InventoryEntry {
  return {
    id: item.id,
    lessonId: item.lessonId,
    title: item.title,
    type: item.type,
    typeLabel: item.typeLabel,
    lessonTitle: item.lessonTitle,
    path: item.path,
    revision: item.revision,
  }
}
