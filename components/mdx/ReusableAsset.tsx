"use client"

import Link from "next/link"
import { useMemo, useState, type ReactNode } from "react"
import { AssetActions } from "./AssetActions"
import { useInventory } from "@/components/inventory/useInventory"
import { AssetIcon, CheckIcon } from "@/components/ui/Icon"
import type { InventoryEntry } from "@/lib/inventory/types"
import { ASSET_TYPE_LABELS as LABELS } from "@/lib/content/labels"
import type { ReusableAssetType } from "@/lib/content/types"

/**
 * The thing the reader keeps. Given real weight on the page — it is the
 * lesson's deliverable, not an appendix to it.
 */
export type ReusableAssetProps = {
  type: ReusableAssetType
  children: ReactNode
  /** The normalized export: what Copy and Download hand over. */
  source?: string
  filename?: string
  /** Present on lesson pages, where the asset is also an inventory item. */
  entry?: InventoryEntry
  collapsible?: boolean
}

function InventoryMark({ entry }: { entry: InventoryEntry }) {
  const entries = useMemo(() => [entry], [entry])
  const { inventory } = useInventory(entries, entry.lessonId)
  const owned = Boolean(inventory?.items[entry.id])
  if (!owned) return <span className="asset-take">Yours to keep</span>
  return (
    <Link className="asset-take asset-owned" href={`/inventory/${entry.lessonId}`}>
      <CheckIcon size={14} />
      In your inventory
    </Link>
  )
}

export function ReusableAsset({
  type,
  children,
  source = "",
  filename,
  entry,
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
        {entry ? <InventoryMark entry={entry} /> : <span className="asset-take">Yours to keep</span>}
        <AssetActions source={source} filename={filename ?? `${type}.md`} />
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
