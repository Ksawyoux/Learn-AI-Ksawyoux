import type { ReactNode } from "react"
import type { LessonPath } from "@/lib/content/types"
import {
  ROBOT_ANTENNAS,
  ROBOT_CHASSIS,
  ROBOT_FACES,
  ROBOT_INK,
  ROBOT_PALETTES,
  ROBOT_SCREEN,
  ROBOT_STAGES,
  ROBOT_UPGRADES,
  type AntennaId,
  type ChassisId,
  type FaceId,
  type RobotAppearance,
  type RobotStageId,
  type RobotUpgradeId,
} from "@/lib/robot/catalog"

type Palette = (typeof ROBOT_PALETTES)[number]

export type RobotAvatarProps = {
  name: string
  appearance: RobotAppearance
  stage: RobotStageId
  upgrades: Partial<Record<LessonPath, RobotUpgradeId>>
  size?: number
  animate?: boolean
  /** Decorative uses (inside a labelled link) hide the image from assistive tech. */
  decorative?: boolean
}

function labelOf<T extends { id: string; label: string }>(catalog: readonly T[], id: string) {
  return catalog.find((entry) => entry.id === id)?.label ?? id
}

export function describeRobot({
  name,
  appearance,
  stage,
  upgrades,
}: Pick<RobotAvatarProps, "name" | "appearance" | "stage" | "upgrades">): string {
  const parts = Object.values(upgrades)
    .filter((id): id is RobotUpgradeId => Boolean(id))
    .map((id) => labelOf(ROBOT_UPGRADES, id).toLowerCase())
  const palette = labelOf(ROBOT_PALETTES, appearance.palette).toLowerCase()
  const base =
    `${name}: ${/^[aeiou]/.test(palette) ? "an" : "a"} ${palette} ` +
    `${labelOf(ROBOT_CHASSIS, appearance.chassis).toLowerCase()} robot in ` +
    `${labelOf(ROBOT_STAGES, stage)} form, with a ` +
    `${labelOf(ROBOT_FACES, appearance.face).toLowerCase()} face and a ` +
    `${labelOf(ROBOT_ANTENNAS, appearance.antenna).toLowerCase()} antenna`
  return parts.length > 0 ? `${base}, wearing a ${parts.join(", ")}.` : `${base}.`
}

const stroke = { stroke: ROBOT_INK, strokeWidth: 2, strokeLinejoin: "round" as const }

function Antenna({ id, p }: { id: AntennaId; p: Palette }) {
  if (id === "fork") {
    return (
      <g>
        <path d="M60 30V21M60 21L52 13M60 21L68 13" fill="none" {...stroke} strokeLinecap="round" />
        <circle cx="52" cy="12" r="3" fill={p.signal} {...stroke} />
        <circle cx="68" cy="12" r="3" fill={p.signal} {...stroke} />
      </g>
    )
  }
  if (id === "loop") {
    return (
      <g>
        <path d="M60 30V20" fill="none" {...stroke} strokeLinecap="round" />
        <circle cx="60" cy="13" r="6.5" fill="none" stroke={ROBOT_INK} strokeWidth="5" />
        <circle cx="60" cy="13" r="6.5" fill="none" stroke={p.signal} strokeWidth="2" />
      </g>
    )
  }
  return (
    <g>
      <path d="M60 30V17" fill="none" {...stroke} strokeLinecap="round" />
      <circle cx="60" cy="13" r="4.5" fill={p.signal} {...stroke} />
    </g>
  )
}

function Head({ id, p }: { id: ChassisId; p: Palette }) {
  if (id === "vector") {
    return <path d="M36 28H84L92 40L88 64H32L28 40Z" fill={p.body} {...stroke} />
  }
  if (id === "stack") {
    return (
      <g>
        <rect x="46" y="23.5" width="28" height="6" rx="2" fill={p.shade} {...stroke} />
        <rect x="30" y="28" width="60" height="36" rx="5" fill={p.body} {...stroke} />
      </g>
    )
  }
  return <rect x="30" y="28" width="60" height="36" rx="16" fill={p.body} {...stroke} />
}

function Body({ id, p }: { id: ChassisId; p: Palette }) {
  if (id === "vector") {
    return <path d="M40 68H80L88 84L80 102H40L32 84Z" fill={p.body} {...stroke} />
  }
  if (id === "stack") {
    return (
      <g>
        <rect x="32" y="86" width="56" height="16" rx="4" fill={p.shade} {...stroke} />
        <rect x="36" y="68" width="48" height="18" rx="4" fill={p.body} {...stroke} />
      </g>
    )
  }
  return <rect x="34" y="68" width="52" height="34" rx="17" fill={p.body} {...stroke} />
}

