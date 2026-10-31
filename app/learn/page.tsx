import { AdventureMap, type AdventurePath } from "@/components/curriculum/AdventureMap"
import { ASSET_TYPE_LABELS, REGIONS } from "@/lib/content/labels"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS } from "@/lib/content/types"

export const metadata = {
  title: "Adventure Map — Learn It",
  description:
    "Explore four regions of practical agentic AI lessons, with a trail that stays in your browser.",
}

export default function CurriculumPage() {
  const registry = getRegistry()

  const paths: AdventurePath[] = LESSON_PATHS.map((id) => {
    const lessons = registry.pathOrder[id].map(
      (lessonId) => registry.lessons[lessonId],
    )
    const minutes = lessons.reduce(
      (sum, lesson) => sum + lesson.frontmatter.duration_minutes,
      0,
    )

    return {
      id,
      ...REGIONS[id],
      lessons: lessons.map((lesson) => ({
        id: lesson.frontmatter.lesson_id,
        title: lesson.frontmatter.title,
        summary: lesson.frontmatter.summary,
        href: lessonHref(lesson),
        durationMinutes: lesson.frontmatter.duration_minutes,
        assetLabel: ASSET_TYPE_LABELS[lesson.frontmatter.reusable_asset_type],
        prerequisites: lesson.frontmatter.prerequisites.map((prerequisiteId) => {
          const prerequisite = registry.lessons[prerequisiteId]
          return {
            title: prerequisite.frontmatter.title,
            href: lessonHref(prerequisite),
          }
        }),
      })),
      hours: Math.round((minutes / 60) * 10) / 10,
    }
  }).filter((path) => path.lessons.length > 0)

  return (
    <main className="adventure-page">
      <AdventureMap paths={paths} />
    </main>
  )
}
