import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { visit } from "unist-util-visit"
import { PLATFORMS, type Platform } from "./types"

/**
 * Spec parts 5 and 6 (Claude / Codex implementations) merge into one
 * "Implementation" section holding <PlatformTabs>. Both tracks stay
 * individually required — see validateLessonBody in loader.ts.
 */
export const LESSON_REQUIRED_SECTIONS = [
  "Outcome",
  "Why It Matters",
  "Mental Model",
  "How It Works",
  "Implementation",
  "Practical Example",
  "Common Failure Mode",
  "Practice",
  "Verification",
  "Key Takeaway",
  "Your Reusable Asset",
] as const

/**
 * Eighteen spec sections minus "Pattern Name" (which is frontmatter) and
 * minus one for merging the two platform-notes sections.
 */
export const PATTERN_REQUIRED_SECTIONS = [
  "Problem",
  "Context",
  "Solution Architecture",
  "When To Use",
  "When Not To Use",
  "Implementation Components",
  "Execution Flow",
  "Failure Modes",
  "Security Considerations",
  "Evaluation Method",
  "Minimal Implementation",
  "Implementation Notes",
  "Variations",
  "Related Patterns",
  "Real-World Examples",
  "References",
] as const

export type BodyFacts = {
  headings: string[]
  platformTracks: Platform[]
  securityNoteCount: number
  reusableAssetTypes: string[]
  reusableAssetSources: string[]
  diagramIds: string[]
  labIds: string[]
}

type JsxNode = {
  name: string | null
  attributes: Array<{
    type: string
    name?: string
    value?: unknown
  }>
  position?: {
    start?: { offset?: number }
    end?: { offset?: number }
  }
}

/**
 * Reads a string-valued JSX attribute. Also resolves `attr={"literal"}` —
 * a JSX expression container wrapping a single string literal — since that
 * is functionally identical to `attr="literal"` and authors write both.
 * Anything else expression-valued (a variable, a call, an interpolation)
 * cannot be resolved statically and is treated as absent.
 */
function stringAttribute(node: JsxNode, name: string): string | null {
  for (const attribute of node.attributes) {
    if (attribute.type !== "mdxJsxAttribute") continue
    if (attribute.name !== name) continue
    if (typeof attribute.value === "string") return attribute.value
    return literalStringExpression(attribute.value)
  }
  return null
}

function literalStringExpression(value: unknown): string | null {
  if (!value || typeof value !== "object") return null
  const raw = (value as { value?: unknown }).value
  if (typeof raw !== "string") return null
  const match = raw.trim().match(/^(['"`])(.*)\1$/)
  return match ? match[2] : null
}

function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value)
}

function rawNodeSource(node: JsxNode, source: string): string | null {
  const start = node.position?.start?.offset
  const end = node.position?.end?.offset
  if (typeof start !== "number" || typeof end !== "number") return null
  return source.slice(start, end)
}

export function analyzeBody(source: string): BodyFacts {
  const tree = unified().use(remarkParse).use(remarkMdx).parse(source)

  const headings: string[] = []
  const platformTracks: Platform[] = []
  const reusableAssetTypes: string[] = []
  const reusableAssetSources: string[] = []
  const diagramIds: string[] = []
  const labIds: string[] = []
  let securityNoteCount = 0

  visit(tree, (node) => {
    if (node.type === "heading" && "depth" in node && node.depth === 2) {
      let text = ""
      visit(node, "text", (child) => {
        text += (child as { value: string }).value
      })
      headings.push(text.trim())
      return
    }

    if (node.type !== "mdxJsxFlowElement" && node.type !== "mdxJsxTextElement") {
      return
    }

    const jsx = node as unknown as JsxNode
    switch (jsx.name) {
      case "Track": {
        const platform = stringAttribute(jsx, "platform")
        if (platform && isPlatform(platform) && !platformTracks.includes(platform)) {
          platformTracks.push(platform)
        }
        break
      }
      case "SecurityNote":
        securityNoteCount += 1
        break
      case "ReusableAsset": {
        const type = stringAttribute(jsx, "type")
        if (type) reusableAssetTypes.push(type)
        const raw = rawNodeSource(jsx, source)
        if (raw !== null) reusableAssetSources.push(raw)
        break
      }
      case "Diagram": {
        const id = stringAttribute(jsx, "id")
        if (id) diagramIds.push(id)
        break
      }
      case "Lab": {
        const id = stringAttribute(jsx, "id")
        if (id) labIds.push(id)
        break
      }
    }
  })

  return {
    headings,
    platformTracks,
    securityNoteCount,
    reusableAssetTypes,
    reusableAssetSources,
    diagramIds,
    labIds,
  }
}
