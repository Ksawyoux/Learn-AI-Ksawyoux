import type { ReactNode } from "react"
import { ShieldIcon } from "@/components/ui/Icon"

/**
 * Every lesson carries one. Deliberately not styled as an alarm: most say the
 * operation is safe, and a red banner on "this is read-only" trains the reader
 * to skip the ones that matter.
 */
export function SecurityNote({ children }: { children: ReactNode }) {
  return (
    <aside className="security-note" aria-label="Security consideration">
      <span className="security-note-icon" aria-hidden="true">
        <ShieldIcon size={18} />
      </span>
      <div className="security-note-body">
        <span className="security-note-label">What could go wrong</span>
        {children}
      </div>
    </aside>
  )
}
