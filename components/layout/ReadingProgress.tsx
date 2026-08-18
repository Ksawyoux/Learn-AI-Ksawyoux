"use client"

import { useEffect, useRef } from "react"

/**
 * Reading progress, pinned to the top edge above the header.
 *
 * Written to the DOM directly rather than through state: this updates on every
 * scroll frame, and routing it through React would re-render the tree sixty
 * times a second for one CSS property.
 */
export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = ref.current
    if (!bar) return

    let frame = 0

    function update() {
      frame = 0
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0
      bar!.style.transform = `scaleX(${Math.min(Math.max(ratio, 0), 1)})`
    }

    function onScroll() {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        insetInline: 0,
        top: 0,
        height: 2,
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        ref={ref}
        style={{
          height: "100%",
          background: "var(--accent)",
          transformOrigin: "left center",
          transform: "scaleX(0)",
        }}
      />
    </div>
  )
}
