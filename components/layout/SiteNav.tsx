"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const SECTIONS = [
  { href: "/learn", label: "Learn" },
  { href: "/patterns", label: "Patterns" },
]

/**
 * Client-side because current-section state is a function of the route.
 * Hardcoding it marks a section as current on the landing page, which tells
 * the reader they are somewhere they are not.
 *
 * The active mark is a filled dot rather than a background fill: on a
 * centred nav the tinted pill was the heaviest object in a deliberately
 * quiet header, and a dot reads at a glance without competing with the
 * wordmark.
 */
export function SiteNav() {
  const pathname = usePathname()

  return (
    <nav className="site-nav" aria-label="Sections">
      {SECTIONS.map((section) => {
        const current = pathname.startsWith(section.href)
        return (
          <Link
            key={section.href}
            href={section.href}
            aria-current={current ? "page" : undefined}
            className={current ? "site-nav-link is-current" : "site-nav-link"}
          >
            <span className="site-nav-dot" aria-hidden="true" />
            {section.label}
          </Link>
        )
      })}
    </nav>
  )
}
