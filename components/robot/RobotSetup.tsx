"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import {
  ROBOT_ANTENNAS,
  ROBOT_CHASSIS,
  ROBOT_FACES,
  ROBOT_PALETTES,
  type RobotAppearance,
} from "@/lib/robot/catalog"
import type { RobotLook } from "@/lib/robot/profile"
import { RobotAvatar } from "./RobotAvatar"
import { RobotNameField, RobotOptionGroup, nameError } from "./RobotOptions"

const STEPS = ["Name", "Shape", "Color", "Meet"] as const

export function appearanceOptions<K extends keyof RobotAppearance>(
  key: K,
  catalog: readonly { id: string; label: string; description: string }[],
  look: RobotLook,
) {
  return catalog.map((entry) => ({
    id: entry.id,
    label: entry.label,
    description: entry.description,
    preview: (
      <RobotAvatar
        decorative
        size={56}
        name={look.name}
        appearance={{ ...look.appearance, [key]: entry.id }}
        stage={look.equippedStage}
        upgrades={look.equippedUpgrades}
      />
    ),
  }))
}

export function RobotSetup({
  initial,
  animate,
  onSave,
}: {
  initial: RobotLook
  animate: boolean
  onSave: (look: RobotLook) => void
}) {
  const [step, setStep] = useState(0)
  const [look, setLook] = useState<RobotLook>(initial)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const invalid = step === 0 && nameError(look.name) !== null

  const setAppearance = (patch: Partial<RobotAppearance>) =>
    setLook((current) => ({ ...current, appearance: { ...current.appearance, ...patch } }))

  const go = (next: number) => {
    setStep(next)
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  return (
    <section className="robot-setup" aria-labelledby="robot-setup-title">
      <div className="robot-setup-stage">
        <div className="robot-setup-stage-art">
          <RobotAvatar
            size={200}
            animate={animate}
            name={look.name.trim() || initial.name}
            appearance={look.appearance}
            stage={look.equippedStage}
            upgrades={look.equippedUpgrades}
          />
        </div>
        <div className="robot-setup-stage-caption">
          <span className="robot-stage-eyebrow">Live preview</span>
          <strong>{look.name.trim() || initial.name}</strong>
          <span>Prototype form</span>
        </div>
      </div>

      <form
        className="robot-setup-panel"
        onSubmit={(event) => {
          event.preventDefault()
          if (step < STEPS.length - 1) {
            if (!invalid) go(step + 1)
            return
          }
          onSave(look)
        }}
      >
        <ol className="robot-setup-progress" aria-label="Setup progress">
          {STEPS.map((label, index) => (
            <li key={label} data-complete={index < step || undefined} aria-current={index === step ? "step" : undefined}>
              {label}
            </li>
          ))}
        </ol>
        <h2 id="robot-setup-title" className="robot-setup-title" tabIndex={-1} ref={headingRef}>
          {step === 0 && "Name your robot"}
          {step === 1 && "Pick a shape"}
          {step === 2 && "Choose its colors"}
          {step === 3 && `Meet ${look.name.trim()}`}
        </h2>

        {step === 0 ? (
          <RobotNameField value={look.name} onChange={(name) => setLook({ ...look, name })} />
        ) : null}

        {step === 1 ? (
          <div className="robot-setup-groups">
            <RobotOptionGroup
              legend="Chassis"
              name="setup-chassis"
              options={appearanceOptions("chassis", ROBOT_CHASSIS, look)}
              value={look.appearance.chassis}
              onChange={(id) => setAppearance({ chassis: id as RobotAppearance["chassis"] })}
            />
            <RobotOptionGroup
              legend="Face"
              name="setup-face"
              options={appearanceOptions("face", ROBOT_FACES, look)}
              value={look.appearance.face}
              onChange={(id) => setAppearance({ face: id as RobotAppearance["face"] })}
            />
            <RobotOptionGroup
              legend="Antenna"
              name="setup-antenna"
              options={appearanceOptions("antenna", ROBOT_ANTENNAS, look)}
              value={look.appearance.antenna}
              onChange={(id) => setAppearance({ antenna: id as RobotAppearance["antenna"] })}
            />
          </div>
        ) : null}

        {step === 2 ? (
          <RobotOptionGroup
            legend="Palette"
            name="setup-palette"
            options={appearanceOptions("palette", ROBOT_PALETTES, look)}
            value={look.appearance.palette}
            onChange={(id) => setAppearance({ palette: id as RobotAppearance["palette"] })}
          />
        ) : null}

        {step === 3 ? (
          <p className="robot-setup-copy">
            {look.name.trim()} starts as a Prototype. Explore every lesson in a region and it earns
            that region&apos;s form and three upgrades to choose from. You can change its name and
            look whenever you like, and none of this affects which lessons you can open.
          </p>
        ) : null}

        <div className="robot-setup-actions">
          {step > 0 ? (
            <button type="button" className="button button-quiet" onClick={() => go(step - 1)}>
              Back
            </button>
          ) : null}
          <button type="submit" className="button button-primary" disabled={invalid}>
            {step < STEPS.length - 1 ? "Continue" : `Save ${look.name.trim()}`}
          </button>
          <Link href="/learn" className="robot-skip">
            Skip for now
          </Link>
        </div>
      </form>
    </section>
  )
}
