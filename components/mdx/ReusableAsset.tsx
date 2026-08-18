import type { ReactNode } from "react"
import { AssetIcon } from "@/components/ui/Icon"
import type { ReusableAssetType } from "@/lib/content/types"

const LABELS: Record<ReusableAssetType, string> = {
  template: "Template",
  config: "Configuration",
  skill: "Skill",
  snippet: "Snippet",
  diagram: "Diagram",
  checklist: "Checklist",
  rubric: "Rubric",
  framework: "Framework",
}

/**
 * The thing the reader keeps. Given real weight on the page — it is the
 * lesson's deliverable, not an appendix to it.
 */
export function ReusableAsset({
  type,
  children,
}: {
  type: ReusableAssetType
  children: ReactNode
}) {
  return (
    <section
      className="asset"
      aria-label={`Reusable ${LABELS[type].toLowerCase()}`}
    >
      <header className="asset-head">
        <span className="asset-icon" aria-hidden="true">
          <AssetIcon size={18} />
        </span>
        <span className="asset-label">{LABELS[type]}</span>
        <span className="asset-take">Yours to keep</span>
      </header>
      <div className="asset-body">{children}</div>
    </section>
  )
}
