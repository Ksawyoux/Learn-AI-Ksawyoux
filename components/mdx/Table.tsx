import type { ReactNode } from "react"

/**
 * Tables scroll inside their own container. The prose column is capped at
 * 68ch, and a comparison table with four columns is wider than that at the
 * primary reading width — without this the page itself scrolls sideways.
 */
export function Table({ children }: { children?: ReactNode }) {
  return (
    <div className="table-scroll" role="region" tabIndex={0}>
      <table>{children}</table>
    </div>
  )
}
