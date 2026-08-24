import {
  MCP_ENDPOINT,
  SERVER_NAME,
  type McpIndex,
  type McpResource,
  type ServerCard,
} from "../mcp-protocol"
import { absoluteUrl } from "../site"
import { lessonHref, type Registry } from "./registry"
import { LESSON_PATHS } from "./types"

/**
 * Builds the resource index the MCP server serves, and the discovery card that
 * advertises it.
 *
 * Every resource is backed by a markdown twin that `scripts/emit-markdown.ts`
 * already writes, so the server has no separate rendering path and cannot drift
 * from what `Accept: text/markdown` returns for the same lesson.
 */

export function buildMcpIndex(registry: Registry): McpIndex {
  const resources: McpResource[] = [
    {
      uri: "curriculum://index",
      name: "Curriculum",
      description:
        "Every published lesson, grouped by path and in teaching order, with summaries and durations.",
      mimeType: "text/markdown",
      file: "/learn.md",
      searchable: false,
    },
    {
      uri: "pattern://toolkit",
      name: "Pattern toolkit",
      description:
        "The plugins and skills actually installed and in daily use, with what each is reached for and how to install it.",
      mimeType: "text/markdown",
      file: "/patterns.md",
      searchable: false,
    },
  ]

  for (const path of LESSON_PATHS) {
    for (const id of registry.pathOrder[path]) {
      const lesson = registry.lessons[id]
      resources.push({
        uri: `lesson://${path}/${id}`,
        name: lesson.frontmatter.title,
        description: lesson.frontmatter.summary,
        mimeType: "text/markdown",
        file: `${lessonHref(lesson)}.md`,
        searchable: true,
      })
    }
  }

  return { resources }
}

export function buildServerCard(version: string): ServerCard {
  return {
    serverInfo: {
      name: SERVER_NAME,
      title: "Learn It",
      version,
    },
    transport: {
      type: "streamable-http",
      url: absoluteUrl(MCP_ENDPOINT),
    },
    /*
     * Only what is implemented. An empty `prompts` or `logging` object here
     * would be the same category of lie as advertising a server that does not
     * exist — a client would list them and get a method-not-found back.
     */
    capabilities: {
      resources: {},
      tools: {},
    },
    description:
      "Read the Learn It curriculum: 38 lessons on agentic system design for Claude and Codex, plus the pattern toolkit.",
  }
}
