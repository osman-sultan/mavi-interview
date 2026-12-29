import { useQuery } from "@tanstack/react-query"
import { useRef } from "react"
import { Artwork } from "@/components/artwork"
import { EvolutionFamily } from "@/components/evolution-family"
import { TypeBadge } from "@/components/type-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { formatNumber, type Pokemon, type PokemonDetails } from "@/lib/pokemon"

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Special attack",
  "special-defense": "Special defense",
  speed: "Speed",
}
const HIGHEST_STAT = 255

type Props = {
  pokemon: Pokemon
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (pokemon: Pokemon) => void
}

export function PokemonDialog({
  pokemon,
  open,
  onOpenChange,
  onSelect,
}: Props) {
  const title = useRef<HTMLHeadingElement>(null)

  function select(member: Pokemon) {
    onSelect(member)
    // The clicked button is about to go. Moving focus also announces the name.
    title.current?.focus()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-lg">
        <div className="flex items-center gap-4">
          <Artwork
            key={pokemon.id}
            src={pokemon.image}
            className="size-28 shrink-0"
          />
          <div className="flex min-w-0 flex-col gap-2">
            <DialogDescription className="tabular-nums">
              {formatNumber(pokemon.id)} · Generation {pokemon.generation}
            </DialogDescription>
            <DialogTitle
              ref={title}
              tabIndex={-1}
              className="text-2xl outline-none"
            >
              {pokemon.name}
            </DialogTitle>
            <div className="flex flex-wrap gap-1">
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </div>
          </div>
        </div>
        <Details pokemon={pokemon} onSelect={select} />
      </DialogContent>
    </Dialog>
  )
}

function Details({
  pokemon,
  onSelect,
}: {
  pokemon: Pokemon
  onSelect: (pokemon: Pokemon) => void
}) {
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["pokemon-details", pokemon.id],
    queryFn: () => api<PokemonDetails>(`/pokemon/${pokemon.id}`),
  })

  if (data) {
    return (
      <>
        <dl className="grid grid-cols-2 gap-4">
          <Fact label="Height">{data.height_m}&nbsp;m</Fact>
          <Fact label="Weight">{data.weight_kg}&nbsp;kg</Fact>
          <Fact label="Abilities" className="col-span-2">
            {data.abilities
              .map(({ name, hidden }) => (hidden ? `${name} (hidden)` : name))
              .join(", ")}
          </Fact>
        </dl>
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">Base stats</h3>
          <dl className="flex flex-col gap-1.5">
            {data.stats.map((stat) => (
              <div
                key={stat.name}
                className="grid grid-cols-[7rem_2rem_1fr] items-center gap-2"
              >
                <dt className="text-muted-foreground">
                  {STAT_LABELS[stat.name] ?? stat.name}
                </dt>
                <dd className="text-right tabular-nums">{stat.value}</dd>
                <div
                  aria-hidden
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(stat.value / HIGHEST_STAT) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </section>
        <EvolutionFamily
          stages={data.family}
          currentId={pokemon.id}
          onSelect={onSelect}
        />
      </>
    )
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>{error.message}</p>
        <Button onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? "Trying again…" : "Try again"}
        </Button>
      </div>
    )
  }

  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Loading details…</span>
      <Skeleton className="h-24" />
      <Skeleton className="h-40" />
      <Skeleton className="h-32" />
    </div>
  )
}

function Fact({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
