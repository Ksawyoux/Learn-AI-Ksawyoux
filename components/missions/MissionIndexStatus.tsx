"use client"

import { getMission } from "@/lib/missions/catalog"
import { recordFor } from "@/lib/missions/store"
import { browserStatus, projectStatus } from "./MissionClient"
import { useMissionStore } from "./useMissionRecord"

export function MissionIndexStatus({ missionId }: { missionId: string }) {
  const store = useMissionStore()
  const mission = getMission(missionId)
  if (!mission || !store) return <p className="mission-row-status" aria-hidden="true">&nbsp;</p>
  const record = recordFor(store, mission)
  return (
    <p className="mission-row-status">
      Browser: {browserStatus(record, mission)} · Project: {projectStatus(record, mission)}
    </p>
  )
}
