"use client"

import { WarningCircleIcon } from "@phosphor-icons/react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useSearchParams } from "next/navigation"
import { Pagination } from "@/components/pagination"
import { PokemonCard, PokemonCardSkeleton } from "@/components/pokemon-card"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { api } from "@/lib/api"
import type { PokemonPage } from "@/lib/pokemon"
import { cn } from "@/lib/utils"

const GRID = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
const SKELETONS = Array.from({ length: 24 }, (_, index) => `skeleton-${index}`)

/** Anything in the URL that isn't a page number counts as page 1. */
function readPage(value: string | null) {
  return value && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1
}

export function Pokedex() {
  const page = readPage(useSearchParams().get("page"))
  const { data, error, isPlaceholderData, isFetching, refetch } = useQuery({
    queryKey: ["pokemon", page],
    queryFn: () => api<PokemonPage>(`/pokemon?page=${page}`),
    placeholderData: keepPreviousData,
  })

  if (data) {
    return (
      <div className="flex flex-col gap-6">
        <p aria-live="polite" className="text-muted-foreground text-sm">
          {data.total.toLocaleString("en")} Pokémon
        </p>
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
              <PokemonCard pokemon={pokemon} />
            </li>
          ))}
        </ul>
        <Pagination
          // The requested page, not the one still on screen while it loads.
          page={Math.min(page, data.total_pages)}
          totalPages={data.total_pages}
          hrefFor={(target) => (target === 1 ? "/" : `/?page=${target}`)}
        />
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

  return <PokedexSkeleton />
}

export function PokedexSkeleton() {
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
