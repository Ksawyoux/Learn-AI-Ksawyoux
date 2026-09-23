/**
 * Where the learner was in the collection when they opened an item, so Back
 * to inventory can return them to the same filters and scroll position.
 * Session storage only: this is navigation state, not something to keep.
 */
const RETURN_KEY = "learn-ai:inventory:return"

type ReturnState = { search: string; scrollY: number; restore?: boolean }

function read(): ReturnState | null {
  try {
    const raw = window.sessionStorage.getItem(RETURN_KEY)
    if (!raw) return null
    const value = JSON.parse(raw) as Partial<ReturnState>
    if (typeof value.search !== "string" || typeof value.scrollY !== "number") return null
    return { search: value.search, scrollY: value.scrollY, restore: value.restore === true }
  } catch {
    return null
  }
}

function write(state: ReturnState): void {
  try {
    window.sessionStorage.setItem(RETURN_KEY, JSON.stringify(state))
  } catch {
    /* Without session storage, Back to inventory opens the unfiltered list. */
  }
}

export function rememberReturn(search: string): void {
  write({ search: search.startsWith("?") || search === "" ? search : `?${search}`, scrollY: window.scrollY })
}

/** The inventory URL to go back to, with the filters that were active. */
export function returnHref(): string {
  return `/inventory${read()?.search ?? ""}`
}

export function markRestore(): void {
  const state = read()
  if (state) write({ ...state, restore: true })
}

/** The scroll position to restore, once, when arriving by Back to inventory. */
export function takeRestoreScroll(): number | null {
  const state = read()
  if (!state?.restore) return null
  write({ ...state, restore: false })
  return state.scrollY
}
