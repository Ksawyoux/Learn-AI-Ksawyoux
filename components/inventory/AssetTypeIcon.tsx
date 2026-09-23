import type { ReactNode } from "react"
import type { ReusableAssetType } from "@/lib/content/types"

/**
 * One glyph per reusable asset type, drawn on the site's 20×20 grid at 1.5
 * stroke so they sit in the same hand as `components/ui/Icon.tsx`. The type
 * label is always printed beside the glyph; the drawing is recognition, not
 * the only carrier of meaning.
 */
const GLYPHS: Record<ReusableAssetType, ReactNode> = {
  template: <path d="M5 2.75h6.5L15 6.25v11H5Zm6.5 0v3.5H15M8 10h4M8 13h4" />,
  config: <path d="M4 5.5h7m3 0h2M4 10h2m3 0h7M4 14.5h8m3 0h1M11 4v3m-5 1.5v3m6 1.5v3" />,
  skill: <path d="M11.5 2.75 5 11h4.5l-1 6.25L15 9h-4.5Z" />,
  snippet: <path d="m7 6-4 4 4 4m6-8 4 4-4 4m-2-9.5-2 11" />,
  diagram: <path d="M3 3.75h5v4H3Zm9 8.5h5v4h-5ZM5.5 7.75v6.5H12m2.5-2V9.5M12 5.75h2.5v2" />,
  checklist: <path d="m3.5 5 1.25 1.25L7 4m-3.5 6 1.25 1.25L7 9m-3.5 6 1.25 1.25L7 14M10 5.25h6.5M10 10.25h6.5M10 15.25h4" />,
  rubric: <path d="M3 3.75h14v12.5H3ZM3 8h14M3 12h14M8 3.75v12.5" />,
  framework: <path d="M10 3v4.5m0 0L5 11.5m5-4 5 4M3 11.5h4v5H3Zm10 0h4v5h-4ZM8 2.75h4" />,
  architecture: <path d="M2.75 16.75h14.5M4.5 16.75V8.5L10 4.5l5.5 4v8.25M8 16.75v-4.5h4v4.5" />,
  "threat-model": <path d="M10 2.5 4 4.75v4.5c0 4 2.6 6.9 6 8.25 3.4-1.35 6-4.25 6-8.25v-4.5Zm0 4.5v4m0 2.5v.25" />,
  "eval-harness": <path d="M3.5 14a6.5 6.5 0 1 1 13 0M10 14l3-4.5M6 14h.25m7.75 0h.25" />,
  "decision-record": <path d="M5 2.75h10v14.5H5ZM8 7h4m-4 3h2.5m-1.5 3.5 1.25 1.25L13 12" />,
}

export function AssetTypeIcon({ type, size = 20 }: { type: ReusableAssetType; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[type]}
    </svg>
  )
}
