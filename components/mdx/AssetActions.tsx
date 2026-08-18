"use client"

import { useState } from "react"

function fallbackCopy(source: string): boolean {
  const area = document.createElement("textarea")
  area.value = source
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  const copied = document.execCommand("copy")
  area.remove()
  return copied
}

export function AssetActions({
  source,
  filename = "reusable-asset.md",
}: {
  source: string
  filename?: string
}) {
  const [status, setStatus] = useState<string | null>(null)

  const copy = async () => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(source)
      setStatus("Copied")
      return
    }
    setStatus(fallbackCopy(source) ? "Copied" : "Press ⌘C")
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([source], { type: "text/markdown" }))
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setStatus("Downloaded")
  }

  return (
    <span className="asset-actions">
      <button className="asset-action" type="button" onClick={() => void copy()}>
        Copy
      </button>
      <button className="asset-action" type="button" onClick={download}>
        Download
      </button>
      <span className="asset-status" aria-live="polite">
        {status}
      </span>
    </span>
  )
}
