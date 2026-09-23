import type { LessonPath } from "@/lib/content/types"
import { recommendLesson, type LearningProgress } from "@/lib/progress"
import {
  ABILITY_DEFINITIONS,
  REGION_LABELS,
  ROBOT_STAGES,
  ROBOT_UPGRADES,
  stageForPath,
  type AbilityDefinition,
  type RobotStageId,
} from "./catalog"
import type { RobotProfile } from "./profile"

/*
 * The public slice of the content registry the robot needs. It is built on
 * the server and serialized into the page, so client components never import
 * the filesystem-backed registry.
 */
export type RobotCourseLesson = {
  id: string
  title: string
  href: string
  capabilities: string[]
}

export type RobotCoursePath = {
  id: LessonPath
  label: string
  lessons: RobotCourseLesson[]
}

export type RobotCourse = { paths: RobotCoursePath[] }

export type PathRequirement = {
  id: LessonPath
  label: string
  lessonIds: string[]
}

export type PathMilestone = PathRequirement & {
  explored: number
  total: number
  complete: boolean
}

/** Bumped only when what a milestone demands changes, so old rewards stay attributable. */
export const MILESTONE_RULE_VERSION = 1

export function requirementsFromCourse(course: RobotCourse): PathRequirement[] {
  return course.paths.map((path) => ({
    id: path.id,
    label: path.label,
    lessonIds: path.lessons.map((lesson) => lesson.id),
  }))
}

export function evaluatePathMilestones(
  requirements: PathRequirement[],
  progress: LearningProgress,
): PathMilestone[] {
  return requirements.map((requirement) => {
    const explored = requirement.lessonIds.filter(
      (lessonId) => progress.lessons[lessonId]?.exploredAt,
    ).length
    return {
      ...requirement,
      explored,
      total: requirement.lessonIds.length,
      complete: requirement.lessonIds.length > 0 && explored === requirement.lessonIds.length,
    }
  })
}

/*
 * Rewards only ever accumulate. Undoing an explored mark or publishing a new
 * lesson changes what the milestone view reports, but never takes back a form
 * or part the learner already earned.
 */
export function applyMilestoneRewards(
  profile: RobotProfile,
  milestones: PathMilestone[],
  earnedAt = new Date().toISOString(),
): RobotProfile {
  const completed = milestones.filter((milestone) => milestone.complete)
  if (completed.length === 0) return profile

  const ownedStages = new Set(profile.ownedStages)
  const ownedUpgrades = new Set(profile.ownedUpgrades)
  const unlocks = { ...profile.unlocks }
  let changed = false

  for (const milestone of completed) {
    const stageId = stageForPath(milestone.id)
    const upgrades = ROBOT_UPGRADES.filter((entry) => entry.path === milestone.id)
    const rewardIds = [`stage:${stageId}`, ...upgrades.map((upgrade) => `upgrade:${upgrade.id}`)]

    if (!ownedStages.has(stageId)) {
      ownedStages.add(stageId)
      changed = true
    }
    for (const upgrade of upgrades) {
      if (!ownedUpgrades.has(upgrade.id)) {
        ownedUpgrades.add(upgrade.id)
        changed = true
      }
    }
    for (const rewardId of rewardIds) {
      if (!unlocks[rewardId]) {
        unlocks[rewardId] = { earnedAt, ruleVersion: MILESTONE_RULE_VERSION }
        changed = true
      }
    }
  }

  if (!changed) return profile
  return {
    ...profile,
    ownedStages: [...ownedStages],
    ownedUpgrades: [...ownedUpgrades],
    unlocks,
  }
}

export type RewardNotice = {
  id: string
  path: LessonPath
  stageId: RobotStageId
  stageLabel: string
  regionLabel: string
  earnedAt: string
}

/** Region rewards the learner has earned and not yet acknowledged, in path order. */
export function pendingRewards(profile: RobotProfile): RewardNotice[] {
  return ROBOT_STAGES.flatMap((stage) => {
    if (stage.path === null) return []
    const id = `stage:${stage.id}`
    const unlock = profile.unlocks[id]
    if (!unlock || profile.dismissedRewards.includes(id)) return []
    return [
      {
        id,
        path: stage.path,
        stageId: stage.id,
        stageLabel: stage.label,
        regionLabel: REGION_LABELS[stage.path],
        earnedAt: unlock.earnedAt,
      },
    ]
  })
}

/*
 * Discovered is the only evidence tier with a real source today. Practice and
 * demonstration need challenge and assessment results that do not exist yet,
 * so they report as unavailable rather than as not-yet-passed.
 */
export type AbilityEvidence = {
  ability: AbilityDefinition
  lesson: RobotCourseLesson | null
  path: LessonPath | null
  discovered: boolean
  discoveredAt?: string
  practiced: "unavailable"
  demonstrated: "unavailable"
}

export function abilityEvidence(
  course: RobotCourse,
  progress: LearningProgress,
): AbilityEvidence[] {
  return ABILITY_DEFINITIONS.map((ability) => {
    for (const path of course.paths) {
      const lesson = path.lessons.find((entry) =>
        entry.capabilities.includes(ability.capability),
      )
      if (lesson) {
        const exploredAt = progress.lessons[lesson.id]?.exploredAt
        return {
          ability,
          lesson,
          path: path.id,
          discovered: Boolean(exploredAt),
          ...(exploredAt ? { discoveredAt: exploredAt } : {}),
          practiced: "unavailable" as const,
          demonstrated: "unavailable" as const,
        }
      }
    }
    return {
      ability,
      lesson: null,
      path: null,
      discovered: false,
      practiced: "unavailable" as const,
      demonstrated: "unavailable" as const,
    }
  })
}

/** The lesson that moves a region's milestone forward, for "how do I earn this" links. */
export function nextLessonForPath(
  course: RobotCourse,
  path: LessonPath,
  progress: LearningProgress,
): RobotCourseLesson | undefined {
  const entry = course.paths.find((candidate) => candidate.id === path)
  if (!entry) return undefined
  const lessonIds = entry.lessons.map((lesson) => lesson.id)
  const unexplored = lessonIds.filter((id) => !progress.lessons[id]?.exploredAt)
  const target = recommendLesson(unexplored.length > 0 ? unexplored : lessonIds, progress)
  return entry.lessons.find((lesson) => lesson.id === target)
}
