function LoadingRail() {
  return (
    <aside className="rail loading-rail">
      {Array.from({ length: 4 }, (_, group) => (
        <div className="loading-rail-group" key={group}>
          <span className="skeleton loading-rail-label" />
          {Array.from({ length: group === 0 ? 5 : 3 }, (_, item) => (
            <span className="skeleton loading-rail-item" key={item} />
          ))}
        </div>
      ))}
    </aside>
  )
}

export default function Loading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading lesson</span>
      <div className="shell" aria-hidden="true">
        <LoadingRail />

        <main className="lesson">
          <article className="lesson-body">
            <nav className="crumbs" aria-label="Breadcrumb">
              <span className="skeleton skeleton-crumb" />
              <span className="skeleton skeleton-crumb-short" />
            </nav>

            <header className="lesson-head">
              <h1 className="skeleton skeleton-title" />
              <p className="skeleton skeleton-summary" />
              <div className="skeleton skeleton-meta" />
            </header>

            <div className="prose">
              <p className="skeleton skeleton-prose-line" />
              <p className="skeleton skeleton-prose-line-medium" />
              <p className="skeleton skeleton-prose-line" />
              <p className="skeleton skeleton-prose-line-short" />
              <p className="skeleton skeleton-prose-line" />
            </div>

            <nav className="skeleton-foot" aria-label="Lesson navigation">
              <span className="skeleton skeleton-step" />
              <span className="skeleton skeleton-step" />
            </nav>
          </article>
        </main>

        <aside className="contents" aria-label="On this page">
          <div className="contents-inner">
            <span className="skeleton loading-contents-item" />
            <div className="contents-list">
              {Array.from({ length: 5 }, (_, index) => (
                <span className="skeleton loading-contents-item" key={index} />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
