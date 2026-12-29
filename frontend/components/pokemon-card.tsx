import Image from "next/image"
import { TypeBadge } from "@/components/type-badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber, type Pokemon } from "@/lib/pokemon"

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  return (
    <Card size="sm" className="h-full pt-0">
      <div
        className="flex justify-center p-4"
        style={{
          backgroundColor: `color-mix(in oklab, var(--type-${pokemon.types[0]}) 18%, transparent)`,
        }}
      >
        <Image
          src={pokemon.image}
          alt=""
          width={128}
          height={128}
          className="size-28 object-contain sm:size-32"
        />
      </div>
      <CardContent className="flex flex-col gap-2">
        <div>
          <p className="text-muted-foreground text-xs tabular-nums">
            {formatNumber(pokemon.id)}
          </p>
          <h2 className="truncate font-medium text-base">{pokemon.name}</h2>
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
