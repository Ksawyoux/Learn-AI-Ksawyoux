import { TOOLKIT, TOOLKIT_CATEGORIES, TOOLKIT_CATEGORY_LABELS } from "../toolkit"
import { lessonHref, type Registry } from "./registry"
import { LESSON_PATHS, type LessonPath } from "./types"

/**
 * Markdown for the three index routes. The lesson bodies are prose already and
 * only need their wrappers removed; these three pages are assembled from React,
 * so their markdown is generated from the same registry the pages render from
 * rather than converted from their markup.
 */

const PATH_LABELS: Record<LessonPath, string> = {
  orientation: "Orientation",
  "ai-user": "AI User",
  "ai-operator": "AI Operator",
  "agentic-system-design": "Agentic System Design",
}

const PATH_BLURBS: Record<LessonPath, string> = {
  orientation:
    "Get an agent running against a real project and ship one change you actually reviewed.",
  "ai-user":
    "Understand what the model is doing well enough to drive it deliberately instead of hopefully.",
  "ai-operator":
    "Configure a workspace an agent can work inside repeatedly — and safely enough to leave running.",
  "agentic-system-design":
    "Compose the patterns into systems: chain, route, parallelise, and critique work an agent does on your behalf.",
}

function populatedPaths(registry: Registry): LessonPath[] {
  return LESSON_PATHS.filter((path) => registry.pathOrder[path].length > 0)
}

export function homeToMarkdown(registry: Registry): string {
  const paths = populatedPaths(registry)
  const total = paths.reduce(
    (sum, path) => sum + registry.pathOrder[path].length,
    0,
  )

  const lines = [
    "# Learn It",
    "",
    "> Practical agentic system design — for both Claude and Codex, from the terminal.",
    "",
    `${total} lessons that take you from running an agent to designing one you would`,
    "trust unattended. Every lesson works in Claude and in Codex, and every lesson ends",
    "with something you keep.",
    "",
    "No account. No signup. Nothing to install before lesson one.",
    "",
    "## What makes this different",
    "",
    "- **Both tools, every lesson.** Each lesson carries a working Claude implementation",
    "  and a working Codex one, and a lesson missing either fails the build.",
    "- **You leave holding something.** Every lesson ends with an artifact — an",
    "  instruction file, a config, a checklist, a review rubric.",
    "- **Security is not module 19.** Every lesson states what could go wrong with the",
    "  capability it just taught.",
    "",
    "## Paths, in order",
    "",
  ]

  for (const path of paths) {
    const ids = registry.pathOrder[path]
    lines.push(`### ${PATH_LABELS[path]}`, "")
    lines.push(PATH_BLURBS[path], "")
    lines.push(`${ids.length} lessons · starts with ${registry.lessons[ids[0]].frontmatter.title}`, "")
  }

  lines.push("Full curriculum: /learn", "Pattern toolkit: /patterns", "")
  return lines.join("\n")
}

export function curriculumToMarkdown(registry: Registry): string {
  const lines = ["# Curriculum", "", "> Every published lesson, in order.", ""]

  for (const path of populatedPaths(registry)) {
    const ids = registry.pathOrder[path]
    const minutes = ids.reduce(
      (sum, id) => sum + registry.lessons[id].frontmatter.duration_minutes,
      0,
    )

    lines.push(
      `## ${PATH_LABELS[path]}`,
      "",
      PATH_BLURBS[path],
      "",
      `${ids.length} lessons · ${Math.round((minutes / 60) * 10) / 10}h`,
      "",
    )

    for (const [index, id] of ids.entries()) {
      const lesson = registry.lessons[id]
      const { title, summary, duration_minutes } = lesson.frontmatter
      lines.push(
        `${index + 1}. **${title}** — ${summary}`,
        `   ${lessonHref(lesson)} · ${duration_minutes} min`,
        "",
      )
    }
  }

  return lines.join("\n")
}

export function patternsToMarkdown(): string {
  const lines = [
    "# Patterns",
    "",
    "> The working toolkit — the plugins and skills actually installed and in daily use.",
    "",
  ]

  for (const category of TOOLKIT_CATEGORIES) {
    const entries = TOOLKIT.filter((entry) => entry.category === category)
    if (entries.length === 0) continue

    lines.push(`## ${TOOLKIT_CATEGORY_LABELS[category]}`, "")

    for (const entry of entries) {
      lines.push(
        `### ${entry.name}`,
        "",
        entry.description,
        "",
        `**Why it earns a place:** ${entry.why}`,
        "",
        "Used for:",
        ...entry.usedFor.map((use) => `- ${use}`),
        "",
        `Source: ${entry.repo}${entry.version ? ` · v${entry.version}` : ""}`,
        "",
        "```bash",
        ...entry.install,
        "```",
        "",
      )
    }
  }

  return lines.join("\n")
}
