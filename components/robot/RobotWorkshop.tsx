"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { ChevronRightIcon } from "@/components/ui/Icon"
import type { LessonPath } from "@/lib/content/types"
import type { LearningProgress } from "@/lib/progress"
import { recommendLesson } from "@/lib/progress"
import {
  REGION_LABELS,
  REGION_SLOTS,
  ROBOT_ANTENNAS,
  ROBOT_CHASSIS,
  ROBOT_FACES,
  ROBOT_PALETTES,
  ROBOT_STAGES,
  ROBOT_UPGRADES,
  type RobotAppearance,
  type RobotStageId,
  type RobotUpgradeId,
} from "@/lib/robot/catalog"
import {
  applyLook,
  dismissRewards,
  lookOf,
  resetAppearance,
  setAnimate,
  type RobotLook,
  type RobotProfile,
} from "@/lib/robot/profile"
import {
  abilityEvidence,
  nextLessonForPath,
  pendingRewards,
  requirementsFromCourse,
  type PathMilestone,
  type RobotCourse,
} from "@/lib/robot/rules"
import { RobotAvatar } from "./RobotAvatar"
import { RobotNameField, RobotOptionGroup, nameError } from "./RobotOptions"
import { RobotSetup, appearanceOptions } from "./RobotSetup"
import { useRobot } from "./useRobot"

const TABS = [
  { id: "appearance", label: "Appearance" },
  { id: "upgrades", label: "Upgrades" },
  { id: "abilities", label: "Abilities" },
] as const
type TabId = (typeof TABS)[number]["id"]

type Preview = { path: LessonPath; upgradeId: RobotUpgradeId } | null

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })

function formatDate(value: string) {
  return dateFormat.format(new Date(value))
}

function sameLook(a: RobotLook, b: RobotLook) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function RobotWorkshop({ course }: { course: RobotCourse }) {
  const requirements = useMemo(() => requirementsFromCourse(course), [course])
  const { profile, progress, milestones, update, remove, canPersist } = useRobot(requirements)

  if (!profile || !progress) {
    return <div className="robot-loading" aria-busy="true" aria-label="Loading your robot" />
  }

  const storageNotice = canPersist ? null : (
    <p className="robot-storage-notice" role="status">
      This browser is not saving site data, so your robot lasts for this visit only.
    </p>
  )

  if (!profile.created) {
    return (
      <>
        {storageNotice}
        <RobotSetup
          initial={lookOf(profile)}
          animate={profile.preferences.animate}
          onSave={(look) => update((current) => applyLook(current, look))}
        />
      </>
    )
  }

  return (
    <Workshop
      course={course}
      profile={profile}
      progress={progress}
      milestones={milestones}
      update={update}
      remove={remove}
      storageNotice={storageNotice}
    />
  )
}

