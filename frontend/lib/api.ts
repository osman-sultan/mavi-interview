/** Calls the FastAPI backend. Throws with a message that is safe to show. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init).catch(() => {
    throw new Error("Couldn't reach the server. Check your connection.")
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(
      typeof body?.detail === "string"
        ? body.detail
        : "Something went wrong. Try again."
    )
  }
  return response.json()
}
