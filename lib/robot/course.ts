import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS } from "@/lib/content/types"
import { REGION_LABELS } from "./catalog"
import type { RobotCourse } from "./rules"

/** Server-only: reads the content registry. Pass the result to client components as a prop. */
export function buildRobotCourse(): RobotCourse {
  const registry = getRegistry()
  return {
    paths: LESSON_PATHS.map((path) => ({
      id: path,
      label: REGION_LABELS[path],
      lessons: registry.pathOrder[path].map((lessonId) => {
        const lesson = registry.lessons[lessonId]
        return {
          id: lessonId,
          title: lesson.frontmatter.title,
          href: lessonHref(lesson),
          capabilities: lesson.frontmatter.capabilities_unlocked,
        }
      }),
    })).filter((path) => path.lessons.length > 0),
  }
}
