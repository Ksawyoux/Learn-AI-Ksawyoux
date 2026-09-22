"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { pendingRewards, type PathRequirement } from "@/lib/robot/rules"
import { RobotAvatar } from "./RobotAvatar"
import { useRobot } from "./useRobot"

/*
 * Lives in the header on every page, which is also what lets rewards land the
 * moment a region's last lesson is marked explored rather than on the next
 * workshop visit.
 */
export function RobotHeaderLink({ requirements }: { requirements: PathRequirement[] }) {
  const { profile } = useRobot(requirements)
  const pathname = usePathname()

  if (!profile) {
    return <span className="robot-header-link" aria-hidden="true" />
  }

  const fresh = pendingRewards(profile).length
  const label = profile.created
    ? `Your robot, ${profile.name}${fresh > 0 ? `: ${fresh} new ${fresh === 1 ? "reward" : "rewards"}` : ""}`
    : "Create your robot"

  return (
    <Link
      href="/robot"
      className="robot-header-link"
      aria-label={label}
      title={label}
      aria-current={pathname === "/robot" ? "page" : undefined}
    >
      <RobotAvatar
        decorative
        size={26}
        name={profile.name}
        appearance={profile.appearance}
        stage={profile.equippedStage}
        upgrades={profile.equippedUpgrades}
      />
      {fresh > 0 ? <span className="robot-header-dot" aria-hidden="true" /> : null}
    </Link>
  )
}
