"use client"

import {
  Children,
  isValidElement,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { PLATFORMS, type Platform } from "@/lib/content/types"

const STORAGE_KEY = "learn-ai:platform:v1"

const LABELS: Record<Platform, string> = {
  claude: "Claude",
  codex: "Codex",
}

export function Track({
  platform,
  children,
}: {
  platform: Platform
  children: ReactNode
}) {
  return <div data-track={platform}>{children}</div>
}

function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value)
}

/**
 * The lesson's two implementation tracks.
 *
 * The selection is written to localStorage and stamped on <html>, so choosing
 * a tool once carries across every lesson — that persistence, not the
 * component's position on the page, is what makes it feel like one choice
 * rather than a switch you re-flip in every section.
 *
 * This is the surface's one authored motion: the active indicator travels
 * between the two labels and the panel resolves from a slight offset. Nothing
 * else on the page animates on interaction.
 */
export function PlatformTabs({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Platform>("claude")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored && isPlatform(stored)) setActive(stored)
    } catch {
      // Storage unavailable (private mode). Session default stands.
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

  const tracks = Children.toArray(children).filter(
    (child): child is React.ReactElement<{ platform: Platform }> =>
      isValidElement(child),
  )

  const activeIndex = PLATFORMS.indexOf(active)

  return (
    <div className="tracks" data-ready={ready ? "true" : "false"}>
      <div className="tracks-bar">
        <div className="tracks-tablist" role="tablist" aria-label="Platform">
          <span
            className="tracks-thumb"
            aria-hidden="true"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {PLATFORMS.map((platform) => (
            <button
              key={platform}
              role="tab"
              type="button"
              id={`track-tab-${platform}`}
              aria-selected={active === platform}
              aria-controls={`track-panel-${platform}`}
              tabIndex={active === platform ? 0 : -1}
              className="tracks-tab"
              onClick={() => select(platform)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
                  return
                }
                event.preventDefault()
                const next =
                  PLATFORMS[(PLATFORMS.indexOf(active) + 1) % PLATFORMS.length]
                select(next)
                document.getElementById(`track-tab-${next}`)?.focus()
              }}
            >
              {LABELS[platform]}
            </button>
          ))}
        </div>
        <span className="tracks-hint">Your choice carries across lessons</span>
      </div>

      {tracks.map((track) => {
        const platform = track.props.platform
        if (platform !== active) return null
        return (
          <div
            key={platform}
            role="tabpanel"
            id={`track-panel-${platform}`}
            aria-labelledby={`track-tab-${platform}`}
            className="tracks-panel"
          >
            {track}
          </div>
        )
      })}
    </div>
  )
}
