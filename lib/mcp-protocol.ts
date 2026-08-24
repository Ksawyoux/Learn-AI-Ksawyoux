/**
 * Shapes shared by the build step that generates the MCP index and the Worker
 * that serves it.
 *
 * This module deliberately imports nothing. The build side reaches the content
 * registry, which reads from disk; the Worker cannot. Keeping the contract in a
 * leaf module is what stops `node:fs` being dragged into the Worker bundle.
 */

/** The MCP revision this server implements. */
export const MCP_PROTOCOL_VERSION = "2025-06-18"

export const MCP_ENDPOINT = "/mcp"

export const SERVER_NAME = "learn-it"

export type McpResource = {
  uri: string
  name: string
  description: string
  mimeType: "text/markdown"
  /** The generated markdown twin backing this resource, as an export path. */
  file: string
  /** Only lessons take part in `search_lessons`; the index pages do not. */
  searchable: boolean
}

export type McpIndex = {
  resources: McpResource[]
}

export type ServerCard = {
  serverInfo: { name: string; title: string; version: string }
  transport: { type: "streamable-http"; url: string }
  capabilities: { resources: Record<string, never>; tools: Record<string, never> }
  description: string
}
