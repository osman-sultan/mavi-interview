"use client"

import { MagnifyingGlassIcon, WarningCircleIcon } from "@phosphor-icons/react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { FilterBar } from "@/components/filter-bar"
import { Pagination } from "@/components/pagination"
import { PokemonCard, PokemonCardSkeleton } from "@/components/pokemon-card"
import { PokemonDialog } from "@/components/pokemon-dialog"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { type Filters, toQuery, usePokedexUrl } from "@/hooks/use-pokedex-url"
import { api } from "@/lib/api"
import type { Pokemon, PokemonPage } from "@/lib/pokemon"
import { cn } from "@/lib/utils"

const GRID = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
const SKELETONS = Array.from({ length: 24 }, (_, index) => `skeleton-${index}`)

export function Pokedex() {
  const { filters, page } = usePokedexUrl()
  // Kept after closing, so the dialog doesn't go blank while it fades out.
  const [selected, setSelected] = useState<Pokemon | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  function open(pokemon: Pokemon) {
    setSelected(pokemon)
    setIsOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <FilterBar filters={filters} />
      <Results filters={filters} page={page} onOpen={open} />
      {selected && (
        <PokemonDialog
          pokemon={selected}
          open={isOpen}
          onOpenChange={setIsOpen}
          onSelect={setSelected}
        />
      )}
    </div>
  )
}

type ResultsProps = {
  filters: Filters
  page: number
  onOpen: (pokemon: Pokemon) => void
}

function Results({ filters, page, onOpen }: ResultsProps) {
  const query = toQuery(filters, page)
  const { data, error, isPlaceholderData, isFetching, refetch } = useQuery({
    queryKey: ["pokemon", query],
    queryFn: () => api<PokemonPage>(`/pokemon?${query}`),
    placeholderData: keepPreviousData,
  })

  if (data) {
    return (
      <div className="flex flex-col gap-6">
        <p aria-live="polite" className="text-muted-foreground text-sm">
          {data.total.toLocaleString("en")} Pokémon
        </p>
        {data.total === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MagnifyingGlassIcon />
              </EmptyMedia>
              <EmptyTitle>No Pokémon found</EmptyTitle>
              <EmptyDescription>
                Check the spelling, or remove a filter.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        <ul
          aria-busy={isPlaceholderData}
          className={cn(
            GRID,
            "transition-opacity",
            isPlaceholderData && "opacity-50"
          )}
        >
          {data.items.map((pokemon) => (
            <li key={pokemon.id}>
              <PokemonCard pokemon={pokemon} onOpen={() => onOpen(pokemon)} />
            </li>
          ))}
        </ul>
        {data.total_pages > 1 && (
          <Pagination
            // The requested page, not the one still on screen while it loads.
            page={Math.min(page, data.total_pages)}
            totalPages={data.total_pages}
            hrefFor={(target) => `/?${toQuery(filters, target)}`}
          />
        )}
      </div>
    )
  }

  if (error) {
    return (
      <Empty role="alert">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <WarningCircleIcon />
          </EmptyMedia>
          <EmptyTitle>Couldn't load Pokémon</EmptyTitle>
          <EmptyDescription>{error.message}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? "Trying again…" : "Try again"}
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return <ResultsSkeleton />
}

export function PokedexSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-28 lg:h-8" />
      <ResultsSkeleton />
    </div>
  )
}

function ResultsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <p role="status" className="text-muted-foreground text-sm">
        Loading Pokémon…
      </p>
      <div aria-hidden className={GRID}>
        {SKELETONS.map((key) => (
          <PokemonCardSkeleton key={key} />
        ))}
      </div>
    </div>
  )
}
