import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { visit } from "unist-util-visit"

/**
 * Turns an authored `<ReusableAsset>` block into the plain Markdown a learner
 * copies or downloads.
 *
 * The block is parsed rather than string-stripped so the wrapper is removed
 * structurally and everything the author wrote inside it (tables, fences,
 * placeholders) is sliced out byte for byte. Anything that would only mean
 * something to the MDX renderer is reported instead of dropped, because a
 * silently missing instruction is worse than a failed build.
 */

type Position = { start?: { offset?: number }; end?: { offset?: number } }
type Node = {
  type: string
  name?: string | null
  value?: string
  lang?: string | null
  depth?: number
  children?: Node[]
  position?: Position
}

export type NormalizedAsset = {
  /** Title found in the authored asset, or null when none is usable. */
  title: string | null
  /** Asset body with the wrapper, and the title block when one was lifted out, removed. */
  body: string
  /** Reasons this asset cannot be exported faithfully. Empty when it can. */
  problems: string[]
}

const JSX_TYPES = new Set([
  "mdxJsxFlowElement",
  "mdxJsxTextElement",
  "mdxFlowExpression",
  "mdxTextExpression",
  "mdxjsEsm",
])

function textOf(node: Node): string {
  let text = ""
  visit(node as never, (child: Node) => {
    if (child.type === "text" || child.type === "inlineCode") text += child.value ?? ""
  })
  return text.replace(/\s+/g, " ").trim()
}

function sliceNodes(source: string, nodes: Node[]): string {
  const start = nodes[0]?.position?.start?.offset
  const end = nodes.at(-1)?.position?.end?.offset
  if (typeof start !== "number" || typeof end !== "number") return ""
  return source.slice(start, end)
}

/**
 * A heading written inside a fenced template is a title only when it names
 * the thing. `# Decision` or `# Plan: <task>` are the template's own
 * placeholders, and promoting them would give the item a worse name than the
 * lesson fallback.
 */
function fencedTitle(node: Node): string | null {
  if (node.type !== "code") return null
  const first = (node.value ?? "").split("\n")[0]
  const match = first.match(/^#\s+(.+)$/)
  if (!match) return null
  const title = match[1].trim()
  if (/[<>[\]{}_]/.test(title)) return null
  if (title.split(/\s+/).length < 2) return null
  return title
}

function isTitleParagraph(node: Node): boolean {
  return (
    node.type === "paragraph" &&
    node.children?.length === 1 &&
    node.children[0].type === "strong"
  )
}

export function normalizeAssetSource(source: string): NormalizedAsset {
  const tree = unified().use(remarkParse).use(remarkMdx).parse(source) as unknown as Node
  const wrapper = tree.children?.find(
    (node) => node.type === "mdxJsxFlowElement" && node.name === "ReusableAsset",
  )
  if (!wrapper) {
    return { title: null, body: "", problems: ["no <ReusableAsset> element found"] }
  }

  const problems: string[] = []
  visit(wrapper as never, (node: Node) => {
    if (node === wrapper || !JSX_TYPES.has(node.type)) return
    const label = node.name ? `<${node.name}>` : node.type
    problems.push(
      `${label} inside <ReusableAsset> has no Markdown export; write it as Markdown or a fenced block`,
    )
  })

  let children = wrapper.children ?? []
  if (children.length === 0) problems.push("<ReusableAsset> is empty")

  let title: string | null = null
  const first = children[0]
  if (first && isTitleParagraph(first)) {
    title = textOf(first)
    children = children.slice(1)
  } else if (first?.type === "heading") {
    title = textOf(first)
    children = children.slice(1)
  } else if (first) {
    title = fencedTitle(first)
  }

  return { title: title || null, body: sliceNodes(source, children).trim(), problems }
}

export function assetFilename(lessonId: string, type: string): string {
  return `${lessonId}-${type}.md`
}

export function assetExportMarkdown({
  title,
  typeLabel,
  lessonTitle,
  lessonUrl,
  body,
}: {
  title: string
  typeLabel: string
  lessonTitle: string
  lessonUrl: string
  body: string
}): string {
  return `# ${title}\n\n${typeLabel} from the lesson “${lessonTitle}”: ${lessonUrl}\n\n${body}\n`
}
