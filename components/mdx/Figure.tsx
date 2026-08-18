import type { ReactNode } from "react"
import { Zoom } from "./Zoom"

export function Figure({
  id,
  label = "Diagram",
  caption,
  children,
}: {
  id: string
  label?: string
  caption?: ReactNode
  children: ReactNode
}) {
  return (
    <figure className="figure" id={`figure-${id}`}>
      <div className="figure-bar">
        <span className="figure-label">{label}</span>
        <span className="figure-id">{id}</span>
        <span className="figure-actions">
          <Zoom title={id}>{children}</Zoom>
        </span>
      </div>
      <div className="figure-body">{children}</div>
      {caption ? <figcaption className="figure-caption">{caption}</figcaption> : null}
    </figure>
  )
}
