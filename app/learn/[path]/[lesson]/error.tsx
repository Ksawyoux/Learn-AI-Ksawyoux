"use client"

import { useEffect } from "react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Learn It lesson error", error)
  }, [error])

  return (
    <main className="empty">
      <h1 className="empty-line">This lesson stopped rendering.</h1>
      <p className="empty-body">Reset the lesson to try again.</p>
      <button className="button button-primary" type="button" onClick={reset}>
        Reset lesson
      </button>
    </main>
  )
}
