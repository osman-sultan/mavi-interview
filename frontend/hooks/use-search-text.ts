import { useEffect, useRef, useState } from "react"

const DELAY_MS = 250

/**
 * Text for a search box that calls `onSearch` once typing pauses. When the
 * search changes elsewhere, such as with the Back button, the text follows.
 */
export function useSearchText(
  search: string,
  onSearch: (search: string) => void
) {
  const [text, setText] = useState(search)
  const lastSent = useRef(search)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    if (search === lastSent.current) return
    clearTimeout(timer.current)
    lastSent.current = search
    setText(search)
  }, [search])

  useEffect(() => () => clearTimeout(timer.current), [])

  function type(next: string) {
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      lastSent.current = next.trim()
      onSearch(next.trim())
    }, DELAY_MS)
  }

  /** Empties the box and drops a search that is still waiting. */
  function reset() {
    clearTimeout(timer.current)
    lastSent.current = ""
    setText("")
  }

  return { text, type, reset }
}
