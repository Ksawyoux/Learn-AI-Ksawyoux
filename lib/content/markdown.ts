import { DEMOS, type DemoScript } from "./demos"
import type { LessonDoc } from "./types"

/**
 * Renders a lesson's MDX body as plain markdown, for agents that ask for
 * `text/markdown`.
 *
 * This works from the MDX source rather than from the rendered HTML on purpose.
 * A lesson is roughly a third custom components — two platform tracks, a
 * security note, a keepable artifact, terminal demos, interactive labs and SVG
 * diagrams — and converting the *rendered* page turns the labs into slider
 * noise and the diagrams into nothing. The source already is prose, so the
 * conversion is mostly deletion of wrappers plus a faithful rendering of the
 * seven components the lessons actually use.
 *
 * Every tag in `content/` is on its own line and never spans two — verified
 * across all 38 lessons — so a line scanner is sufficient and a JSX parser is
 * not. The scanner tracks fenced code so component-looking text inside a code
 * sample is never rewritten.
 */

const PLATFORM_HEADINGS: Record<string, string> = {
  claude: "Claude Code",
  codex: "Codex",
}

/** Both fence markers the content uses; `~~~` dominates but `` ``` `` appears too. */
const FENCE = /^(\s*)(~~~+|```+)/

function attr(line: string, name: string): string | null {
  return line.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null
}

/**
 * Shifts an ATX heading deeper. Track content carries its own `##` headings, so
 * a track rendered at `###` would be outranked by its own children; everything
 * inside one moves down two levels to keep the outline well-formed.
 */
function shiftHeading(line: string, by: number): string {
  if (by === 0) return line
  const match = line.match(/^(#{1,6})(\s+)(.*)$/)
  if (!match) return line
  const level = Math.min(match[1].length + by, 6)
  return `${"#".repeat(level)}${match[2]}${match[3]}`
}

function renderDemo(id: string): string[] {
  const demo: DemoScript | undefined = DEMOS[id]
  if (!demo) return []

  const lines = [`_Terminal demo — ${demo.label}_`, "", "```console"]

  for (const step of demo.steps) {
    if (step.cmd) lines.push(`$ ${step.cmd}`)
    for (const out of step.out ?? []) lines.push(out)
    if (step.note) lines.push(`# ${step.note}`)
    lines.push("")
  }

  while (lines.at(-1) === "") lines.pop()
  lines.push("```")
  return lines
}

/** Strips the wrappers and renders the components. Prose passes through intact. */
export function bodyToMarkdown(body: string): string {
  const out: string[] = []
  let fence: string | null = null
  let shift = 0

  for (const line of body.split("\n")) {
    const fenceMatch = line.match(FENCE)
    if (fenceMatch) {
      const marker = fenceMatch[2][0]
      if (fence === null) fence = marker
      else if (fence === marker) fence = null
      out.push(line)
      continue
    }

    if (fence !== null) {
      out.push(line)
      continue
    }

    const trimmed = line.trim()

    if (trimmed === "<PlatformTabs>" || trimmed === "</PlatformTabs>") continue
    if (trimmed === "</SecurityNote>") continue
    if (trimmed === "</ReusableAsset>") continue
    if (trimmed === "</Collapse>") continue

    if (trimmed === "</Track>") {
      shift = 0
      continue
    }

    if (trimmed.startsWith("<Track ")) {
      const platform = attr(trimmed, "platform") ?? ""
      out.push(`### ${PLATFORM_HEADINGS[platform] ?? platform}`)
      shift = 2
      continue
    }

    if (trimmed === "<SecurityNote>") {
      out.push("## Security")
      continue
    }

    if (trimmed.startsWith("<ReusableAsset")) {
      const type = attr(trimmed, "type")
      out.push(type ? `_Artifact you keep — ${type}._` : "")
      continue
    }

    if (trimmed.startsWith("<Collapse ")) {
      const title = attr(trimmed, "title")
      if (title) out.push(`#### ${title}`)
      continue
    }

    if (trimmed.startsWith("<Diagram ")) {
      const caption = attr(trimmed, "caption")
      const id = attr(trimmed, "id") ?? "diagram"
      out.push(caption ? `_Diagram (${id}) — ${caption}_` : `_Diagram (${id})._`)
      continue
    }

    if (trimmed.startsWith("<Lab ")) {
      const caption = attr(trimmed, "caption")
      const id = attr(trimmed, "id") ?? "lab"
      out.push(
        caption
          ? `_Interactive lab (${id}) — ${caption}_`
          : `_Interactive lab (${id})._`,
      )
      continue
    }

    if (trimmed.startsWith("<Demo ")) {
      const id = attr(trimmed, "id")
      if (id) out.push(...renderDemo(id))
      continue
    }

    out.push(shiftHeading(line, shift))
  }

  return collapseBlankRuns(out).join("\n").trim() + "\n"
}

/** Removing wrappers leaves triple blank lines behind; markdown only needs one. */
function collapseBlankRuns(lines: string[]): string[] {
  const out: string[] = []
  for (const line of lines) {
    if (line.trim() === "" && out.at(-1)?.trim() === "") continue
    out.push(line)
  }
  return out
}

export function lessonToMarkdown(lesson: LessonDoc): string {
  const { title, summary, level, duration_minutes, path, prerequisites } =
    lesson.frontmatter

  const head = [
    `# ${title}`,
    "",
    `> ${summary}`,
    "",
    `Path: ${path} · Level ${level} · ${duration_minutes} minutes`,
  ]

  if (prerequisites.length > 0) {
    head.push(`Prerequisites: ${prerequisites.join(", ")}`)
  }

  head.push("")
  return `${head.join("\n")}\n${bodyToMarkdown(lesson.body)}`
}

/**
 * A deliberately coarse token estimate for the `X-Markdown-Tokens` header.
 *
 * There is no tokenizer in this project's dependency tree and adding one to
 * label a response header is not worth the weight, so this uses the widely
 * quoted ~4-characters-per-token ratio for English prose. It is an estimate and
 * is documented as one; a caller budgeting context should treat it as within
 * roughly 20% rather than exact, and code blocks push it further out because
 * they tokenize more densely than prose.
 */
export function estimateTokens(markdown: string): number {
  return Math.ceil(markdown.length / 4)
}
