import { describe, expect, it } from "vitest"
import { handleMcp } from "@/worker/mcp"
import { buildMcpIndex, buildServerCard } from "@/lib/content/mcp"
import { MCP_ENDPOINT, MCP_PROTOCOL_VERSION, SERVER_NAME } from "@/lib/mcp-protocol"
import { getRegistry } from "@/lib/content/registry"
import { SITE_ORIGIN } from "@/lib/site"

/* Built at import: getRegistry cold-parses the content tree. */
const index = buildMcpIndex(getRegistry())

const assets = {
  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url)
    const known = index.resources.some((resource) => resource.file === pathname)
    return known
      ? new Response(`# markdown for ${pathname}\n`, { status: 200 })
      : new Response("not found", { status: 404 })
  },
}

async function rpc(method: string, params?: unknown, id: number | null = 1) {
  const body: Record<string, unknown> = { jsonrpc: "2.0", method }
  if (id !== null) body.id = id
  if (params !== undefined) body.params = params

  const response = await handleMcp(
    new Request(`https://example.test${MCP_ENDPOINT}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    index,
    assets,
  )

  return { response, json: await response.json() as any }
}

describe("MCP server card", () => {
  const card = buildServerCard("1.0.0")

  it("names a transport endpoint on this origin", () => {
    expect(card.transport.type).toBe("streamable-http")
    expect(card.transport.url).toBe(`${SITE_ORIGIN}${MCP_ENDPOINT}`)
    expect(new URL(card.transport.url).origin).toBe(SITE_ORIGIN)
  })

  it("carries serverInfo with a name and version", () => {
    expect(card.serverInfo.name).toBe(SERVER_NAME)
    expect(card.serverInfo.version).toBe("1.0.0")
  })

  /*
   * A card is a promise a client will act on. Declaring a capability the handler
   * does not implement means the client lists it and gets method-not-found.
   */
  it("declares only capabilities the server implements", async () => {
    expect(Object.keys(card.capabilities).sort()).toEqual(["resources", "tools"])

    const { json } = await rpc("prompts/list")
    expect(json.error.code).toBe(-32601)
  })
})

describe("MCP index", () => {
  it("exposes every published lesson plus the two index resources", () => {
    const registry = getRegistry()
    const lessons = index.resources.filter((resource) => resource.searchable)

    expect(lessons).toHaveLength(Object.keys(registry.lessons).length)
    expect(index.resources.map((resource) => resource.uri)).toContain(
      "curriculum://index",
    )
    expect(index.resources.map((resource) => resource.uri)).toContain(
      "pattern://toolkit",
    )
  })

  it("gives every resource a unique uri", () => {
    const uris = index.resources.map((resource) => resource.uri)
    expect(new Set(uris).size).toBe(uris.length)
  })
})

describe("initialize", () => {
  it("answers with the protocol version and server info", async () => {
    const { json } = await rpc("initialize", {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "test", version: "1" },
    })

    expect(json.result.protocolVersion).toBe(MCP_PROTOCOL_VERSION)
    expect(json.result.serverInfo.name).toBe(SERVER_NAME)
    expect(json.result.capabilities).toEqual({ resources: {}, tools: {} })
  })
})

describe("resources", () => {
  it("lists resources without leaking the internal file mapping", async () => {
    const { json } = await rpc("resources/list")

    expect(json.result.resources).toHaveLength(index.resources.length)
    for (const resource of json.result.resources) {
      expect(resource.uri).toBeTruthy()
      expect(resource.mimeType).toBe("text/markdown")
      /* `file` and `searchable` are build-side plumbing, not part of the wire shape. */
      expect(resource).not.toHaveProperty("file")
      expect(resource).not.toHaveProperty("searchable")
    }
  })

  it("reads a lesson as markdown", async () => {
    const { json } = await rpc("resources/read", {
      uri: "lesson://agentic-system-design/chaining-steps",
    })

    expect(json.result.contents[0].mimeType).toBe("text/markdown")
    expect(json.result.contents[0].text).toContain("# markdown for")
  })

  it("rejects an unknown uri as invalid params", async () => {
    const { json } = await rpc("resources/read", { uri: "lesson://nope/nope" })
    expect(json.error.code).toBe(-32602)
  })

  it("requires a uri", async () => {
    const { json } = await rpc("resources/read", {})
    expect(json.error.code).toBe(-32602)
  })
})

describe("search_lessons", () => {
  const search = (query: string) =>
    rpc("tools/call", { name: "search_lessons", arguments: { query } })

  it("ranks a title match above a passing mention", async () => {
    const { json } = await search("approval gates")
    const text = json.result.content[0].text as string

    expect(text.indexOf("lesson://agentic-system-design/approval-gates")).toBe(0)
  })

  /*
   * An empty result is a valid answer from a tool that ran, not a tool failure —
   * `isError` would tell the client the call itself broke.
   */
  it("reports no matches without flagging an error", async () => {
    const { json } = await search("zzzzqqq")

    expect(json.result.content[0].text).toContain("No lessons matched")
    expect(json.result.isError).toBeUndefined()
  })

  it("never returns the non-searchable index resources", async () => {
    const { json } = await search("curriculum toolkit lesson")
    const text = json.result.content[0].text as string

    expect(text).not.toContain("curriculum://index")
    expect(text).not.toContain("pattern://toolkit")
  })

  it("rejects an unknown tool and a missing argument", async () => {
    const unknown = await rpc("tools/call", { name: "rm_rf", arguments: {} })
    expect(unknown.json.error.code).toBe(-32602)

    const missing = await rpc("tools/call", {
      name: "search_lessons",
      arguments: {},
    })
    expect(missing.json.error.code).toBe(-32602)
  })
})

describe("JSON-RPC framing", () => {
  it("returns 202 with no body for a notification", async () => {
    const response = await handleMcp(
      new Request(`https://example.test${MCP_ENDPOINT}`, {
        method: "POST",
        body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
      }),
      index,
      assets,
    )

    expect(response.status).toBe(202)
    expect(await response.text()).toBe("")
  })

  it("reports a parse error for a malformed body", async () => {
    const response = await handleMcp(
      new Request(`https://example.test${MCP_ENDPOINT}`, {
        method: "POST",
        body: "not json",
      }),
      index,
      assets,
    )

    expect((await response.json() as any).error.code).toBe(-32700)
  })

  it("rejects a body that is not JSON-RPC 2.0", async () => {
    const response = await handleMcp(
      new Request(`https://example.test${MCP_ENDPOINT}`, {
        method: "POST",
        body: JSON.stringify({ method: "initialize", id: 1 }),
      }),
      index,
      assets,
    )

    expect((await response.json() as any).error.code).toBe(-32600)
  })

  it("answers GET with 405 rather than an idle stream", async () => {
    const response = await handleMcp(
      new Request(`https://example.test${MCP_ENDPOINT}`),
      index,
      assets,
    )

    expect(response.status).toBe(405)
    expect(response.headers.get("Allow")).toContain("POST")
  })

  it("answers a CORS preflight", async () => {
    const response = await handleMcp(
      new Request(`https://example.test${MCP_ENDPOINT}`, { method: "OPTIONS" }),
      index,
      assets,
    )

    expect(response.status).toBe(204)
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
  })
})
