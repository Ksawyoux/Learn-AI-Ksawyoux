const PATH_ROWS = [5, 8, 13, 12]

function LoadingPath({ rows }: { rows: number }) {
  return (
    <section className="curriculum-path">
      <header className="curriculum-path-head">
        <h2 className="skeleton curriculum-path-title curriculum-skeleton-path-title" />
        <span className="skeleton curriculum-path-meta curriculum-skeleton-path-meta" />
        <p className="skeleton curriculum-path-blurb curriculum-skeleton-path-blurb" />
      </header>

      <ol className="curriculum-lesson-list" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index}>
            <div className="curriculum-lesson">
              <span className="skeleton curriculum-skeleton-index" />
              <span className="skeleton curriculum-skeleton-lesson-title" />
              <span className="skeleton curriculum-skeleton-asset" />
              <span className="skeleton curriculum-skeleton-duration" />
              <span className="skeleton curriculum-skeleton-arrow" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Loading() {
  return (
    <main className="curriculum" role="status" aria-busy="true">
      <span className="sr-only">Loading curriculum</span>
      <div aria-hidden="true">
        <header className="curriculum-head">
          <h1 className="skeleton curriculum-title curriculum-skeleton-title" />
          <p className="section-lede skeleton curriculum-skeleton-lede" />
        </header>

        {PATH_ROWS.map((rows) => (
          <LoadingPath rows={rows} key={rows} />
        ))}
      </div>
    </main>
  )
}
