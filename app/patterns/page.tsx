import { ToolkitGrid } from "@/components/patterns/ToolkitGrid"
import { TOOLKIT } from "@/lib/toolkit"

export const metadata = {
  title: "Toolkit — Learn It",
  description:
    "The plugins and skills in daily use — what each one is for, and how to install it.",
}

export default function PatternsPage() {
  return (
    <main className="curriculum">
      <header className="curriculum-head">
        <h1 className="section-title">The toolkit</h1>
        <p className="section-lede">
          {TOOLKIT.length} plugins and skills in daily use. Each card opens what the
          tool is for, what it gets reached for, and the exact commands to install it.
          Descriptions are the plugins&rsquo; own; the reasoning is not.
        </p>
      </header>

      <ToolkitGrid />
    </main>
  )
}
