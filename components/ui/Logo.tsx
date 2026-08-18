/**
 * The terminal mark. Geometry is identical to app/icon.svg so the favicon and
 * the header logo are the same object at two sizes.
 *
 * The block keeps its brand colour in both themes rather than swapping with
 * the accent token: a logo that changes colour with the interface stops being
 * a mark and becomes another piece of UI. White on this rust is 5.9:1.
 */
export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="7.5" fill="var(--brand-mark)" />
      <g
        fill="none"
        stroke="var(--brand-mark-glyph)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 12.5l4 3.5-4 3.5" />
        <path d="M16.5 20.5h6" />
      </g>
    </svg>
  )
}
