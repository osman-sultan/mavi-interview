export type Pokemon = {
  id: number
  name: string
  types: string[]
  generation: number
  image: string
}

export type PokemonPage = {
  items: Pokemon[]
  page: number
  total_pages: number
  total: number
}

/** 25 becomes "#0025", the way the games print it. */
export function formatNumber(id: number) {
  return `#${String(id).padStart(4, "0")}`
}
