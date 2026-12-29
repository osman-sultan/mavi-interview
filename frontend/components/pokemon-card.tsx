import { Artwork } from "@/components/artwork"
import { TypeBadge } from "@/components/type-badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber, type Pokemon } from "@/lib/pokemon"

type Props = {
  pokemon: Pokemon
  onOpen: () => void
}

export function PokemonCard({ pokemon, onOpen }: Props) {
  return (
    <Card
      size="sm"
      className="relative h-full pt-0 transition-shadow hover:shadow-md has-focus-visible:ring-3 has-focus-visible:ring-ring"
    >
      <div
        className="flex justify-center p-4"
        style={{
          backgroundColor: `color-mix(in oklab, var(--type-${pokemon.types[0]}) 18%, transparent)`,
        }}
      >
        <Artwork src={pokemon.image} className="size-28 sm:size-32" />
      </div>
      <CardContent className="flex flex-col gap-2">
        <div>
          <p className="text-muted-foreground text-xs tabular-nums">
            {formatNumber(pokemon.id)}
          </p>
          <h2 className="truncate font-medium text-base">
            {/* The button stretches over the whole card. */}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={onOpen}
              className="outline-none after:absolute after:inset-0"
            >
              {pokemon.name}
            </button>
          </h2>
        </div>
        <div className="flex flex-wrap gap-1">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function PokemonCardSkeleton() {
  return <Skeleton className="h-64" />
}
