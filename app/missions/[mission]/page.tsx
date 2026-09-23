import Link from "next/link"
import dynamic from "next/dynamic"
import { notFound } from "next/navigation"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { MISSIONS, getMission } from "@/lib/missions/catalog"

/*
 * The runner holds all interactive state and the scenario content, so it is
 * split into its own chunk; the briefing above it renders without it.
 */
const MissionClient = dynamic(() =>
  import("@/components/missions/MissionClient").then((module) => module.MissionClient),
)

export function generateStaticParams() {
  return MISSIONS.map((mission) => ({ mission: mission.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ mission: string }> }) {
  const mission = getMission((await params).mission)
  if (!mission) return {}
  return { title: `${mission.title} — Learn It`, description: mission.summary }
}

export default async function MissionPage({ params }: { params: Promise<{ mission: string }> }) {
  const mission = getMission((await params).mission)
  if (!mission) notFound()

  const registry = getRegistry()
  const referenced = new Set([
    mission.capstoneLessonId,
    ...mission.preparation,
    ...mission.criteria.map((criterion) => criterion.lessonId),
  ])
  const lessons = Object.fromEntries(
    [...referenced]
      .filter((id) => registry.lessons[id])
      .map((id) => [id, { title: registry.lessons[id].frontmatter.title, href: lessonHref(registry.lessons[id]) }]),
  )

  return (
    <main className="curriculum mission-page">
      <header className="curriculum-head">
        <p className="crumbs">
          <Link href="/missions">Chapter missions</Link>
          <span aria-hidden="true"> / </span>
          {mission.region}
        </p>
        <h1 className="curriculum-title">{mission.title}</h1>
        <p className="section-lede">{mission.summary}</p>
      </header>

      <div className="mission-briefing">
        <section aria-labelledby="mission-criteria-title">
          <h2 id="mission-criteria-title" className="mission-section-title">
            What the browser mission assesses
          </h2>
          <p className="mission-muted">Every criterion must pass. Hints and worked solutions are there if you want them.</p>
          <ul className="mission-criteria-list">
            {mission.criteria.map((criterion) => (
              <li key={criterion.id}>{criterion.label}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="mission-prep-title">
          <h2 id="mission-prep-title" className="mission-section-title">
            Recommended preparation
          </h2>
          <p className="mission-muted">Advisory only. You can start now.</p>
          <ul className="mission-prep">
            {mission.preparation.map((id) =>
              lessons[id] ? (
                <li key={id}>
                  <Link href={lessons[id].href}>{lessons[id].title}</Link>
                </li>
              ) : null,
            )}
          </ul>
        </section>
      </div>

      <MissionClient missionId={mission.id} lessons={lessons} />
    </main>
  )
}
