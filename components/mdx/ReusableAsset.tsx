import type { ReactNode } from "react"
import type { ReusableAssetType } from "@/lib/content/types"

export function ReusableAsset({
  type,
  children,
}: {
  type: ReusableAssetType
  children: ReactNode
}) {
  return (
    <section data-reusable-asset={type} aria-label={`Reusable ${type}`}>
      {children}
    </section>
  )
}
