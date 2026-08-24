import {
  MCP_PROTOCOL_VERSION,
  SERVER_NAME,
  type McpIndex,
  type McpResource,
} from "../lib/mcp-protocol"

/**
 * A stateless MCP server over the streamable-HTTP transport.
 *
 * Everything it serves is public, read-only and already in the export: each
 * resource is one of the markdown twins, so a lesson read over MCP is byte-for-byte
 * what `Accept: text/markdown` returns for the same lesson. Statelessness is the
 * reason there is no session handling — there is no per-client state worth
 * keeping, so every request stands alone and any `Mcp-Session-Id` is ignored
 * rather than half-honoured.
 */

type Json = Record<string, unknown>

type RpcRequest = {
  jsonrpc: "2.0"
  id?: string | number | null
  method: string
  params?: Json
}

const JSON_RPC_VERSION = "2.0"

/* JSON-RPC 2.0 §5.1. */
const PARSE_ERROR = -32700
const INVALID_REQUEST = -32600
const METHOD_NOT_FOUND = -32601
const INVALID_PARAMS = -32602
const INTERNAL_ERROR = -32603

const SEARCH_LIMIT = 10

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Max-Age": "86400",
}

const SEARCH_TOOL = {
  name: "search_lessons",
  title: "Search lessons",
  description:
    "Find lessons by topic. Matches words in lesson titles and summaries and returns the resource URI for each hit, ranked by how many query words matched.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Words to look for, e.g. 'approval gates' or 'retrieval'.",
      },
    },
    required: ["query"],
  },
}

function rpcResult(id: RpcRequest["id"], result: Json): Response {
  return json({ jsonrpc: JSON_RPC_VERSION, id: id ?? null, result })
}

function rpcError(
  id: RpcRequest["id"],
  code: number,
  message: string,
): Response {
  return json({ jsonrpc: JSON_RPC_VERSION, id: id ?? null, error: { code, message } })
}

function json(body: Json, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  })
}

/**
 * Ranks by how many distinct query words appear in the title or summary. A
 * title match counts double: someone searching "approval gates" wants the
 * lesson called Approval Gates above one that mentions it in passing.
 */
function searchLessons(index: McpIndex, query: string): McpResource[] {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1)

  if (words.length === 0) return []

  return index.resources
    .filter((resource) => resource.searchable)
    .map((resource) => {
      const name = resource.name.toLowerCase()
      const description = resource.description.toLowerCase()
      const score = words.reduce((total, word) => {
        if (name.includes(word)) return total + 2
        if (description.includes(word)) return total + 1
        return total
      }, 0)
      return { resource, score }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, SEARCH_LIMIT)
    .map((hit) => hit.resource)
}

async function readResource(
  resource: McpResource,
  assets: { fetch(request: Request): Promise<Response> },
  base: URL,
): Promise<string | null> {
  const response = await assets.fetch(
    new Request(new URL(resource.file, base).toString()),
  )
  return response.ok ? response.text() : null
}

export async function handleMcp(
  request: Request,
  index: McpIndex,
  assets: { fetch(request: Request): Promise<Response> },
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  /*
   * The transport permits GET for a server-initiated SSE stream. This server
   * never initiates anything, so saying so with 405 is more useful to a client
   * than an idle stream it has to time out.
   */
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "POST, OPTIONS", ...CORS_HEADERS },
    })
  }

  let body: RpcRequest
  try {
    body = (await request.json()) as RpcRequest
  } catch {
    return rpcError(null, PARSE_ERROR, "Request body is not valid JSON.")
  }

  if (body?.jsonrpc !== JSON_RPC_VERSION || typeof body.method !== "string") {
    return rpcError(body?.id ?? null, INVALID_REQUEST, "Not a JSON-RPC 2.0 request.")
  }

  const { id, method, params } = body

  /* A notification carries no id and, per JSON-RPC, gets no response body. */
  if (id === undefined || id === null) {
    if (method.startsWith("notifications/")) {
      return new Response(null, { status: 202, headers: CORS_HEADERS })
    }
  }

  switch (method) {
    case "initialize":
      return rpcResult(id, {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { resources: {}, tools: {} },
        serverInfo: { name: SERVER_NAME, title: "Learn It", version: "1.0.0" },
        instructions:
          "Read lessons on agentic system design. Use search_lessons to find a lesson by topic, then read its lesson:// URI. curriculum://index lists everything in teaching order.",
      })

    case "ping":
      return rpcResult(id, {})

    case "resources/list":
      return rpcResult(id, {
        resources: index.resources.map(({ uri, name, description, mimeType }) => ({
          uri,
          name,
          description,
          mimeType,
        })),
      })

    case "resources/read": {
      const uri = typeof params?.uri === "string" ? params.uri : null
      if (!uri) return rpcError(id, INVALID_PARAMS, "params.uri is required.")

      const resource = index.resources.find((entry) => entry.uri === uri)
      if (!resource) return rpcError(id, INVALID_PARAMS, `Unknown resource: ${uri}`)

      const text = await readResource(resource, assets, new URL(request.url))
      if (text === null) {
        return rpcError(id, INTERNAL_ERROR, `Resource ${uri} could not be read.`)
      }

      return rpcResult(id, {
        contents: [{ uri, mimeType: resource.mimeType, text }],
      })
    }

    case "tools/list":
      return rpcResult(id, { tools: [SEARCH_TOOL] })

    case "tools/call": {
      const name = typeof params?.name === "string" ? params.name : null
      if (name !== SEARCH_TOOL.name) {
        return rpcError(id, INVALID_PARAMS, `Unknown tool: ${name ?? "(none)"}`)
      }

      const args = (params?.arguments ?? {}) as Json
      const query = typeof args.query === "string" ? args.query : null
      if (!query) {
        return rpcError(id, INVALID_PARAMS, "arguments.query is required.")
      }

      const hits = searchLessons(index, query)

      /*
       * No match is a normal answer, not a protocol failure — `isError` is for a
       * tool that could not run, and this one ran fine and found nothing.
       */
      const text =
        hits.length === 0
          ? `No lessons matched "${query}".`
          : hits
              .map((hit) => `${hit.uri}\n${hit.name} — ${hit.description}`)
              .join("\n\n")

      return rpcResult(id, { content: [{ type: "text", text }] })
    }

    default:
      return rpcError(id, METHOD_NOT_FOUND, `Unknown method: ${method}`)
  }
}
