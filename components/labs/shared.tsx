import type { ReactNode } from "react"

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function StatTiles({
  items,
}: {
  items: Array<{ label: string; value: string; foot?: string; emphasis?: boolean }>
}) {
  return (
    <div className="stat-row">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <span className="stat-key">{item.label}</span>
          <span className="stat-value" data-emphasis={item.emphasis ? "true" : undefined}>{item.value}</span>
          {item.foot ? <span className="stat-foot">{item.foot}</span> : null}
        </div>
      ))}
    </div>
  )
}

export function ScoreBar({ label, value, max = 1, note, testId }: { label: string; value: number; max?: number; note?: ReactNode; testId?: string }) {
  const scale = Math.min(1, Math.max(0, max === 0 ? 0 : value / max))
  return (
    <div className="lab-score-row">
      <div className="lab-score-head">
        <span>{label}</span>
        <span className="lab-score-value" data-testid={testId}>{note ?? value.toFixed(3)}</span>
      </div>
      <div className="rank-bar" aria-hidden="true">
        <span className="lab-score-fill" style={{ transform: `scaleX(${scale})` }} />
      </div>
    </div>
  )
}

export function Slider({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
  display,
}: {
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  display?: string
}) {
  return (
    <div className="slider-row">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <span className="slider-value">{display ?? value}</span>
    </div>
  )
}

export function LabNote({ children }: { children: ReactNode }) {
  return <p className="lab-note">{children}</p>
}
