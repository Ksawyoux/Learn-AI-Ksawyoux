import type { ReactNode } from "react"

export function Collapse({
  title,
  children,
  open = false,
}: {
  title: string
  children: ReactNode
  open?: boolean
}) {
  return (
    <details className="collapse" open={open}>
      <summary>{title}</summary>
      <div className="collapse-body">{children}</div>
    </details>
  )
}
