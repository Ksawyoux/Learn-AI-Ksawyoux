"use client"

import { useEffect, useRef, useState } from "react"
import { slugify } from "@/components/mdx/Heading2"

export type SectionObservation = {
  id: string
  isIntersecting: boolean
  top: number
}

/**
 * Keeps the section nearest the reading line active when several headings are
 * visible at once. The fallback preserves the last known location while the
 * reader is between observer bands.
 */
export function selectActiveSection(
  observations: readonly SectionObservation[],
  fallback: string | null,
): string | null {
  return (
    observations
      .filter((observation) => observation.isIntersecting)
      .sort((a, b) => a.top - b.top)[0]?.id ?? fallback
  )
}

export function ContentsRail({ sections }: { sections: string[] }) {
  const firstSection = sections[0] ? slugify(sections[0]) : null
  const [activeSection, setActiveSection] = useState(firstSection)
  const activeSectionRef = useRef(firstSection)

  useEffect(() => {
    activeSectionRef.current = firstSection
    setActiveSection(firstSection)

    if (typeof IntersectionObserver === "undefined") return

    const visible = new Map<string, SectionObservation>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).id
          if (entry.isIntersecting) {
            visible.set(id, {
              id,
              isIntersecting: true,
              top: entry.boundingClientRect.top,
            })
          } else {
            visible.delete(id)
          }
        }

        const next = selectActiveSection(
          [...visible.values()],
          activeSectionRef.current,
        )
        if (next !== null && next !== activeSectionRef.current) {
          activeSectionRef.current = next
          setActiveSection(next)
        }
      },
      {
        rootMargin: "-56px 0px -60% 0px",
        threshold: [0, 1],
      },
    )

    for (const section of sections) {
      const heading = document.getElementById(slugify(section))
      if (heading) observer.observe(heading)
    }

    return () => observer.disconnect()
  }, [firstSection, sections])

  return (
    <aside className="contents" aria-label="On this page">
      <div className="contents-inner">
        <span className="contents-label">On this page</span>
        <ul className="contents-list">
          {sections.map((section) => {
            const id = slugify(section)
            return (
              <li key={section}>
                <a
                  href={`#${id}`}
                  aria-current={activeSection === id ? "location" : undefined}
                >
                  {section}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}
