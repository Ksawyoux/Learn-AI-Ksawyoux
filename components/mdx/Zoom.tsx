"use client"

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

const MIN_SCALE = 0.4
const MAX_SCALE = 4
const SCALE_STEP = 1.25
const PAN_STEP = 48

function clampScale(value: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value))
}

export function Zoom({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const openerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({ active: false, x: 0, y: 0 })

  const close = () => {
    setOpen(false)
    openerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => stageRef.current?.focus())
  }, [open])

  const panBy = (x: number, y: number) => {
    setPan((current) => ({ x: current.x + x, y: current.y + y }))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault()
      close()
      return
    }
    if (event.key === "+" || event.key === "=") {
      event.preventDefault()
      setScale((current) => clampScale(current * SCALE_STEP))
      return
    }
    if (event.key === "-") {
      event.preventDefault()
      setScale((current) => clampScale(current / SCALE_STEP))
      return
    }
    if (event.key === "ArrowLeft") panBy(PAN_STEP, 0)
    else if (event.key === "ArrowRight") panBy(-PAN_STEP, 0)
    else if (event.key === "ArrowUp") panBy(0, PAN_STEP)
    else if (event.key === "ArrowDown") panBy(0, -PAN_STEP)
    else if (event.key === "Tab") {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button, [tabindex='0']",
      )
      if (!focusable || focusable.length === 0) return
      event.preventDefault()
      const current = document.activeElement
      const index = Array.from(focusable).indexOf(current as HTMLElement)
      const next = event.shiftKey
        ? (index - 1 + focusable.length) % focusable.length
        : (index + 1) % focusable.length
      focusable[next]?.focus()
      return
    } else return
    event.preventDefault()
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, x: event.clientX - pan.x, y: event.clientY - pan.y }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.dataset.grabbing = "true"
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return
    setPan({
      x: event.clientX - dragRef.current.x,
      y: event.clientY - dragRef.current.y,
    })
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false
    event.currentTarget.dataset.grabbing = "false"
  }

  return (
    <>
      <button
        ref={openerRef}
        className="mini-button"
        type="button"
        onClick={() => {
          setScale(1)
          setPan({ x: 0, y: 0 })
          setOpen(true)
        }}
      >
        Expand
      </button>
      {open ? (
        <div
          className="zoom"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zoom-title"
          onKeyDown={onKeyDown}
        >
          <div className="zoom-bar">
            <span className="zoom-title" id="zoom-title">
              {title}
            </span>
            <span className="zoom-hint">
              Drag to pan · arrows to pan · + and − to zoom · Esc to close
            </span>
            <span className="zoom-controls">
              <button
                className="mini-button"
                type="button"
                aria-label="Zoom out"
                onClick={() => setScale((current) => clampScale(current / SCALE_STEP))}
              >
                −
              </button>
              <span className="zoom-level">{Math.round(scale * 100)}%</span>
              <button
                className="mini-button"
                type="button"
                aria-label="Zoom in"
                onClick={() => setScale((current) => clampScale(current * SCALE_STEP))}
              >
                +
              </button>
              <button
                className="mini-button"
                type="button"
                onClick={() => {
                  setScale(1)
                  setPan({ x: 0, y: 0 })
                }}
              >
                Reset
              </button>
              <button className="mini-button" type="button" onClick={close}>
                Close
              </button>
            </span>
          </div>
          <div
            className="zoom-stage"
            ref={stageRef}
            tabIndex={0}
            data-grabbing="false"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <div
              className="zoom-canvas"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
            >
              {children}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
