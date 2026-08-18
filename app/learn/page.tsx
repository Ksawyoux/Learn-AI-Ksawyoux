import { ChevronRightIcon } from "@/components/ui/Icon"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import {
  LESSON_PATHS,
  type LessonPath,
  type ReusableAssetType,
} from "@/lib/content/types"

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
        <h1 className="section-title">The curriculum</h1>
        <p className="section-lede">
          {total} lessons in order, {totalHours} hours end to end. Prerequisites are
          advisory — nothing is locked, so start wherever you are honest about being.
        </p>
      </header>

      {paths.map((path) => (
        <section className="band" key={path.id} aria-labelledby={`band-${path.id}`}>
          <div className="band-head">
            <h2 className="band-title" id={`band-${path.id}`}>
              {path.label}
            </h2>
            <p className="band-blurb">{path.blurb}</p>
            <span className="band-meta">
              {path.lessons.length} lessons
              <span className="meta-dot" aria-hidden="true" />
              {path.hours}h
            </span>
          </div>

          <ol className="lesson-grid">
            {path.lessons.map((lesson, index) => (
              <li key={lesson.frontmatter.lesson_id}>
                <a className="lesson-card" href={lessonHref(lesson)}>
                  <span className="lesson-card-index" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3 className="lesson-card-title">{lesson.frontmatter.title}</h3>
                  <p className="lesson-card-summary">{lesson.frontmatter.summary}</p>
                  <span className="lesson-card-meta">
                    <span>{lesson.frontmatter.duration_minutes} min</span>
                    <span className="meta-dot" aria-hidden="true" />
                    <span>
                      {ASSET_LABELS[lesson.frontmatter.reusable_asset_type] ??
                        lesson.frontmatter.reusable_asset_type}
                    </span>
                    <ChevronRightIcon size={14} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  )
}
