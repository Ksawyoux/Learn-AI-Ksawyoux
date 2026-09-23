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
  let copied = false
  try {
    copied = document.execCommand("copy")
  } catch {
    copied = false
  }
  area.remove()
  return copied
}

/**
 * Copy and Download for one asset. Both hand over the same text, and each
 * status reports only what the browser confirmed: a clipboard write that
 * resolved, or a download the browser was asked to start. Whether the file
 * finished saving is not observable from the page, so it is never claimed.
 */
export function AssetActions({
  source,
  filename = "reusable-asset.md",
}: {
  source: string
  filename?: string
}) {
  const [status, setStatus] = useState<string | null>(null)

  const copy = async () => {
    setStatus(null)
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(source)
        setStatus("Copied")
        return
      } catch {
        /* Permission denied or no focus: try the legacy path before giving up. */
      }
    }
    setStatus(fallbackCopy(source) ? "Copied" : "Copy blocked — use Download instead")
  }

  const download = () => {
    try {
      const url = URL.createObjectURL(new Blob([source], { type: "text/markdown" }))
      const link = document.createElement("a")
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setStatus("Download started")
    } catch {
      setStatus("Download failed — use Copy instead")
    }
  }

  return (
    <span className="asset-actions">
      <button className="asset-action" type="button" onClick={() => void copy()}>
        Copy
      </button>
      <button className="asset-action" type="button" onClick={download}>
        Download
      </button>
      <span className="asset-status" role="status" aria-live="polite">
        {status}
      </span>
    </span>
  )
}