function Workshop({
  course,
  profile,
  progress,
  milestones,
  update,
  remove,
  storageNotice,
}: {
  course: RobotCourse
  profile: RobotProfile
  progress: LearningProgress
  milestones: PathMilestone[]
  update: (change: (current: RobotProfile) => RobotProfile) => void
  remove: () => void
  storageNotice: React.ReactNode
}) {
  const saved = lookOf(profile)
  const [draft, setDraft] = useState<RobotLook>(saved)
  const [tab, setTab] = useState<TabId>("appearance")
  const [preview, setPreview] = useState<Preview>(null)
  const [focusRegion, setFocusRegion] = useState<LessonPath | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [announcement, setAnnouncement] = useState("")
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    appearance: null,
    upgrades: null,
    abilities: null,
  })

  const dirty = !sameLook(draft, saved)
  const invalid = nameError(draft.name) !== null

  /* Another tab, or a newly earned reward, changed the saved robot: follow it unless mid-edit. */
  const savedKey = JSON.stringify(saved)
  const lastSavedKey = useRef(savedKey)
  useEffect(() => {
    if (lastSavedKey.current === savedKey) return
    lastSavedKey.current = savedKey
    if (!dirty) setDraft(JSON.parse(savedKey) as RobotLook)
  }, [savedKey, dirty])

  useEffect(() => {
    if (!focusRegion || tab !== "upgrades") return
    const heading = document.getElementById(`robot-region-${focusRegion}`)
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView?.({ block: "start" })
    setFocusRegion(null)
  }, [focusRegion, tab])

  const shown: RobotLook = preview
    ? { ...draft, equippedUpgrades: { ...draft.equippedUpgrades, [preview.path]: preview.upgradeId } }
    : draft
  const rewards = pendingRewards(profile)
  const evidence = abilityEvidence(course, progress)
  const ownedStage = (id: RobotStageId) => profile.ownedStages.includes(id)
  const milestoneFor = (path: LessonPath) => milestones.find((entry) => entry.id === path)

  const setAppearance = (patch: Partial<RobotAppearance>) =>
    setDraft((current) => ({ ...current, appearance: { ...current.appearance, ...patch } }))

  const apply = () => {
    if (invalid) return
    update((current) => applyLook(current, draft))
    setPreview(null)
    setAnnouncement(`Saved ${draft.name.trim()}.`)
  }

  const cancel = () => {
    setDraft(saved)
    setPreview(null)
    setAnnouncement("Changes discarded.")
  }

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.findIndex((entry) => entry.id === tab)
    const target =
      event.key === "ArrowRight"
        ? TABS[(index + 1) % TABS.length]
        : event.key === "ArrowLeft"
          ? TABS[(index - 1 + TABS.length) % TABS.length]
          : event.key === "Home"
            ? TABS[0]
            : event.key === "End"
              ? TABS[TABS.length - 1]
              : null
    if (!target) return
    event.preventDefault()
    setTab(target.id)
    tabRefs.current[target.id]?.focus()
  }

  const recommended = recommendLesson(
    course.paths.flatMap((path) => path.lessons.map((lesson) => lesson.id)),
    progress,
  )
  const recommendedLesson = course.paths
    .flatMap((path) => path.lessons)
    .find((lesson) => lesson.id === recommended)

  return (
    <div className="robot-workshop">
      <aside className="robot-stage" aria-label="Preview">
        <div className="robot-portrait">
          <RobotAvatar
            size={220}
            animate={profile.preferences.animate}
            name={shown.name.trim() || saved.name}
            appearance={shown.appearance}
            stage={shown.equippedStage}
            upgrades={shown.equippedUpgrades}
          />
        </div>
        <div className="robot-stage-meta">
          <p className="robot-stage-eyebrow">Live preview</p>
          <p className="robot-stage-name">{shown.name.trim() || saved.name}</p>
          <p className="robot-stage-form">
            {ROBOT_STAGES.find((stage) => stage.id === shown.equippedStage)?.label} form
          </p>
          {preview ? (
            <p className="robot-preview-note">
              Previewing {ROBOT_UPGRADES.find((entry) => entry.id === preview.upgradeId)?.label}.
              Not earned yet, so it cannot be saved.
            </p>
          ) : null}
          {dirty ? <p className="robot-dirty">Unsaved changes</p> : null}
        </div>
        <div className="robot-stage-actions">
          <button type="button" className="button button-primary" onClick={apply} disabled={!dirty || invalid}>
            Apply
          </button>
          <button type="button" className="button button-quiet" onClick={cancel} disabled={!dirty && !preview}>
            Cancel
          </button>
        </div>
        {recommendedLesson ? (
          <Link href={recommendedLesson.href} className="robot-next-lesson">
            <span>
              <span className="robot-next-label">Continue learning</span>
              {recommendedLesson.title}
            </span>
            <ChevronRightIcon size={16} />
          </Link>
        ) : null}
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </aside>

      <div className="robot-panel">
        {storageNotice}

        {rewards.length > 0 ? (
          <section className="robot-rewards" aria-labelledby="robot-rewards-title">
            <h2 id="robot-rewards-title" className="robot-section-title">
              New for {saved.name}
            </h2>
            <ul className="robot-reward-list">
              {rewards.map((reward) => (
                <li key={reward.id} className="robot-reward">
                  <div>
                    <p className="robot-reward-title">{reward.stageLabel} form and three upgrades earned</p>
                    <p className="robot-reward-copy">
                      You explored every {reward.regionLabel} lesson.
                    </p>
                  </div>
                  <div className="robot-reward-actions">
                    <button
                      type="button"
                      className="button button-primary robot-button-small"
                      onClick={() => {
                        update((current) => dismissRewards(current, [reward.id]))
                        setTab("upgrades")
                        setFocusRegion(reward.path)
                      }}
                    >
                      Choose an upgrade
                    </button>
                    <button
                      type="button"
                      className="button button-quiet robot-button-small"
                      onClick={() => update((current) => dismissRewards(current, [reward.id]))}
                    >
                      Later
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="robot-tabs" role="tablist" aria-label="Workshop">
          {TABS.map((entry) => (
            <button
              key={entry.id}
              ref={(node) => {
                tabRefs.current[entry.id] = node
              }}
              type="button"
              role="tab"
              id={`robot-tab-${entry.id}`}
              aria-controls={`robot-tabpanel-${entry.id}`}
              aria-selected={tab === entry.id}
              tabIndex={tab === entry.id ? 0 : -1}
              className="robot-tab"
              onClick={() => setTab(entry.id)}
              onKeyDown={onTabKey}
            >
              {entry.label}
            </button>
          ))}
        </div>

        {tab === "appearance" ? (
          <div
            className="robot-tabpanel"
            role="tabpanel"
            id="robot-tabpanel-appearance"
            aria-labelledby="robot-tab-appearance"
          >
            <RobotNameField value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
            <RobotOptionGroup
              legend="Form"
              name="form"
              columns="wide"
              value={draft.equippedStage}
              onChange={(id) => setDraft({ ...draft, equippedStage: id as RobotStageId })}
              options={ROBOT_STAGES.map((stage) => {
                const owned = ownedStage(stage.id)
                const milestone = stage.path ? milestoneFor(stage.path) : undefined
                return {
                  id: stage.id,
                  label: stage.label,
                  disabled: !owned,
                  note: owned
                    ? stage.description
                    : `Explore every ${stage.path ? REGION_LABELS[stage.path] : ""} lesson` +
                      (milestone ? ` (${milestone.explored} of ${milestone.total} so far).` : "."),
                  preview: (
                    <RobotAvatar
                      decorative
                      size={56}
                      name={draft.name}
                      appearance={draft.appearance}
                      stage={stage.id}
                      upgrades={{}}
                    />
                  ),
                }
              })}
            />
            <RobotOptionGroup
              legend="Chassis"
              name="chassis"
              options={appearanceOptions("chassis", ROBOT_CHASSIS, draft)}
              value={draft.appearance.chassis}
              onChange={(id) => setAppearance({ chassis: id as RobotAppearance["chassis"] })}
            />
            <RobotOptionGroup
              legend="Face"
              name="face"
              options={appearanceOptions("face", ROBOT_FACES, draft)}
              value={draft.appearance.face}
              onChange={(id) => setAppearance({ face: id as RobotAppearance["face"] })}
            />
            <RobotOptionGroup
              legend="Antenna"
              name="antenna"
              options={appearanceOptions("antenna", ROBOT_ANTENNAS, draft)}
              value={draft.appearance.antenna}
              onChange={(id) => setAppearance({ antenna: id as RobotAppearance["antenna"] })}
            />
            <RobotOptionGroup
              legend="Palette"
              name="palette"
              options={appearanceOptions("palette", ROBOT_PALETTES, draft)}
              value={draft.appearance.palette}
              onChange={(id) => setAppearance({ palette: id as RobotAppearance["palette"] })}
            />
          </div>
        ) : null}

        {tab === "upgrades" ? (
          <div
            className="robot-tabpanel"
            role="tabpanel"
            id="robot-tabpanel-upgrades"
            aria-labelledby="robot-tab-upgrades"
          >
            <p className="robot-panel-copy">
              Each region you finish adds three parts for one slot on your robot. Equip one per slot,
              swap whenever you like, or leave the slot empty.
            </p>
            {course.paths.map((path) => {
              const milestone = milestoneFor(path.id)
              const upgrades = ROBOT_UPGRADES.filter((entry) => entry.path === path.id)
              const stage = ROBOT_STAGES.find((entry) => entry.path === path.id)
              const unlock = stage ? profile.unlocks[`stage:${stage.id}`] : undefined
              const next = nextLessonForPath(course, path.id, progress)
              const earnedAny = upgrades.some((entry) => profile.ownedUpgrades.includes(entry.id))
              const equipped = draft.equippedUpgrades[path.id]
              return (
                <section key={path.id} className="robot-region" aria-labelledby={`robot-region-${path.id}`}>
                  <div className="robot-region-head">
                    <h3 id={`robot-region-${path.id}`} className="robot-region-title" tabIndex={-1}>
                      {path.label}
                      <span className="robot-region-slot">{REGION_SLOTS[path.id].label} slot</span>
                    </h3>
                    <p className="robot-region-status">
                      {unlock
                        ? `Earned ${formatDate(unlock.earnedAt)}`
                        : `${milestone?.explored ?? 0} of ${milestone?.total ?? path.lessons.length} lessons explored`}
                    </p>
                  </div>
                  {milestone && unlock && !milestone.complete ? (
                    <p className="robot-region-note">
                      Your parts stay yours. {milestone.explored} of {milestone.total} lessons are
                      marked explored right now.
                    </p>
                  ) : null}
                  {earnedAny ? (
                    <RobotOptionGroup
                      legend={`${path.label} upgrade`}
                      hideLegend
                      name={`upgrade-${path.id}`}
                      value={equipped ?? "none"}
                      onChange={(id) => {
                        const nextUpgrades = { ...draft.equippedUpgrades }
                        if (id === "none") delete nextUpgrades[path.id]
                        else nextUpgrades[path.id] = id as RobotUpgradeId
                        setDraft({ ...draft, equippedUpgrades: nextUpgrades })
                        setPreview(null)
                      }}
                      options={[
                        { id: "none", label: "Empty slot", description: "Nothing equipped here." },
                        ...upgrades.map((upgrade) => ({
                          id: upgrade.id,
                          label: upgrade.label,
                          description: upgrade.description,
                          preview: (
                            <RobotAvatar
                              decorative
                              size={56}
                              name={draft.name}
                              appearance={draft.appearance}
                              stage={draft.equippedStage}
                              upgrades={{ ...draft.equippedUpgrades, [path.id]: upgrade.id }}
                            />
                          ),
                        })),
                      ]}
                    />
                  ) : (
                    <ul className="robot-earnable-list">
                      {upgrades.map((upgrade) => {
                        const previewing = preview?.upgradeId === upgrade.id
                        return (
                          <li key={upgrade.id} className="robot-earnable">
                            <RobotAvatar
                              decorative
                              size={56}
                              name={draft.name}
                              appearance={draft.appearance}
                              stage={draft.equippedStage}
                              upgrades={{ ...draft.equippedUpgrades, [path.id]: upgrade.id }}
                            />
                            <div className="robot-earnable-text">
                              <p className="robot-option-label">{upgrade.label}</p>
                              <p className="robot-option-note">
                                Earnable: explore every {path.label} lesson.
                              </p>
                            </div>
                            <button
                              type="button"
                              className="button button-quiet robot-button-small"
                              aria-pressed={previewing}
                              onClick={() =>
                                setPreview(previewing ? null : { path: path.id, upgradeId: upgrade.id })
                              }
                            >
                              {previewing ? "Stop preview" : "Preview"}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  {!milestone?.complete && next ? (
                    <Link href={next.href} className="robot-region-link">
                      Next lesson: {next.title}
                      <ChevronRightIcon size={14} />
                    </Link>
                  ) : null}
                </section>
              )
            })}
          </div>
        ) : null}

        {tab === "abilities" ? (
          <div
            className="robot-tabpanel"
            role="tabpanel"
            id="robot-tabpanel-abilities"
            aria-labelledby="robot-tab-abilities"
          >
            <p className="robot-panel-copy">
              Abilities record what you have studied. They are not features of the robot: it does
              not run tasks, read your files, or remember anything outside this browser.
            </p>
            <ul className="robot-ability-list">
              {evidence.map((entry) => (
                <li key={entry.ability.capability} className="robot-ability">
                  <h3 className="robot-ability-title">{entry.ability.label}</h3>
                  <p className="robot-ability-copy">{entry.ability.description}</p>
                  <dl className="robot-evidence">
                    <div>
                      <dt>Discovered</dt>
                      <dd>
                        {entry.discovered && entry.discoveredAt
                          ? `Yes, lesson explored ${formatDate(entry.discoveredAt)}`
                          : "Not yet"}
                      </dd>
                    </div>
                    <div>
                      <dt>Practiced</dt>
                      <dd>No exercise available yet</dd>
                    </div>
                    <div>
                      <dt>Demonstrated</dt>
                      <dd>No assessment available yet</dd>
                    </div>
                  </dl>
                  {entry.lesson ? (
                    <Link href={entry.lesson.href} className="robot-region-link">
                      {entry.discovered ? "Revisit" : "Open"} {entry.lesson.title}
                      <ChevronRightIcon size={14} />
                    </Link>
                  ) : (
                    <p className="robot-option-note">The lesson for this ability is not published.</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <section className="robot-settings" aria-labelledby="robot-settings-title">
          <h2 id="robot-settings-title" className="robot-section-title">
            Settings
          </h2>
          <label className="robot-toggle">
            <input
              type="checkbox"
              checked={profile.preferences.animate}
              onChange={(event) => update((current) => setAnimate(current, event.target.checked))}
            />
            Animate {saved.name}&apos;s face
          </label>
          <p className="robot-option-note">
            Saved in this browser only. Clearing site data removes your robot, not your lesson progress.
          </p>
          <div className="robot-settings-actions">
            <button
              type="button"
              className="button button-quiet robot-button-small"
              onClick={() => {
                update(resetAppearance)
                setDraft(lookOf(resetAppearance(profile)))
                setPreview(null)
                setAnnouncement("Appearance reset to the starter look.")
              }}
            >
              Reset appearance
            </button>
            {confirmDelete ? (
              <div className="robot-confirm" role="group" aria-label="Confirm delete">
                <p className="robot-option-note">
                  This deletes {saved.name}&apos;s name, look, and reward history from this browser.
                  Lesson progress is kept, and parts you have earned return from it.
                </p>
                <button
                  type="button"
                  className="button button-primary robot-button-small"
                  onClick={() => {
                    remove()
                    setConfirmDelete(false)
                  }}
                >
                  Delete robot
                </button>
                <button
                  type="button"
                  className="button button-quiet robot-button-small"
                  onClick={() => setConfirmDelete(false)}
                >
                  Keep {saved.name}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="button button-quiet robot-button-small"
                onClick={() => setConfirmDelete(true)}
              >
                Delete robot…
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
