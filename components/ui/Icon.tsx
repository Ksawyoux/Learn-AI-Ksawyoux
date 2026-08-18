/**
 * Authored icon set. One grid (20×20), one stroke weight (1.5), round caps
 * and joins throughout. Drawn rather than borrowed so the whole set shares a
 * single hand — a mixed-library set reads as assembled.
 */

type IconProps = {
  size?: number
  className?: string
}

function Svg({
  size = 20,
  className,
  children,
}: IconProps & { children: React.ReactNode }) {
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
      className={className}
    >
      {children}
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 6h14M3 10h14M3 14h9" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </Svg>
  )
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="9" r="5.25" />
      <path d="M12.9 12.9L16.5 16.5" />
    </Svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2.5v1.6M10 15.9v1.6M17.5 10h-1.6M4.1 10H2.5M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1M15.3 15.3l-1.1-1.1M5.8 5.8L4.7 4.7" />
    </Svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M16.5 11.4A6.9 6.9 0 018.6 3.5a6.9 6.9 0 107.9 7.9z" />
    </Svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.5L6.5 10l5.5 5.5" />
    </Svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 4.5l5.5 5.5L8 15.5" />
    </Svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </Svg>
  )
}

/** Security note marker. A shield, drawn on the same grid as everything else. */
export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 2.75l5.75 2.2v4.4c0 3.4-2.35 6.4-5.75 7.4-3.4-1-5.75-4-5.75-7.4v-4.4z" />
      <path d="M7.7 10l1.7 1.7 3.2-3.4" />
    </Svg>
  )
}

/** Reusable asset marker — a page you take with you. */
export function AssetIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M11.5 2.75H6.25A1.5 1.5 0 004.75 4.25v11.5a1.5 1.5 0 001.5 1.5h7.5a1.5 1.5 0 001.5-1.5V6.75z" />
      <path d="M11.5 2.75v4h3.75" />
      <path d="M7.75 11h4.5M7.75 13.75h3" />
    </Svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="7.25" y="7.25" width="9" height="9" rx="1.5" />
      <path d="M12.75 4.75a1.5 1.5 0 00-1.5-1.5h-6a1.5 1.5 0 00-1.5 1.5v6a1.5 1.5 0 001.5 1.5" />
    </Svg>
  )
}

/** A lesson: pages with a spine, drawn open rather than as a stack. */
export function LessonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 5.5v10" />
      <path d="M10 5.5C8.8 4.6 7.4 4.2 5.5 4.2H3.5v10h2c1.9 0 3.3.4 4.5 1.3" />
      <path d="M10 5.5c1.2-.9 2.6-1.3 4.5-1.3h2v10h-2c-1.9 0-3.3.4-4.5 1.3" />
    </Svg>
  )
}

/** A tool: the terminal prompt, echoing the logo mark's chevron. */
export function ToolIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4" width="14" height="12" rx="2.5" />
      <path d="M6.75 8.5L9 10.25 6.75 12" />
      <path d="M10.75 12.5h2.5" />
    </Svg>
  )
}
