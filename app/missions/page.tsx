import Link from "next/link"
import { MissionIndexStatus } from "@/components/missions/MissionIndexStatus"
import { ChevronRightIcon } from "@/components/ui/Icon"
import { MISSIONS, missionHref } from "@/lib/missions/catalog"

export const metadata = {
  title: "Chapter missions — Learn It",
  description:
    "One mission at the end of each path: a graded browser scenario and an optional brief to apply it to your own project.",
}

export default function MissionsPage() {
  return (
    <main className="curriculum missions-page">
      <header className="curriculum-head">
        <h1 className="curriculum-title">Chapter missions</h1>
        <p className="section-lede">
          Each path ends with a mission that combines its lessons in a fresh scenario. The browser mission is graded
          criterion by criterion; the project brief applies the same skills to work you own. Nothing is locked behind a
          mission, and you can attempt either format first.
        </p>
      </header>

      <ol className="mission-index">
        {MISSIONS.map((mission) => (
          <li key={mission.id} className="mission-row">
            <h2 className="mission-row-title">
              <Link href={missionHref(mission)}>
                {mission.title}
                <ChevronRightIcon size={16} />
              </Link>
            </h2>
            <p className="mission-row-summary">{mission.summary}</p>
            <p className="mission-row-meta">
              {mission.region} · Browser {mission.minutes[0]}–{mission.minutes[1]} min · Project {mission.project.minutes[0]}–
              {mission.project.minutes[1]} min · {mission.criteria.length} criteria
            </p>
            <MissionIndexStatus missionId={mission.id} />
          </li>
        ))}
      </ol>
    </main>
  )
}
