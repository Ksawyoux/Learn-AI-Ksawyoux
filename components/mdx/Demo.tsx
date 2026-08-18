"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { DEMOS, type DemoStep } from "@/lib/content/demos"

/**
 * One interactive terminal, driven by a per-lesson script.
 *
 * The reader advances it themselves rather than watching a loop: the point of
 * an implementation section is that they see what the command actually
 * returns, and a demo that runs on its own is a video they cannot question.
 * Every step is a real invocation with its real output — no invented results.
 */
export function Demo({ id }: { id: string }) {
  const demo = DEMOS[id]
  const script = demo?.steps ?? []
  const panel = demo?.panel ?? "none"
  const label = demo?.label ?? "Terminal"
  const [done, setDone] = useState(0)
  const [typed, setTyped] = useState<string | null>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  )

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const runNext = useCallback(() => {
    if (done >= script.length || typed !== null) return
    const step = script[done]
    const cmd = step.cmd ?? ""

    if (!cmd || reduced) {
      setDone((d) => d + 1)
      return
    }

    // Type the command out, then commit the step. 18ms/char reads as typing
    // without making the reader wait on a long line.
    let i = 0
    setTyped("")
    const tick = () => {
      i += 1
      setTyped(cmd.slice(0, i))
      if (i < cmd.length) {
        timers.current.push(window.setTimeout(tick, 18))
      } else {
        timers.current.push(
          window.setTimeout(() => {
            setTyped(null)
            setDone((d) => d + 1)
          }, 140),
        )
      }
    }
    timers.current.push(window.setTimeout(tick, 18))
  }, [done, script, typed, reduced])

  const reset = () => {
    clearTimers()
    setTyped(null)
    setDone(0)
  }

  // Follow the output as it grows, but never yank the whole page.
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [done, typed])

  const shown = script.slice(0, done)
  const finished = done >= script.length
  const state = shown.reduceRight<DemoStep>((acc, s) => ({ ...s, ...acc }), {})

  return (
    <div className="demo-shell" data-panel={panel}>
      <div className="demo-term">
        <div className="demo-bar">
          <span className="demo-dots" aria-hidden="true">
            <i></i>
            <i></i>
            <i></i>
          </span>
          <span className="demo-label">{label}</span>
          <span className="demo-count">
            {Math.min(done, script.length)} / {script.length}
          </span>
        </div>

        <div className="demo-body" ref={bodyRef}>
          {shown.map((step, i) => (
            <div className="demo-step" key={i}>
              {step.cmd ? (
                <div className="demo-line">
                  <span className="demo-prompt" aria-hidden="true">
                    $
                  </span>
                  <span className="demo-cmd">{step.cmd}</span>
                </div>
              ) : null}
              {step.out?.map((line, j) => (
                <div className="demo-out" key={j}>
                  {line}
                </div>
              ))}
              {step.note ? <div className="demo-note">{step.note}</div> : null}
            </div>
          ))}

          {typed !== null ? (
            <div className="demo-line">
              <span className="demo-prompt" aria-hidden="true">
                $
              </span>
              <span className="demo-cmd">
                {typed}
                <span className="demo-caret" aria-hidden="true"></span>
              </span>
            </div>
          ) : null}

          {done === 0 && typed === null ? (
            <div className="demo-idle">Run it and watch what comes back.</div>
          ) : null}
        </div>

        <div className="demo-foot">
          <button
            type="button"
            className="button button-primary demo-run"
            onClick={finished ? reset : runNext}
            disabled={typed !== null}
          >
            {finished ? "Run it again" : done === 0 ? "Run" : "Next step"}
          </button>
          {done > 0 && !finished ? (
            <button type="button" className="demo-reset" onClick={reset}>
              Reset
            </button>
          ) : null}
          <span className="demo-hint" aria-live="polite">
            {finished
              ? "That is the whole exchange."
              : script[done]?.cmd
                ? script[done].cmd
                : "Continue"}
          </span>
        </div>
      </div>

      {panel !== "none" ? (
        <aside className="demo-panel" aria-label="Live state">
          {panel === "context" ? <ContextPanel ctx={state.ctx} /> : null}
          {panel === "files" ? <FilesPanel files={state.files} /> : null}
          {panel === "tier" ? <TierPanel tier={state.tier} /> : null}
        </aside>
      ) : null}
    </div>
  )
}

function ContextPanel({ ctx }: { ctx?: DemoStep["ctx"] }) {
  const system = ctx?.system ?? 0
  const files = ctx?.files ?? 0
  const talk = ctx?.talk ?? 0
  const used = Math.min(100, system + files + talk)

  return (
    <div className="panel-inner">
      <div className="panel-head">
        <span className="panel-title">Context window</span>
        <span className="panel-figure">{used}%</span>
      </div>
      {/*
        Each segment spans the bar and is translated to its offset, then scaled
        to its share — both compositor properties, so the fill never relayouts.
        Painted back-to-front: the later segment sits on top of the earlier one.
      */}
      <div className="panel-bar" role="img" aria-label={`${used} percent used`}>
        <span
          className="seg seg-talk"
          style={{ transform: `translateX(${system + files}%) scaleX(${talk / 100})` }}
        ></span>
        <span
          className="seg seg-files"
          style={{ transform: `translateX(${system}%) scaleX(${files / 100})` }}
        ></span>
        <span
          className="seg seg-system"
          style={{ transform: `scaleX(${system / 100})` }}
        ></span>
      </div>
      <ul className="panel-key">
        <li>
          <span className="dot dot-system"></span>System &amp; tools
          <b>{system}%</b>
        </li>
        <li>
          <span className="dot dot-files"></span>Files read<b>{files}%</b>
        </li>
        <li>
          <span className="dot dot-talk"></span>Conversation<b>{talk}%</b>
        </li>
      </ul>
      {used >= 80 ? (
        <p className="panel-warn">
          Past this point the model is choosing what to forget. You should be
          choosing instead.
        </p>
      ) : null}
    </div>
  )
}

function FilesPanel({ files }: { files?: string[] }) {
  return (
    <div className="panel-inner">
      <div className="panel-head">
        <span className="panel-title">Your project</span>
        <span className="panel-figure">{files?.length ?? 0}</span>
      </div>
      {files && files.length > 0 ? (
        <ul className="panel-tree">
          {files.map((f) => (
            <li key={f}>
              <span className="tree-line" aria-hidden="true"></span>
              {f}
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel-empty">Nothing written yet.</p>
      )}
    </div>
  )
}

const TIERS = [
  { id: "read", label: "Read only", body: "Can look. Cannot change anything." },
  { id: "edit", label: "Edit files", body: "Can write to the working tree." },
  { id: "run", label: "Run commands", body: "Can execute. The widest tier." },
] as const

function TierPanel({ tier }: { tier?: DemoStep["tier"] }) {
  const active = TIERS.findIndex((t) => t.id === tier)
  return (
    <div className="panel-inner">
      <div className="panel-head">
        <span className="panel-title">What it may do</span>
      </div>
      <ul className="panel-tiers">
        {TIERS.map((t, i) => (
          <li key={t.id} className={i <= active ? "tier is-on" : "tier"}>
            <span className="tier-mark" aria-hidden="true"></span>
            <span className="tier-text">
              <b>{t.label}</b>
              <span>{t.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
