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
  number,
  label,
  blurb,
  hours,
  lessons,
  open = false,
}: {
  id: LessonPath
  number: number
  label: string
  blurb: string
  hours: number
  lessons: LessonDoc[]
  open?: boolean
}) {
  return (
    <details className="curriculum-band" data-path={id} open={open}>
      <summary className="curriculum-band-summary">
        <span className="curriculum-band-index" aria-hidden="true">
          {String(number).padStart(2, "0")}
        </span>
        <span className="curriculum-band-copy">
          <span className="curriculum-band-title" role="heading" aria-level={2}>
            {label}
          </span>
          <span className="curriculum-band-blurb">{blurb}</span>
        </span>
        <span className="curriculum-band-meta">
          <span>{lessons.length} lessons</span>
          <span className="meta-dot" aria-hidden="true" />
          <span>{hours}h</span>
        </span>
        <ChevronRightIcon className="curriculum-band-chevron" size={18} />
      </summary>

      <ol className="curriculum-lesson-list">
        {lessons.map((lesson, index) => (
          <li key={lesson.frontmatter.lesson_id}>
            <a className="curriculum-lesson" href={lessonHref(lesson)}>
              <span className="curriculum-lesson-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="curriculum-lesson-copy">
                <span className="curriculum-lesson-title">
                  {lesson.frontmatter.title}
                </span>
                <span className="curriculum-lesson-summary">
                  {lesson.frontmatter.summary}
                </span>
              </span>
              <span className="curriculum-lesson-meta">
                <span>{lesson.frontmatter.duration_minutes} min</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>
                  {ASSET_LABELS[lesson.frontmatter.reusable_asset_type] ??
                    lesson.frontmatter.reusable_asset_type}
                </span>
              </span>
              <ChevronRightIcon size={16} />
            </a>
          </li>
        ))}
      </ol>
    </details>
  )
}
