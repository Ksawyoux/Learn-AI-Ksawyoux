/**
 * Content negotiation in front of the static export.
 *
 * The site is otherwise pure static assets. This Worker exists for one reason:
 * to answer `Accept: text/markdown` with the markdown twin that
 * `scripts/emit-markdown.ts` wrote at build time, while every browser keeps
 * getting the HTML it asked for.
 *
 * `run_worker_first` in wrangler.jsonc lists only the page routes, so hashed
 * bundles, the icon, robots.txt and sitemap.xml still go straight from the
 * asset handler without paying for an invocation.
 */

import { MCP_ENDPOINT, type McpIndex } from "../lib/mcp-protocol"
import { handleMcp } from "./mcp"

type AssetFetcher = { fetch(request: Request): Promise<Response> }

interface Env {
  ASSETS: AssetFetcher
}

type ManifestEntry = { file: string; tokens: number }
type Manifest = Record<string, ManifestEntry>

/**
 * Cached for the lifetime of the isolate. The manifest is a build artifact and
 * cannot change under a running Worker — a new deploy gets a new isolate.
 */
let manifestPromise: Promise<Manifest> | null = null
let mcpIndexPromise: Promise<McpIndex> | null = null

function loadMcpIndex(env: Env, url: URL): Promise<McpIndex> {
  if (!mcpIndexPromise) {
    mcpIndexPromise = env.ASSETS.fetch(
      new Request(new URL("/mcp-index.json", url).toString()),
    )
      .then(async (response) =>
        response.ok ? ((await response.json()) as McpIndex) : { resources: [] },
      )
      .catch(() => ({ resources: [] }) as McpIndex)
  }
  return mcpIndexPromise
}

function loadManifest(env: Env, url: URL): Promise<Manifest> {
  if (!manifestPromise) {
    manifestPromise = env.ASSETS.fetch(
      new Request(new URL("/markdown-manifest.json", url).toString()),
    )
      .then(async (response) =>
        response.ok ? ((await response.json()) as Manifest) : {},
      )
      /* A missing or malformed manifest must degrade to HTML, never to a 500. */
      .catch(() => ({}) as Manifest)
  }
  return manifestPromise
}

/**
 * The q-value for one media type, per RFC 9110 §12.5.1.
 *
 * Only an explicit `text/markdown` counts. Matching `*​/*` would flip every
 * browser onto markdown, since browsers send `*​/*` as their catch-all — the
 * single most important thing this function must not do.
 */
function quality(accept: string, mediaType: string): number {
  for (const part of accept.split(",")) {
    const [type, ...params] = part.split(";").map((piece) => piece.trim())
    if (type.toLowerCase() !== mediaType) continue

    const q = params
      .map((param) => param.match(/^q=([0-9.]+)$/i)?.[1])
      .find((value) => value !== undefined)

    return q === undefined ? 1 : Number.parseFloat(q)
  }
  return 0
}

export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false
  const markdown = quality(accept, "text/markdown")
  if (markdown <= 0) return false
  return markdown >= quality(accept, "text/html")
}

/** `/learn/` and `/learn` are the same page; the export writes the latter. */
function normalisePath(pathname: string): string {
  if (pathname === "/") return "/"
  return pathname.replace(/\/+$/, "")
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === MCP_ENDPOINT) {
      return handleMcp(request, await loadMcpIndex(env, url), env.ASSETS)
    }

    const negotiable =
      (request.method === "GET" || request.method === "HEAD") &&
      prefersMarkdown(request.headers.get("Accept"))

    if (negotiable) {
      const manifest = await loadManifest(env, url)
      const entry = manifest[normalisePath(url.pathname)]

      if (entry) {
        const asset = await env.ASSETS.fetch(
          new Request(new URL(entry.file, url).toString(), {
            method: request.method,
          }),
        )

        if (asset.ok) {
          const headers = new Headers(asset.headers)
          headers.set("Content-Type", "text/markdown; charset=utf-8")
          headers.set("X-Markdown-Tokens", String(entry.tokens))
          headers.set("Vary", "Accept")
          return new Response(asset.body, { status: asset.status, headers })
        }
      }
    }

    /*
     * Falls through to HTML. `Vary: Accept` goes on this response too: without
     * it a shared cache can hand an agent's markdown to the next browser that
     * asks for the same URL, or the reverse.
     */
    const response = await env.ASSETS.fetch(request)
    const headers = new Headers(response.headers)
    headers.append("Vary", "Accept")
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  },
}
