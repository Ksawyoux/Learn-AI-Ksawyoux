"use client"

import { usePathname } from "next/navigation"

const SECTIONS = [
  { href: "/learn", label: "Lessons" },
  { href: "/patterns", label: "Patterns" },
]

/**
 * Client-side because current-section state is a function of the route.
 * Hardcoding it marks "Lessons" as current on the landing page, which tells
 * the reader they are somewhere they are not.
 */
export function SiteNav() {
  const pathname = usePathname()

  return (
    <nav className="site-nav" aria-label="Sections">
      {SECTIONS.map((section) => {
        const current = pathname.startsWith(section.href)
        return (
          <a
            key={section.href}
            href={section.href}
            aria-current={current ? "page" : undefined}
            className={current ? "site-nav-link is-current" : "site-nav-link"}
          >
            {section.label}
          </a>
        )
      })}
    </nav>
  )
}
