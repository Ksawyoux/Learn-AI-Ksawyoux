import Link from "next/link"
import { getRegistry, lessonHref } from "@/lib/content/registry"

export default function NotFound() {
  const registry = getRegistry()
  const firstLessonId = registry.pathOrder.orientation[0]
  const firstLessonHref = firstLessonId
    ? lessonHref(registry.lessons[firstLessonId])
    : "/learn"

  return (
    <main className="empty">
      <h1 className="empty-line">This route does not exist.</h1>
      <p className="empty-body">
        Start with the curriculum or open the first lesson.
      </p>
      <div className="empty-actions">
        <Link className="button button-primary" href="/learn">
          Open the curriculum
        </Link>
        <Link className="button button-quiet" href={firstLessonHref}>
          Start with lesson one
        </Link>
      </div>
    </main>
  )
}
