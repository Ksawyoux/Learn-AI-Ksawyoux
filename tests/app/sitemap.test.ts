import { describe, expect, it } from "vitest"
import sitemap from "@/app/sitemap"
import { ROBOTS_RULES, renderRobotsTxt } from "@/lib/robots"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { getInventoryCatalog } from "@/lib/inventory/catalog"
import { LESSON_PATHS } from "@/lib/content/types"
import { SITE_ORIGIN } from "@/lib/site"
import { MISSIONS, missionHref } from "@/lib/missions/catalog"

/*
 * Both of these run at module scope on purpose. `getRegistry` cold-parses every
 * MDX file in the project and memoises the result for the process, and that
 * first parse runs close enough to vitest's 5s per-test budget to time out when
 * it happens inside an `it`. Paying it during import keeps the tests measuring
 * the sitemap rather than the content loader.
 */
const registry = getRegistry()
const urls = sitemap().map((entry) => entry.url)

describe("sitemap.xml", () => {
  it("lists every published lesson and inventory item exactly once, plus the index routes", () => {
  it("lists every published lesson and mission exactly once, plus the index routes", () => {
    const expected = [
      "/",
      "/learn",
      "/patterns",
      ...LESSON_PATHS.flatMap((path) =>
        registry.pathOrder[path].map((id) => lessonHref(registry.lessons[id])),
      ),
      "/inventory",
      ...getInventoryCatalog(registry).map((item) => `/inventory/${item.lessonId}`),
      "/missions",
      ...MISSIONS.map(missionHref),
    ].map((path) => `${SITE_ORIGIN}${path}`)

    expect(urls).toEqual(expected)
    expect(new Set(urls).size).toBe(urls.length)
  })

  /*
   * The protocol requires absolute URLs, and a crawler drops any entry on a
   * different host than the sitemap itself — so a relative or foreign URL here
   * is not a partial failure, it silently removes that page from the index.
   */
  it("emits absolute URLs on a single origin", () => {
    for (const url of urls) {
      expect(new URL(url).origin).toBe(SITE_ORIGIN)
    }
  })

  /*
   * The export writes `learn.html`, not `learn/index.html`. A trailing slash
   * would submit a URL shape the site does not canonically serve, splitting
   * one page across two entries.
   */
  it("uses the slash-free canonical form the export actually writes", () => {
    for (const url of urls) {
      const { pathname } = new URL(url)
      if (pathname === "/") continue
      expect(pathname.endsWith("/")).toBe(false)
    }
  })

  it("never submits a URL that robots.txt disallows", () => {
    for (const url of urls) {
      const { pathname } = new URL(url)
      for (const prefix of ROBOTS_RULES.disallow) {
        expect(pathname.startsWith(prefix)).toBe(false)
      }
    }
  })
})

describe("robots.txt sitemap reference", () => {
  it("points at the sitemap this module generates", () => {
    expect(renderRobotsTxt()).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)
  })
})
