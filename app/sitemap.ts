import type { MetadataRoute } from "next"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { getInventoryCatalog, inventoryDetailHref } from "@/lib/inventory/catalog"
import { LESSON_PATHS } from "@/lib/content/types"
import { absoluteUrl } from "@/lib/site"
import { MISSIONS, missionHref } from "@/lib/missions/catalog"

/**
 * Emitted to `out/sitemap.xml` at build time, from the same registry that
 * generates the routes — so a lesson cannot ship without appearing here, and a
 * draft cannot appear here without shipping. `getRegistry` has already dropped
 * everything whose frontmatter status is not `published`.
 *
 * `lastmod`, `changefreq` and `priority` are all deliberately absent. The last
 * two are ignored outright by every major crawler. `lastmod` is the one worth
 * having, but the only value available at build time is the MDX file's mtime,
 * which in a fresh CI clone is the checkout time — the same wrong timestamp on
 * all 38 lessons. An omitted date is treated as unknown; a systematically wrong
 * one teaches the crawler to distrust the file. Deriving it from git history
 * would make it real, and is the upgrade if this file starts earning crawl
 * budget.
 */

/* Required by `output: "export"`; a metadata route is otherwise dynamic. */
export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const registry = getRegistry()

  const lessons = LESSON_PATHS.flatMap((path) =>
    registry.pathOrder[path].map((id) => lessonHref(registry.lessons[id])),
  )

  /*
   * Patterns have no per-pattern route — `app/patterns/page.tsx` renders the
   * whole toolkit on one page — so `/patterns` appears once rather than once
   * per entry. Listing `patternHref` values here would submit 404s.
   */
  const inventory = getInventoryCatalog(registry).map((item) => inventoryDetailHref(item.lessonId))

  const routes = ["/", "/learn", "/patterns", ...lessons, "/inventory", ...inventory]
  const missions = ["/missions", ...MISSIONS.map(missionHref)]
  const routes = ["/", "/learn", "/patterns", ...lessons, ...missions]

  return routes.map((path) => ({ url: absoluteUrl(path) }))
}
