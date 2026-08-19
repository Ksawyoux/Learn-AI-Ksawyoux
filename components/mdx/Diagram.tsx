import type { ReactNode } from "react"
import { getRegistry } from "@/lib/content/registry"
import type { DiagramSpec } from "@/lib/content/assets"
import { Figure } from "./Figure"

function nodeClass(tone: DiagramSpec["nodes"][number]["tone"]): string {
  return tone === "default" ? "d-node" : `d-node-${tone}`
}

function edgeClass(tone: DiagramSpec["edges"][number]["tone"]): string {
  return tone === "default" ? "d-edge" : `d-edge-${tone}`
}

export function Diagram({
  id,
  spec: suppliedSpec,
  caption,
}: {
  id: string
  spec?: DiagramSpec
  caption?: ReactNode
}) {
  const spec = suppliedSpec ?? getRegistry().diagrams[id]
  if (!spec) return null

  // A captioned diagram is a figure: the caption belongs in <figcaption>, and the
  // frame is what carries the zoom control. Bare <Diagram> stays a plain <svg> so it
  // can be nested inside a Figure the author assembled themselves.
  if (caption !== undefined) {
    return (
      <Figure id={id} caption={caption}>
        <DiagramSvg id={id} spec={spec} />
      </Figure>
    )
  }

  return <DiagramSvg id={id} spec={spec} />
}

function DiagramSvg({ id, spec }: { id: string; spec: DiagramSpec }) {

  const titleId = `diagram-${id}-title`
  const descriptionId = `diagram-${id}-description`

  return (
    <svg
      className="diagram"
      viewBox={spec.viewBox.join(" ")}
      role="img"
      aria-labelledby={`${titleId} ${descriptionId}`}
    >
      <title id={titleId}>{spec.title}</title>
      <desc id={descriptionId}>{spec.description}</desc>
      {spec.edges.map((edge, index) => {
        const edgeId = `diagram-${id}-edge-${index}`
        return (
          <g key={edgeId}>
            <path className={edgeClass(edge.tone)} d={edge.d} id={edgeId} />
            {edge.label ? (
              <text className="d-edge-label">
                <textPath href={`#${edgeId}`} startOffset="50%" textAnchor="middle">
                  {edge.label}
                </textPath>
              </text>
            ) : null}
          </g>
        )
      })}
      {/* Bands share the nodes' 12px inset — flush against the viewBox edge reads as clipped. */}
      {spec.bands.map((band) => (
        <text className="d-band" key={`${band.label}-${band.y}`} x="12" y={band.y}>
          {band.label}
        </text>
      ))}
      {spec.nodes.map((node) => (
        <g key={node.id}>
          <rect
            className={nodeClass(node.tone)}
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx="6"
          />
          <text className="d-title" x={node.x + 12} y={node.y + 20}>
            {node.title}
          </text>
          <text className="d-sub" x={node.x + 12} y={node.y + 36}>
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  )
}
