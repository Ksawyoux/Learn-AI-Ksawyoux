import { z } from "zod"
import type { ContentIssue } from "./types"

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const diagramNodeSchema = z
  .object({
    id: z.string().regex(KEBAB, "must be kebab-case (lowercase, hyphens)"),
    x: z.number().finite(),
    y: z.number().finite(),
    w: z.number().positive(),
    h: z.number().positive(),
    title: z.string().min(1),
    sub: z.string().min(1),
    tone: z.enum(["default", "accent", "sunken"]),
  })
  .strict()

/**
 * `label` is optional because most edges are plain connectors with nothing
 * to say. Requiring one would put noise on every arrow, and a label that
 * exists only to satisfy a schema is worse than no label.
 *
 * A label rides its path via <textPath>, so it inherits the path's direction:
 * legible on a long horizontal edge, sideways and clipped on a vertical or
 * multi-segment one. Say it in a node instead when the edge is not horizontal.
 */
const diagramEdgeSchema = z
  .object({
    d: z.string().min(1),
    tone: z.enum(["default", "accent", "dashed"]),
    label: z.string().min(1).optional(),
  })
  .strict()

const diagramBandSchema = z
  .object({
    label: z.string().min(1),
    y: z.number().finite(),
  })
  .strict()

export const diagramSpecSchema = z
  .object({
    id: z.string().regex(KEBAB, "must be kebab-case (lowercase, hyphens)"),
    title: z.string().min(1),
    description: z.string().trim().min(1),
    viewBox: z
      .tuple([z.number().finite(), z.number().finite(), z.number().positive(), z.number().positive()]),
    bands: z.array(diagramBandSchema),
    nodes: z.array(diagramNodeSchema),
    edges: z.array(diagramEdgeSchema),
  })
  .strict()

export type DiagramSpec = z.infer<typeof diagramSpecSchema>
export type DiagramNode = DiagramSpec["nodes"][number]
export type DiagramEdge = DiagramSpec["edges"][number]
export type DiagramBand = DiagramSpec["bands"][number]

export type DiagramDoc = {
  filePath: string
  spec: DiagramSpec
}

function toIssues(error: z.ZodError, file: string): ContentIssue[] {
  return error.issues.flatMap((issue) => {
    if (issue.code === "unrecognized_keys") {
      return issue.keys.map((key) => ({
        file,
        field: [...issue.path, key].join("."),
        message: issue.message,
      }))
    }
    return [{
      file,
      field: issue.path.length > 0 ? issue.path.join(".") : undefined,
      message: issue.message,
    }]
  })
}

export function parseDiagramSpec(
  raw: unknown,
  file: string,
): { data: DiagramSpec | null; issues: ContentIssue[] } {
  const result = diagramSpecSchema.safeParse(raw)
  if (!result.success) return { data: null, issues: toIssues(result.error, file) }
  return { data: result.data, issues: [] }
}
