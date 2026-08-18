import { Demo } from "./Demo"
import { Heading2 } from "./Heading2"
import { PlatformTabs, Track } from "./PlatformTabs"
import { ReusableAsset } from "./ReusableAsset"
import { SecurityNote } from "./SecurityNote"
import { Table } from "./Table"

export { slugify } from "./Heading2"

export const mdxComponents = {
  h2: Heading2,
  Demo,
  table: Table,
  PlatformTabs,
  Track,
  SecurityNote,
  ReusableAsset,
}
