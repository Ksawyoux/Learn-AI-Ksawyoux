import Link from "next/link"
import { CurriculumPath } from "@/components/curriculum/CurriculumPath"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS, type LessonPath } from "@/lib/content/types"

export const metadata = {
  title: "Curriculum — Learn It",
  description:
    "Every lesson, in order. Each one works in Claude and in Codex and ends with something you keep.",
}

const PATH_COPY: Record<LessonPath, { label: string; blurb: string }> = {
  orientation: {
    label: "Orientation",
    blurb:
      "Get an agent running against a real project and ship one change you actually reviewed.",
  },
  "ai-user": {
    label: "AI User",
    blurb:
      "Understand what the model is doing well enough to drive it deliberately instead of hopefully.",
  },
  "ai-operator": {
    label: "AI Operator",
    blurb:
      "Configure a workspace an agent can work inside repeatedly, and safely enough to leave running.",
  },
  "agentic-system-design": {
    label: "Agentic System Design",
    blurb:
      "Compose the patterns into systems: chain, route, parallelise, and critique work an agent does on your behalf.",
  },
}

export default function CurriculumPage() {
  const registry = getRegistry()

  const paths = LESSON_PATHS.map((id) => {
    const lessons = registry.pathOrder[id].map(
      (lessonId) => registry.lessons[lessonId],
    )
    const minutes = lessons.reduce(
      (sum, lesson) => sum + lesson.frontmatter.duration_minutes,
      0,
    )
    return {
      id,
      ...PATH_COPY[id],
      lessons,
      hours: Math.round((minutes / 60) * 10) / 10,
    }
  }).filter((path) => path.lessons.length > 0)

  const total = paths.reduce((sum, path) => sum + path.lessons.length, 0)
  const totalHours =
    Math.round(paths.reduce((sum, path) => sum + path.hours, 0) * 10) / 10

  return (
    <main className="curriculum">
      <header className="curriculum-head">
        <h1 className="curriculum-title">The curriculum</h1>
        <p className="section-lede">
          {total} lessons in order, {totalHours} hours end to end. Prerequisites are
          advisory — nothing is locked, so start wherever you are honest about being.
        </p>
        <p className="curriculum-missions-link">
          Each path ends with a <Link href="/missions">chapter mission</Link> that puts its lessons to work together.
        </p>
      </header>

      {paths.map((path) => (
        <CurriculumPath
          key={path.id}
          id={path.id}
          label={path.label}
          blurb={path.blurb}
          hours={path.hours}
          lessons={path.lessons}
        />
      ))}
    </main>
  )
}
