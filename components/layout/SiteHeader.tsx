import Link from "next/link"
import { SiteNav } from "@/components/layout/SiteNav"
import { SiteSearch, type SearchEntry } from "@/components/layout/SiteSearch"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { RobotHeaderLink } from "@/components/robot/RobotHeaderLink"
import { LogoMark } from "@/components/ui/Logo"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { TOOLKIT, TOOLKIT_CATEGORY_LABELS } from "@/lib/toolkit"
import { LESSON_PATHS, type LessonPath } from "@/lib/content/types"
import { buildRobotCourse } from "@/lib/robot/course"
import { requirementsFromCourse } from "@/lib/robot/rules"

const PATH_LABELS: Record<LessonPath, string> = {
  orientation: "Orientation",
  "ai-user": "AI User",
  "ai-operator": "AI Operator",
  "agentic-system-design": "Agentic System Design",
}

/**
 * Built once on the server and shipped with the page. The whole index is 38
 * short entries, so sending it beats a search endpoint the static export
 * would have no way to host.
 */
function buildIndex(): SearchEntry[] {
  const registry = getRegistry()

  const lessons: SearchEntry[] = LESSON_PATHS.flatMap((path) =>
    registry.pathOrder[path].map((lessonId) => {
      const lesson = registry.lessons[lessonId]
      return {
        id: `lesson-${lessonId}`,
        title: lesson.frontmatter.title,
        summary: lesson.frontmatter.summary,
        href: lessonHref(lesson),
        group: PATH_LABELS[path],
        kind: "lesson" as const,
      }
    }),
  )

  const tools: SearchEntry[] = TOOLKIT.map((entry) => ({
    id: `tool-${entry.id}`,
    title: entry.name,
    summary: entry.description,
    href: "/patterns",
    group: TOOLKIT_CATEGORY_LABELS[entry.category],
    kind: "tool" as const,
  }))

  return [...lessons, ...tools]
}

/**
 * Translucent, hairline-ruled, and deliberately quiet. The header's job on a
 * reading surface is to stay locatable and otherwise get out of the way.
 */
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="wordmark" aria-label="Learn It — home">
          <LogoMark />
          <span className="wordmark-name">Learn It</span>
        </Link>

        <SiteNav />

        <div className="site-header-actions">
          <SiteSearch index={buildIndex()} />
          <RobotHeaderLink requirements={requirementsFromCourse(buildRobotCourse())} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
