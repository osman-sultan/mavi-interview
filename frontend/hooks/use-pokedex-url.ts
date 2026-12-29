import { useSearchParams } from "next/navigation"
import { GENERATIONS, STAGES, TYPES } from "@/lib/pokemon"

const FILTERS = ["search", "type", "generation", "stage"] as const

export type Filters = Record<(typeof FILTERS)[number], string | null>

export const NO_FILTERS: Filters = {
  search: null,
  type: null,
  generation: null,
  stage: null,
}

/** The URL holds the filters and page, so a view can be reloaded or shared. */
export function usePokedexUrl() {
  const params = useSearchParams()

  // Values that don't exist, such as ?type=bogus, are ignored.
  const known = (name: string, options: string[]) => {
    const value = params.get(name)
    return value && options.includes(value) ? value : null
  }
  const filters: Filters = {
    search: params.get("search")?.trim().slice(0, 50) || null,
    type: known("type", TYPES),
    generation: known("generation", GENERATIONS),
    stage: known("stage", Object.keys(STAGES)),
  }
  const pageParam = params.get("page") ?? ""
  const page = /^[1-9]\d{0,5}$/.test(pageParam) ? Number(pageParam) : 1

  return { filters, page }
}

/** Filters and page as a query string, leaving out anything not set. */
export function toQuery(filters: Filters, page = 1) {
  const query = new URLSearchParams()
  for (const name of FILTERS) {
    const value = filters[name]
    if (value) query.set(name, value)
  }
  if (page > 1) query.set("page", String(page))
  return query.toString()
}

/**
 * Changes some filters and returns to page 1. Reads the address bar directly,
 * so a delayed search can't undo a filter picked in the meantime.
 */
export function changeFilters(
  changes: Partial<Filters>,
  history: "push" | "replace"
) {
  const query = new URLSearchParams(window.location.search)
  query.delete("page")
  for (const [name, value] of Object.entries(changes)) {
    if (value) query.set(name, value)
    else query.delete(name)
  }
  const url = query.size ? `/?${query}` : "/"
  if (history === "push") window.history.pushState(null, "", url)
  else window.history.replaceState(null, "", url)
}
