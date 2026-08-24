import Link from "next/link"
import { ChevronRightIcon } from "@/components/ui/Icon"
import { lessonHref } from "@/lib/content/registry"
import type { LessonDoc, LessonPath, ReusableAssetType } from "@/lib/content/types"

const ASSET_LABELS: Record<ReusableAssetType, string> = {
  template: "Template",
  config: "Config",
  skill: "Skill",
  snippet: "Snippet",
  diagram: "Diagram",
  checklist: "Checklist",
  rubric: "Rubric",
  framework: "Framework",
  architecture: "Architecture",
  "threat-model": "Threat model",
  "eval-harness": "Eval harness",
  "decision-record": "Decision record",
}

export function CurriculumPath({
  id,
  label,
  blurb,
  hours,
  lessons,
}: {
  id: LessonPath
  label: string
  blurb: string
  hours: number
  lessons: LessonDoc[]
}) {
  return (
    <section className="curriculum-path" data-path={id} aria-labelledby={`path-${id}`}>
      <header className="curriculum-path-head">
        <h2 className="curriculum-path-title" id={`path-${id}`}>
          {label}
        </h2>
        <span className="curriculum-path-meta">
          {lessons.length} lessons
          <span className="meta-dot" aria-hidden="true" />
          {hours}h
        </span>
        <p className="curriculum-path-blurb">{blurb}</p>
      </header>

      <ol className="curriculum-lesson-list">
        {lessons.map((lesson, index) => (
          <li key={lesson.frontmatter.lesson_id}>
            <Link className="curriculum-lesson" href={lessonHref(lesson)}>
              <span className="curriculum-lesson-index" aria-hidden="true">
                {index + 1}
              </span>
              <span className="curriculum-lesson-title">{lesson.frontmatter.title}</span>
              <span className="curriculum-lesson-asset">
                {ASSET_LABELS[lesson.frontmatter.reusable_asset_type] ??
                  lesson.frontmatter.reusable_asset_type}
              </span>
              <span className="curriculum-lesson-duration">
                {lesson.frontmatter.duration_minutes} min
              </span>
              <ChevronRightIcon size={16} />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
