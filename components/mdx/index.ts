import { Demo } from "./Demo"
import { Collapse } from "./Collapse"
import { Diagram } from "./Diagram"
import { Figure } from "./Figure"
import { Heading2 } from "./Heading2"
import { PlatformTabs, Track } from "./PlatformTabs"
import { ReusableAsset, type ReusableAssetProps } from "./ReusableAsset"
import { SecurityNote } from "./SecurityNote"
import { Table } from "./Table"
import { Lab } from "@/components/labs/Lab"
import { createElement, type ComponentType } from "react"

export { slugify } from "./Heading2"

export const mdxComponents = {
  h2: Heading2,
  Demo,
  Collapse,
  Diagram,
  Figure,
  table: Table,
  PlatformTabs,
  Track,
  SecurityNote,
  ReusableAsset,
  Lab,
}

export type LessonAsset = Pick<ReusableAssetProps, "source" | "filename" | "entry">

export function createMdxComponents(asset?: LessonAsset) {
  const AssetWithSource: ComponentType<ReusableAssetProps> = (props) =>
    createElement(ReusableAsset, { ...props, ...asset })

  return { ...mdxComponents, ReusableAsset: AssetWithSource }
}
