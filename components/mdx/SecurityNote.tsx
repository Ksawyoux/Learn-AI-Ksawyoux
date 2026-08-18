import type { ReactNode } from "react"

export function SecurityNote({ children }: { children: ReactNode }) {
  return (
    <aside data-security-note aria-label="Security consideration">
      {children}
    </aside>
  )
}
