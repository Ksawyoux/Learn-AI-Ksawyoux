import { describe, expect, it } from "vitest"
import worker, { prefersMarkdown } from "@/worker/index"

/**
 * A stand-in for the Workers asset binding: it serves the two files this
 * negotiation depends on and 404s anything else, which is what the real handler
 * does for a path the export never wrote.
 */
function assets(files: Record<string, { body: string; type: string }>) {
  return {
    async fetch(request: Request): Promise<Response> {
      const { pathname } = new URL(request.url)
      const file = files[pathname]
      if (!file) {
        return new Response("not found", {
          status: 404,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        })
      }
      return new Response(file.body, {
        status: 200,
        headers: { "Content-Type": file.type },
      })
    },
  }
}

const env = {
  ASSETS: assets({
    "/markdown-manifest.json": {
      body: JSON.stringify({
        "/learn": { file: "/learn.md", tokens: 1889 },
      }),
      type: "application/json",
    },
    "/learn.md": { body: "# Curriculum\n", type: "text/plain" },
    "/learn": { body: "<html>curriculum</html>", type: "text/html; charset=utf-8" },
  }),
}

const get = (path: string, accept?: string) =>
  worker.fetch(
    new Request(`https://example.test${path}`, {
      headers: accept ? { Accept: accept } : {},
    }),
    env,
  )

describe("Accept negotiation", () => {
  it("serves markdown with its content type and token estimate", async () => {
    const response = await get("/learn", "text/markdown")

    expect(response.status).toBe(200)
    expect(response.headers.get("Content-Type")).toBe(
      "text/markdown; charset=utf-8",
    )
    expect(response.headers.get("X-Markdown-Tokens")).toBe("1889")
    expect(await response.text()).toBe("# Curriculum\n")
  })

  it("marks both variants as varying on Accept", async () => {
    const markdown = await get("/learn", "text/markdown")
    const html = await get("/learn", "text/html")

    expect(markdown.headers.get("Vary")).toContain("Accept")
    expect(html.headers.get("Vary")).toContain("Accept")
  })

  it("falls back to HTML for a route with no markdown twin", async () => {
    const response = await get("/nope", "text/markdown")

    expect(response.status).toBe(404)
    expect(response.headers.get("Content-Type")).toContain("text/html")
  })

  it("ignores the header on a non-GET request", async () => {
    const response = await worker.fetch(
      new Request("https://example.test/learn", {
        method: "POST",
        headers: { Accept: "text/markdown" },
      }),
      env,
    )

    expect(response.headers.get("Content-Type")).toContain("text/html")
  })
})

describe("prefersMarkdown", () => {
  /*
   * The one that matters: every browser sends a `*​/*` catch-all, so matching it
   * would serve markdown to everyone.
   */
  it("never matches a wildcard", () => {
    expect(prefersMarkdown("*/*")).toBe(false)
    expect(prefersMarkdown("text/*")).toBe(false)
    expect(
      prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"),
    ).toBe(false)
  })

  it("matches an explicit request", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true)
    expect(prefersMarkdown("text/markdown, text/html;q=0.9")).toBe(true)
    expect(prefersMarkdown("TEXT/MARKDOWN")).toBe(true)
  })

  it("respects q-value ordering against html", () => {
    expect(prefersMarkdown("text/markdown;q=0.9, text/html;q=0.5")).toBe(true)
    expect(prefersMarkdown("text/markdown;q=0.5, text/html;q=0.9")).toBe(false)
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false)
  })

  it("handles a missing header", () => {
    expect(prefersMarkdown(null)).toBe(false)
    expect(prefersMarkdown("")).toBe(false)
  })
})
