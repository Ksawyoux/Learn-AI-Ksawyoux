import { AdventureMap, type AdventurePath } from "@/components/curriculum/AdventureMap"
import { REGIONS as PATH_COPY } from "@/lib/content/labels"
import Link from "next/link"
import { CurriculumPath } from "@/components/curriculum/CurriculumPath"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import {
  LESSON_PATHS,
  type LessonPath,
  type ReusableAssetType,
} from "@/lib/content/types"

export const metadata = {
  title: "Adventure Map — Learn It",
  description:
    "Explore four regions of practical agentic AI lessons, with a trail that stays in your browser.",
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
const PATH_COPY: Record<LessonPath, { label: string; worldName: string; blurb: string }> = {
  orientation: {
    label: "Orientation",
    worldName: "Basecamp",
    blurb:
      "Get an agent running against a real project and ship one change you actually reviewed.",
  },
  "ai-user": {
    label: "AI User",
    worldName: "Observatory",
    blurb:
      "Understand what the model is doing well enough to drive it deliberately instead of hopefully.",
  },
  "ai-operator": {
    label: "AI Operator",
    worldName: "Workshop",
    blurb:
      "Configure a workspace an agent can work inside repeatedly, and safely enough to leave running.",
  },
  "agentic-system-design": {
    label: "Agentic System Design",
    worldName: "Systems Citadel",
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
      ...PATH_COPY[id],
      lessons: lessons.map((lesson) => ({
        id: lesson.frontmatter.lesson_id,
        title: lesson.frontmatter.title,
        summary: lesson.frontmatter.summary,
        href: lessonHref(lesson),
        durationMinutes: lesson.frontmatter.duration_minutes,
        assetLabel: ASSET_LABELS[lesson.frontmatter.reusable_asset_type],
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
