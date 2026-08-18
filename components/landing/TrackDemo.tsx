"use client"

import { useEffect, useState } from "react"
import { PLATFORMS, type Platform } from "@/lib/content/types"

const STORAGE_KEY = "learn-ai:platform:v1"

const LABELS: Record<Platform, string> = {
  claude: "Claude",
  codex: "Codex",
}

/**
 * Real content from `first-instruction-file`, not a mockup. If the lesson's
 * commands change, this is wrong and should be updated with it.
 */
const DEMO: Record<
  Platform,
  { file: string; lines: Array<{ kind: "cmd" | "out" | "gap"; text?: string }> }
> = {
  claude: {
    file: "CLAUDE.md",
    lines: [
      { kind: "cmd", text: "cd your-project" },
      { kind: "cmd", text: "touch CLAUDE.md" },
      { kind: "gap" },
      { kind: "out", text: "Claude Code reads it at session start." },
      { kind: "out", text: "Run /init to draft one from the repo." },
    ],
  },
  codex: {
    file: "AGENTS.md",
    lines: [
      { kind: "cmd", text: "cd your-project" },
      { kind: "cmd", text: "touch AGENTS.md" },
      { kind: "gap" },
      { kind: "out", text: "Codex reads it at session start." },
      { kind: "out", text: "Same Markdown, same rules on length." },
    ],
  },
}

/**
 * The differentiator, made operable rather than claimed: one lesson step in
 * both tools, switchable. The choice writes to the same key the lesson pages
 * read, so picking a tool here carries through the entire curriculum.
 */
export function TrackDemo() {
  const [active, setActive] = useState<Platform>("claude")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored === "claude" || stored === "codex") setActive(stored)
    } catch {
      // Storage unavailable. Session default stands.
    }
    setReady(true)
  }, [])

  function select(platform: Platform) {
    setActive(platform)
    try {
      window.localStorage.setItem(STORAGE_KEY, platform)
    } catch {
      // Storage unavailable. Selection still applies for this session.
    }
    document.documentElement.setAttribute("data-platform", platform)
  }

  const demo = DEMO[active]
  const activeIndex = PLATFORMS.indexOf(active)

  return (
    <figure className="demo" data-ready={ready ? "true" : "false"}>
      <figcaption className="demo-head">
        <span className="demo-eyebrow">Same lesson, your tool</span>
        <div className="demo-tabs" role="tablist" aria-label="Platform">
          <span
            className="demo-thumb"
            aria-hidden="true"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {PLATFORMS.map((platform) => (
            <button
              key={platform}
              role="tab"
              type="button"
              aria-selected={active === platform}
              className="demo-tab"
              onClick={() => select(platform)}
            >
              {LABELS[platform]}
            </button>
          ))}
        </div>
      </figcaption>

      <div className="demo-body">
        <div className="demo-file">
          <span className="demo-dot" aria-hidden="true" />
          {demo.file}
        </div>
        <pre className="demo-pre">
          <code>
            {demo.lines.map((line, i) => {
              if (line.kind === "gap") {
                return <span key={i} className="demo-gap" />
              }
              return (
                <span key={i} className={`demo-line demo-${line.kind}`}>
                  {line.kind === "cmd" ? (
                    <span className="demo-prompt" aria-hidden="true">
                      $
                    </span>
                  ) : null}
                  {line.text}
                </span>
              )
            })}
          </code>
        </pre>
      </div>

      <p className="demo-foot">
        Every lesson carries both. Pick one and the whole curriculum follows.
      </p>
    </figure>
  )
}
