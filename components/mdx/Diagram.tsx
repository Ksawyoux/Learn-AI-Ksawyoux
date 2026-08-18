import { getRegistry } from "@/lib/content/registry"
import type { DiagramSpec } from "@/lib/content/assets"

function nodeClass(tone: DiagramSpec["nodes"][number]["tone"]): string {
  return tone === "default" ? "d-node" : `d-node-${tone}`
}

function edgeClass(tone: DiagramSpec["edges"][number]["tone"]): string {
  return tone === "default" ? "d-edge" : `d-edge-${tone}`
}

export function Diagram({
  id,
  spec: suppliedSpec,
}: {
  id: string
  spec?: DiagramSpec
}) {
  const spec = suppliedSpec ?? getRegistry().diagrams[id]
  if (!spec) return null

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
      {/* Bands share the nodes' 12px inset — flush against the viewBox edge reads as clipped. */}
      {spec.bands.map((band) => (
        <text className="d-band" key={`${band.label}-${band.y}`} x="12" y={band.y}>
          {band.label}
        </text>
      ))}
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
