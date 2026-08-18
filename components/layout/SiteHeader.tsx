import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { SearchIcon } from "@/components/ui/Icon"

/**
 * Translucent, hairline-ruled, and deliberately quiet. The header's job on a
 * reading surface is to stay locatable and otherwise get out of the way.
 */
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a href="/" className="wordmark">
          Ksawyoux
        </a>

        <nav className="site-nav" aria-label="Sections">
          <a href="/learn" className="site-nav-link is-current">
            Lessons
          </a>
          <a href="/patterns" className="site-nav-link">
            Patterns
          </a>
        </nav>

        <div className="site-header-actions">
          <button type="button" className="search-trigger" aria-label="Search">
            <SearchIcon size={16} />
            <span className="search-trigger-label">Search</span>
            <kbd className="search-trigger-key">⌘K</kbd>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
