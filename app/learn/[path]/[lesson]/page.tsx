import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import { ModuleRail, type NavPath } from "@/components/layout/ModuleRail"
import { createMdxComponents, slugify } from "@/components/mdx"
import { mdxOptions } from "@/lib/content/mdx-options"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icon"
import { analyzeBody } from "@/lib/content/body"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS, type LessonPath } from "@/lib/content/types"

const PATH_LABELS: Record<LessonPath, string> = {
  orientation: "Orientation",
  "ai-user": "AI User",
  "ai-operator": "AI Operator",
  "agentic-system-design": "Agentic System Design",
}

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

  const navPaths: NavPath[] = LESSON_PATHS.filter(
    (id) => registry.pathOrder[id].length > 0,
  ).map((id) => ({
    id,
    label: PATH_LABELS[id],
    lessons: registry.pathOrder[id].map((childId) => {
      const child = registry.lessons[childId]
      return {
        id: childId,
        title: child.frontmatter.title,
        href: lessonHref(child),
        level: child.frontmatter.level,
      }
    }),
  }))

  const sections = analyzeBody(lesson.body).headings
  const position = registry.pathOrder[lesson.frontmatter.path].indexOf(lessonId)
  const pathLength = registry.pathOrder[lesson.frontmatter.path].length

  return (
    <div className="shell">
      <ModuleRail paths={navPaths} activeLessonId={lessonId} />

      <main className="lesson" id="content">
        <article className="lesson-body">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="/learn">Learn</a>
            <span aria-hidden="true">/</span>
            <a href={`/learn/${lesson.frontmatter.path}`}>
              {PATH_LABELS[lesson.frontmatter.path]}
            </a>
          </nav>

          <header className="lesson-head">
            <h1 className="lesson-title">{lesson.frontmatter.title}</h1>
            <p className="lesson-summary">{lesson.frontmatter.summary}</p>
            <div className="lesson-meta">
              <span className="badge">Level {lesson.frontmatter.level}</span>
              <span className="meta-dot" aria-hidden="true" />
              <span>{lesson.frontmatter.duration_minutes} min</span>
              {/*
                Position is only information once a path has somewhere to go.
                On a one-lesson path it says nothing useful and advertises how
                little curriculum exists.
              */}
              {pathLength > 1 ? (
                <>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>
                    Lesson {position + 1} of {pathLength}
                  </span>
                </>
              ) : null}
            </div>
          </header>

          <div className="prose">
            <MDXRemote
              source={lesson.body}
              components={createMdxComponents(lesson.reusableAssetSource)}
              options={mdxOptions}
            />
          </div>

          <nav className="lesson-foot" aria-label="Lesson navigation">
            {prev ? (
              <a className="step step-prev" href={lessonHref(registry.lessons[prev])}>
                <ChevronLeftIcon size={16} />
                <span className="step-text">
                  <span className="step-label">Previous</span>
                  <span className="step-title">
                    {registry.lessons[prev].frontmatter.title}
                  </span>
                </span>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a className="step step-next" href={lessonHref(registry.lessons[next])}>
                <span className="step-text">
                  <span className="step-label">Next</span>
                  <span className="step-title">
                    {registry.lessons[next].frontmatter.title}
                  </span>
                </span>
                <ChevronRightIcon size={16} />
              </a>
            ) : (
              <span />
            )}
          </nav>
        </article>
      </main>

      <aside className="contents" aria-label="On this page">
        <div className="contents-inner">
          <span className="contents-label">On this page</span>
          <ul className="contents-list">
            {sections.map((section) => (
              <li key={section}>
                <a href={`#${slugify(section)}`}>{section}</a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
