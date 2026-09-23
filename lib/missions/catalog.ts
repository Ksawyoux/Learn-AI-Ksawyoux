import { launchSequence } from "./content/launch-sequence"
import { restoreTheSignal } from "./content/restore-the-signal"
import { stabilizeTheCitadel } from "./content/stabilize-the-citadel"
import { workshopOnline } from "./content/workshop-online"
import type { Mission } from "./types"

/** In curriculum order: one chapter mission per path. */
export const MISSIONS: Mission[] = [launchSequence, restoreTheSignal, workshopOnline, stabilizeTheCitadel]

export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((mission) => mission.id === id)
}

export function missionForCapstone(lessonId: string): Mission | undefined {
  return MISSIONS.find((mission) => mission.capstoneLessonId === lessonId)
}

export function missionHref(mission: Pick<Mission, "id">): string {
  return `/missions/${mission.id}`
}
