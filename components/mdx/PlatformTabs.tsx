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

export function PlatformTabs({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Platform>("claude")

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored && isPlatform(stored)) setActive(stored)
    } catch {
      // Storage unavailable (private mode). Session default stands.
    }
  }, [])

  function select(platform: Platform): void {
    setActive(platform)
    try {
      window.localStorage.setItem(STORAGE_KEY, platform)
      document.documentElement.setAttribute("data-platform", platform)
    } catch {
      // Storage unavailable. Selection still applies for this session.
    }
  }

  const tracks = Children.toArray(children).filter(
    (child): child is React.ReactElement<{ platform: Platform }> =>
      isValidElement(child),
  )

  return (
    <div>
      <div role="tablist">
        {PLATFORMS.map((platform) => (
          <button
            key={platform}
            role="tab"
            type="button"
            aria-selected={active === platform}
            onClick={() => select(platform)}
          >
            {platform === "claude" ? "Claude" : "Codex"}
          </button>
        ))}
      </div>
      {tracks.filter((track) => track.props.platform === active)}
    </div>
  )
}
