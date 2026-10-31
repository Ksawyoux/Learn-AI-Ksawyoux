/**
 * Writes a markdown twin for every route into the export, after `next build`.
 *
 * These are what the Worker serves when a request carries `Accept:
 * text/markdown`. They are generated here rather than by a Next route because
 * `output: "export"` maps a route to one file, and every route already spends
 * that on its HTML.
 *
 * The manifest written alongside them is the Worker's lookup table: it maps a
 * request pathname to the markdown file and its token estimate, so the Worker
 * needs no knowledge of the content tree and no build-time codegen.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { getRegistry, lessonHref } from "../lib/content/registry"
import { buildAiCatalog } from "../lib/content/ard"
import { buildMcpIndex, buildServerCard } from "../lib/content/mcp"
import { estimateTokens, lessonToMarkdown } from "../lib/content/markdown"
import pkg from "../package.json"
import {
  curriculumToMarkdown,
  homeToMarkdown,
  patternsToMarkdown,
} from "../lib/content/markdown-index"
import { LESSON_PATHS } from "../lib/content/types"
import { getInventoryCatalog, inventoryDetailHref } from "../lib/inventory/catalog"
import { inventoryIndexMarkdown } from "../lib/inventory/markdown"
import { MISSIONS, missionHref } from "../lib/missions/catalog"
import { missionToMarkdown, missionsIndexMarkdown } from "../lib/missions/markdown"

const OUT = join(process.cwd(), "out")

export type MarkdownManifest = Record<string, { file: string; tokens: number }>

function main(): void {
  const registry = getRegistry()
  const inventory = getInventoryCatalog(registry)

  const pages: { route: string; markdown: string }[] = [
    { route: "/", markdown: homeToMarkdown(registry) },
    { route: "/learn", markdown: curriculumToMarkdown(registry) },
    { route: "/patterns", markdown: patternsToMarkdown() },
    ...LESSON_PATHS.flatMap((path) =>
      registry.pathOrder[path].map((id) => {
        const lesson = registry.lessons[id]
        return { route: lessonHref(lesson), markdown: lessonToMarkdown(lesson) }
      }),
    ),
    /*
     * An inventory item's twin is its export, byte for byte what Copy and
     * Download hand over, so an agent and a learner get the same file.
     */
    { route: "/inventory", markdown: inventoryIndexMarkdown(inventory) },
    ...inventory.map((item) => ({
      route: inventoryDetailHref(item.lessonId),
      markdown: item.markdown,
    })),
    { route: "/missions", markdown: missionsIndexMarkdown(MISSIONS) },
    ...MISSIONS.map((mission) => ({
      route: missionHref(mission),
      markdown: missionToMarkdown(
        mission,
        (id) => registry.lessons[id]?.frontmatter.title ?? id,
      ),
    })),
  ]

  const manifest: MarkdownManifest = {}
  const written = new Set<string>()

  for (const { route, markdown } of pages) {
    /* The home route would otherwise write to `out/.md`. */
    const file = route === "/" ? "/index.md" : `${route}.md`
    const target = join(OUT, file)

    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, markdown, "utf8")

    manifest[route] = { file, tokens: estimateTokens(markdown) }
    written.add(file)
  }

  writeFileSync(
    join(OUT, "markdown-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  )

  const totalTokens = Object.values(manifest).reduce(
    (sum, entry) => sum + entry.tokens,
    0,
  )
  console.log(
    `[markdown] wrote ${pages.length} markdown twins (~${totalTokens.toLocaleString()} tokens)`,
  )

  /*
   * The MCP resource index the Worker serves, and the card that advertises it.
   * Every resource points at a markdown file written above, so the server and
   * `Accept: text/markdown` cannot return different text for the same lesson.
   */
  const index = buildMcpIndex(registry)
  const missing = index.resources.filter((resource) => !written.has(resource.file))
  if (missing.length > 0) {
    throw new Error(
      `MCP index references markdown that was not generated: ${missing
        .map((resource) => resource.file)
        .join(", ")}`,
    )
  }

  writeFileSync(
    join(OUT, "mcp-index.json"),
    `${JSON.stringify(index, null, 2)}\n`,
    "utf8",
  )

  const cardDir = join(OUT, ".well-known", "mcp")
  mkdirSync(cardDir, { recursive: true })
  writeFileSync(
    join(cardDir, "server-card.json"),
    `${JSON.stringify(buildServerCard(pkg.version), null, 2)}\n`,
    "utf8",
  )

  console.log(
    `[mcp] wrote server card and an index of ${index.resources.length} resources`,
  )

  /*
   * The ARD capability manifest. Every entry names something written above or
   * by the card step, so the catalogue cannot advertise a resource this origin
   * does not serve.
   */
  const catalog = buildAiCatalog()
  const catalogPaths = catalog.entries.map((entry) => new URL(entry.url).pathname)
  const servedPaths = new Set([...written, "/.well-known/mcp/server-card.json"])
  const unserved = catalogPaths.filter((path) => !servedPaths.has(path))
  if (unserved.length > 0) {
    throw new Error(
      `ARD catalog advertises paths this build does not serve: ${unserved.join(", ")}`,
    )
  }

  mkdirSync(join(OUT, ".well-known"), { recursive: true })
  writeFileSync(
    join(OUT, ".well-known", "ai-catalog.json"),
    `${JSON.stringify(catalog, null, 2)}\n`,
    "utf8",
  )

  console.log(`[ard] wrote ai-catalog.json with ${catalog.entries.length} entries`)
}

main()
