export default function Loading() {
  return (
    <main className="adventure-page" role="status" aria-busy="true">
      <span className="sr-only">Loading adventure map</span>
      <div className="adventure-loading" aria-hidden="true">
        <div className="skeleton adventure-loading-title" />
        <div className="skeleton adventure-loading-copy" />
        <div className="skeleton adventure-loading-tabs" />
        <div className="adventure-loading-stage">
          <div className="skeleton adventure-loading-map" />
          <div className="skeleton adventure-loading-panel" />
        </div>
      </div>
    </main>
  )
}
