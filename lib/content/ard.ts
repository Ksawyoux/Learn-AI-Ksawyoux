import { absoluteUrl, SITE_ORIGIN } from "../site"

/**
 * The ARD capability manifest served at `/.well-known/ai-catalog.json`.
 *
 * Every entry names something this origin actually serves and that was verified
 * against a running Worker: the MCP server card, and the two markdown documents
 * the build generates. Nothing here is aspirational — a catalogue is read by
 * agents deciding what to connect to, so an entry pointing at a 404 costs more
 * than an absent entry.
 *
 * Shape follows the ARD spec: `urn:air:<publisher>:<namespace>:<name>` where the
 * publisher is an FQDN, `specVersion` is "1.0", and each entry carries exactly
 * one of `url` or `data`. Note that the older ai-catalog page still shows
 * `urn:ai:`; the ARD spec is explicit that the namespace identifier is `air`.
 */

export type ArdEntry = {
  identifier: string
  displayName: string
  description: string
  type: string
  url: string
  representativeQueries: string[]
}

export type AiCatalog = {
  specVersion: "1.0"
  host: {
    displayName: string
    identifier: string
    documentationUrl: string
  }
  entries: ArdEntry[]
}

/** The URN publisher segment is an FQDN, not an origin. */
function publisher(): string {
  return new URL(SITE_ORIGIN).hostname
}

export function buildAiCatalog(): AiCatalog {
  const domain = publisher()
  const urn = (namespace: string, name: string) =>
    `urn:air:${domain}:${namespace}:${name}`

  return {
    specVersion: "1.0",
    host: {
      displayName: "Learn It",
      identifier: domain,
      documentationUrl: absoluteUrl("/"),
    },
    entries: [
      {
        identifier: urn("mcp", "learn-it"),
        displayName: "Learn It curriculum server",
        description:
          "MCP server exposing 38 lessons on agentic system design and the pattern toolkit as readable resources, with a search tool for finding a lesson by topic.",
        /*
         * The card, not the transport endpoint: a client reads the card to learn
         * the transport and capabilities, and the card names the /mcp endpoint
         * itself. Pointing straight at the endpoint would hand a catalogue
         * reader a URL that only answers JSON-RPC POSTs.
         */
        type: "application/mcp-server-card+json",
        url: absoluteUrl("/.well-known/mcp/server-card.json"),
        representativeQueries: [
          "find a lesson about chaining LLM calls into a reliable pipeline",
          "how do I put human approval gates in an agent",
          "what should I measure when evaluating an agentic system",
          "teach me to write an instruction file my agent will actually follow",
        ],
      },
      {
        identifier: urn("content", "curriculum"),
        displayName: "Curriculum index",
        description:
          "Every published lesson in teaching order, grouped into four paths, with a summary and duration for each.",
        type: "text/markdown",
        url: absoluteUrl("/learn.md"),
        representativeQueries: [
          "what order should I learn to build AI agents in",
          "list the lessons for learning agentic system design",
          "curriculum for going from a chat box to a terminal agent",
        ],
      },
      {
        identifier: urn("content", "pattern-toolkit"),
        displayName: "Pattern toolkit",
        description:
          "The plugins and skills actually installed and in daily use, with what each is reached for and the commands to install it.",
        type: "text/markdown",
        url: absoluteUrl("/patterns.md"),
        representativeQueries: [
          "which Claude Code plugins are worth installing",
          "what tooling does a solo developer use with a coding agent",
          "recommended skills for agentic development",
        ],
      },
    ],
  }
}
