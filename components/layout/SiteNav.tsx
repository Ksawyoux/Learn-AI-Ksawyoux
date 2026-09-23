"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const SECTIONS = [
  { href: "/learn", label: "Learn" },
  { href: "/patterns", label: "Patterns" },
  { href: "/inventory", label: "Inventory" },
]

/**
 * Client-side because current-section state is a function of the route.
 * Hardcoding it marks a section as current on the landing page, which tells
 * the reader they are somewhere they are not.
 *
 * The active section is carried by a raised segment in a recessed track —
 * the macOS segmented control. It replaced a filled accent pill, which was
 * the heaviest object in a deliberately quiet header; a segment that simply
 * sits proud of its well states the same thing without shouting.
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
            {section.label}
          </Link>
        )
      })}
    </nav>
  )
}
