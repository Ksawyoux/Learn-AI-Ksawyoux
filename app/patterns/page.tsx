import { getRegistry } from "@/lib/content/registry"

export const metadata = {
  title: "Patterns — Learn AI w-Ksawyoux",
  description:
    "A reference library of architectural solutions for agentic systems.",
}

/**
 * The library is real but unwritten. This route exists so the navigation does
 * not point at a 404, and it says plainly that nothing is here yet rather
 * than dressing an empty state up as a feature.
 */
export default function PatternsPage() {
  const registry = getRegistry()
  const patterns = Object.values(registry.patterns)

  if (patterns.length === 0) {
    return (
      <main className="curriculum">
        <header className="curriculum-head">
          <h1 className="section-title">Patterns</h1>
          <p className="section-lede">
            A reference library of architectural solutions — supervisor-worker,
            human-in-the-loop approval, guardrails, retrieval, and the rest — each with
            what it is for, how it fails, and when not to reach for it.
          </p>
        </header>

        <div className="empty">
          <p className="empty-line">Nothing here yet.</p>
          <p className="empty-body">
            The lessons came first because a pattern you cannot yet implement is
            trivia. This library opens once the curriculum has readers.
          </p>
          <a className="button button-primary" href="/learn">
            Read the curriculum instead
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="curriculum">
      <header className="curriculum-head">
        <h1 className="section-title">Patterns</h1>
        <p className="section-lede">
          {patterns.length} architectural solutions, each with its failure modes and the
          cases where it is the wrong choice.
        </p>
      </header>

      <ol className="lesson-grid">
        {patterns.map((pattern) => (
          <li key={pattern.frontmatter.pattern_id}>
            <a
              className="lesson-card"
              href={`/patterns/${pattern.frontmatter.pattern_id}`}
            >
              <h3 className="lesson-card-title">{pattern.frontmatter.name}</h3>
              <p className="lesson-card-summary">{pattern.frontmatter.summary}</p>
              <span className="lesson-card-meta">
                <span>{pattern.frontmatter.category}</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>{pattern.frontmatter.complexity}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </main>
  )
}
