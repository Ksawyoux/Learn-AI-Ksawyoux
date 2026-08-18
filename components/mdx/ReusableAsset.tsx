"use client"

import { useState, type ReactNode } from "react"
import { AssetActions } from "./AssetActions"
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
  architecture: "Architecture",
  "threat-model": "Threat model",
  "eval-harness": "Eval harness",
  "decision-record": "Decision record",
}

/**
 * The thing the reader keeps. Given real weight on the page — it is the
 * lesson's deliverable, not an appendix to it.
 */
export type ReusableAssetProps = {
  type: ReusableAssetType
  children: ReactNode
  source?: string
  collapsible?: boolean
}

export function ReusableAsset({
  type,
  children,
  source = "",
  collapsible = true,
}: ReusableAssetProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <section
      className="asset"
      data-collapsed={collapsed}
      aria-label={`Reusable ${LABELS[type].toLowerCase()}`}
    >
      <header className="asset-head">
        <span className="asset-icon" aria-hidden="true">
          <AssetIcon size={18} />
        </span>
        <span className="asset-label">{LABELS[type]}</span>
        <span className="asset-take">Yours to keep</span>
        <AssetActions source={source} filename={`${type}.md`} />
        {collapsible ? (
          <button
            className="asset-action"
            type="button"
            aria-expanded={!collapsed}
            aria-controls="reusable-asset-body"
            onClick={() => setCollapsed((current) => !current)}
          >
            {collapsed ? "Expand" : "Collapse"}
          </button>
        ) : null}
      </header>
      <div className="asset-body" id="reusable-asset-body">
        {children}
      </div>
    </section>
  )
}