function Face({ id, p, animate }: { id: FaceId; p: Palette; animate: boolean }) {
  const blink = animate ? "robot-blink" : undefined
  if (id === "focus") {
    return <rect className={blink} x="44" y="43" width="32" height="5" rx="2.5" fill={p.signal} />
  }
  if (id === "signal") {
    return (
      <path
        className={animate ? "robot-pulse" : undefined}
        d="M42 46H48L51 40L55 52L59 42L63 50L66 46H78"
        fill="none"
        stroke={p.signal}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )
  }
  if (id === "terminal") {
    return (
      <g>
        <path d="M46 41L52 46L46 51" fill="none" stroke={p.signal} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect className={animate ? "robot-cursor" : undefined} x="56" y="49" width="12" height="2.5" rx="1" fill={p.signal} />
      </g>
    )
  }
  return (
    <g>
      <g className={blink}>
        <circle cx="50" cy="45" r="3.5" fill={p.signal} />
        <circle cx="70" cy="45" r="3.5" fill={p.signal} />
      </g>
      <path d="M54 50.5Q60 54.5 66 50.5" fill="none" stroke={p.signal} strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

/* Form details are drawn in places no upgrade slot uses. */
function StageBehind({ stage, p }: { stage: RobotStageId; p: Palette }) {
  if (stage !== "architect") return null
  return <ellipse cx="60" cy="46" rx="42" ry="9" fill="none" stroke={p.signal} strokeWidth="2.5" opacity="0.75" />
}

function StageFront({ stage, p }: { stage: RobotStageId; p: Palette }) {
  if (stage === "scout") {
    return (
      <g>
        <rect x="43" y="103" width="8" height="2" rx="1" fill={p.signal} />
        <rect x="69" y="103" width="8" height="2" rx="1" fill={p.signal} />
      </g>
    )
  }
  if (stage === "navigator") {
    return (
      <g>
        <circle cx="28" cy="50" r="3.5" fill={p.shade} {...stroke} />
        <circle cx="92" cy="50" r="3.5" fill={p.shade} {...stroke} />
      </g>
    )
  }
  if (stage === "operator") {
    return (
      <g>
        <rect x="21" y="69" width="13" height="6" rx="3" fill={p.shade} {...stroke} />
        <rect x="86" y="69" width="13" height="6" rx="3" fill={p.shade} {...stroke} />
      </g>
    )
  }
  return null
}

const UPGRADE_ART: Record<RobotUpgradeId, (p: Palette) => ReactNode> = {
  /* chest slot — Orientation */
  "terminal-badge": (p) => (
    <g>
      <rect x="49" y="78" width="22" height="14" rx="3" fill={ROBOT_SCREEN} {...stroke} />
      <path d="M53 82L56 85L53 88" fill="none" stroke={p.signal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="58" y="87" width="8" height="1.8" rx="0.9" fill={p.signal} />
    </g>
  ),
  "core-ring": (p) => (
    <circle cx="60" cy="85" r="9.5" fill="none" stroke={p.signal} strokeWidth="2.5" />
  ),
  "tool-capsule": (p) => (
    <g>
      <rect x="42" y="93" width="36" height="6" rx="3" fill={p.shade} {...stroke} strokeWidth="1.5" />
      <circle cx="50" cy="96" r="1.2" fill={ROBOT_INK} />
      <circle cx="60" cy="96" r="1.2" fill={ROBOT_INK} />
      <circle cx="70" cy="96" r="1.2" fill={ROBOT_INK} />
    </g>
  ),
  /* head slot — AI User */
  "sensor-visor": (p) => (
    <rect x="34" y="39.5" width="52" height="11" rx="5.5" fill={p.signal} fillOpacity="0.3" {...stroke} strokeWidth="1.5" />
  ),
  "signal-fins": (p) => (
    <g>
      <path d="M31 33L21 27L23 42L30 41Z" fill={p.shade} {...stroke} />
      <path d="M89 33L99 27L97 42L90 41Z" fill={p.shade} {...stroke} />
    </g>
  ),
  "context-display": (p) => (
    <g>
      <rect x="44" y="29.5" width="32" height="4.5" rx="2" fill={ROBOT_SCREEN} />
      <rect x="46" y="30.8" width="6" height="2" rx="1" fill={p.signal} />
      <rect x="54" y="30.8" width="6" height="2" rx="1" fill={p.signal} />
      <rect x="62" y="30.8" width="6" height="2" rx="1" fill={p.signal} opacity="0.45" />
    </g>
  ),
  /* side slot — AI Operator */
  "memory-pack": (p) => (
    <g>
      <rect x="11" y="74" width="12" height="24" rx="3" fill={p.shade} {...stroke} />
      <rect x="14" y="79" width="6" height="2" rx="1" fill={p.signal} />
      <rect x="14" y="85" width="6" height="2" rx="1" fill={p.signal} />
      <rect x="14" y="91" width="6" height="2" rx="1" fill={p.signal} />
    </g>
  ),
  "tool-arm": (p) => (
    <g>
      <path d="M92 82L104 74" fill="none" stroke={ROBOT_INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M92 82L104 74" fill="none" stroke={p.shade} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M102 70L108 70L110 76M104 78L110 78" fill="none" {...stroke} strokeLinecap="round" />
      <circle cx="104" cy="74" r="2.5" fill={p.signal} {...stroke} strokeWidth="1.5" />
    </g>
  ),
  "permission-shell": (p) => (
    <g>
      <path d="M18 72L28 75V85C28 91 23 95 18 97C13 95 8 91 8 85V75Z" fill={p.shade} {...stroke} />
      <path d="M14 84L17 87L22 81" fill="none" stroke={ROBOT_INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  /* shoulder slot — Agentic System Design */
  "planning-projector": (p) => (
    <g>
      <path d="M97 58L111 36L118 46Z" fill={p.signal} opacity="0.35" />
      <rect x="90" y="57" width="13" height="9" rx="2" fill={p.shade} {...stroke} />
      <circle cx="98" cy="61.5" r="2" fill={p.signal} />
    </g>
  ),
  "routing-array": (p) => (
    <g>
      <path d="M105 52L114 43M105 52L115 60" fill="none" {...stroke} strokeWidth="1.5" />
      <circle cx="105" cy="52" r="3.5" fill={p.signal} {...stroke} strokeWidth="1.5" />
      <circle cx="114" cy="43" r="3" fill={p.shade} {...stroke} strokeWidth="1.5" />
      <circle cx="115" cy="60" r="3" fill={p.shade} {...stroke} strokeWidth="1.5" />
    </g>
  ),
  "evaluation-lens": (p) => (
    <g>
      <path d="M100 58L94 66" fill="none" {...stroke} strokeLinecap="round" />
      <circle cx="105" cy="51" r="7.5" fill={p.signal} fillOpacity="0.3" {...stroke} />
      <path d="M102 49L105 52L109 47" fill="none" stroke={ROBOT_INK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
}

export function RobotAvatar({
  name,
  appearance,
  stage,
  upgrades,
  size = 120,
  animate = false,
  decorative = false,
}: RobotAvatarProps) {
  const p =
    ROBOT_PALETTES.find((entry) => entry.id === appearance.palette) ?? ROBOT_PALETTES[0]
  const equipped = Object.values(upgrades).filter((id): id is RobotUpgradeId => Boolean(id))
  const a11y = decorative
    ? { "aria-hidden": true as const }
    : { role: "img" as const, "aria-label": describeRobot({ name, appearance, stage, upgrades }) }

  return (
    <svg
      className="robot-avatar"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      focusable="false"
      data-stage={stage}
      {...a11y}
    >
      <ellipse cx="60" cy="110" rx="32" ry="4" fill={ROBOT_INK} opacity="0.12" />
      <StageBehind stage={stage} p={p} />
      <Antenna id={appearance.antenna} p={p} />
      <rect x="24" y="74" width="8" height="20" rx="4" fill={p.shade} {...stroke} />
      <rect x="88" y="74" width="8" height="20" rx="4" fill={p.shade} {...stroke} />
      <rect x="54" y="62" width="12" height="8" rx="2" fill={p.shade} {...stroke} />
      <rect x="40" y="99" width="14" height="8" rx="3" fill={p.shade} {...stroke} />
      <rect x="66" y="99" width="14" height="8" rx="3" fill={p.shade} {...stroke} />
      <Body id={appearance.chassis} p={p} />
      <circle cx="60" cy="85" r="5" fill={p.signal} {...stroke} strokeWidth="1.5" />
      <Head id={appearance.chassis} p={p} />
      <rect x="38" y="35" width="44" height="22" rx="7" fill={ROBOT_SCREEN} />
      <Face id={appearance.face} p={p} animate={animate} />
      <StageFront stage={stage} p={p} />
      {equipped.map((id) => (
        <g key={id} data-upgrade={id}>
          {UPGRADE_ART[id](p)}
        </g>
      ))}
    </svg>
  )
}
