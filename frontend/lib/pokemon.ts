export const TYPES = [
  "normal",
  "fire",
  "water",
  "grass",
  "electric",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
]

export const GENERATIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]

export const STAGES = {
  first: "First stage",
  second: "Second stage",
  third: "Third stage",
  none: "Does not evolve",
}

export type Stage = keyof typeof STAGES

export type Pokemon = {
  id: number
  name: string
  types: string[]
  generation: number
  stage: Stage
  image: string
}

export type PokemonDetails = {
  height_m: number
  weight_kg: number
  abilities: { name: string; hidden: boolean }[]
  stats: { name: string; value: number }[]
  /** One list per evolution stage. */
  family: Pokemon[][]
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
