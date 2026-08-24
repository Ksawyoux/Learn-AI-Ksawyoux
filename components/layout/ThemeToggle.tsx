"use client"

import { useEffect, useState } from "react"
import { MoonIcon, SunIcon } from "@/components/ui/Icon"

const STORAGE_KEY = "learn-ai:theme:v1"

type Theme = "light" | "dark"

/**
 * Light unless the reader chose otherwise here — the stylesheet has no
 * `prefers-color-scheme` block, so the OS preference is not what is on screen
 * and reading it would put the wrong glyph in the button.
 */
const DEFAULT_THEME: Theme = "light"

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme")
    setTheme(attr === "dark" || attr === "light" ? attr : DEFAULT_THEME)
  }, [])

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark"
    setTheme(next)
    document.documentElement.setAttribute("data-theme", next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage unavailable. The choice still applies for this session.
    }
  }

  // Render the frame on the server so the header never reflows on hydration;
  // the glyph appears once we know which theme is actually active.
  return (
    <button
      type="button"
      onClick={toggle}
      className="icon-button"
      aria-label={
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
    >
      {theme === null ? (
        <span style={{ width: 20, height: 20, display: "block" }} />
      ) : theme === "dark" ? (
        <SunIcon />
      ) : (
        <MoonIcon />
      )}
    </button>
  )
}
