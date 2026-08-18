import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import { mdxComponents } from "@/components/mdx"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS } from "@/lib/content/types"

export function generateStaticParams() {
  const registry = getRegistry()
  return LESSON_PATHS.flatMap((path) =>
    registry.pathOrder[path].map((lesson) => ({ path, lesson })),
  )
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ path: string; lesson: string }>
}) {
  const { path, lesson: lessonId } = await params
  const registry = getRegistry()
  const lesson = registry.lessons[lessonId]

  if (!lesson || lesson.frontmatter.path !== path) notFound()

  const { prev, next } = registry.prevNext[lessonId] ?? {
    prev: null,
    next: null,
  }

  return (
    <main>
      <nav aria-label="Breadcrumb">
        Learn / {lesson.frontmatter.path}
      </nav>
      <h1>{lesson.frontmatter.title}</h1>
      <p>{lesson.frontmatter.summary}</p>
      <p>
        Level {lesson.frontmatter.level} · {lesson.frontmatter.duration_minutes} min
      </p>

      <article>
        <MDXRemote source={lesson.body} components={mdxComponents} />
      </article>

      <nav aria-label="Lesson navigation">
        {prev ? (
          <a href={lessonHref(registry.lessons[prev])}>
            Previous: {registry.lessons[prev].frontmatter.title}
          </a>
        ) : null}
        {next ? (
          <a href={lessonHref(registry.lessons[next])}>
            Next: {registry.lessons[next].frontmatter.title}
          </a>
        ) : null}
      </nav>
    </main>
  )
}
