import { SiteNav } from "@/components/layout/SiteNav"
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
        {/*
          A two-part lockup: "Learn AI w-" is the descriptor and "Ksawyoux" is
          the name, so the name carries the weight and the descriptor recedes.
          Split into spans rather than one string because the descriptor drops
          out below 700px, where the full lockup would crowd the centred nav.
        */}
        <a href="/" className="wordmark" aria-label="Learn AI w-Ksawyoux — home">
          <span className="wordmark-prefix" aria-hidden="true">
            Learn AI w-
          </span>
          <span className="wordmark-name">Ksawyoux</span>
        </a>

        <SiteNav />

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
