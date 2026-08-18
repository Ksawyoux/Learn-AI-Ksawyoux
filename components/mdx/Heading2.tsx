import { Children, isValidElement, type ReactNode } from "react"

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textOf(node.props.children)
  }
  return ""
}

/**
 * Section headings carry their own anchor so the contents rail can reach them.
 * Derived here rather than through rehype-slug — one small function beats a
 * dependency, and the slug rule has to match the rail's exactly.
 */
export function Heading2({ children }: { children?: ReactNode }) {
  const id = slugify(textOf(Children.toArray(children)))
  return <h2 id={id}>{children}</h2>
}
