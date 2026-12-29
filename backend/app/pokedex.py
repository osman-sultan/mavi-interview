import asyncio
from collections import defaultdict
from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends
from httpx2 import AsyncClient
from pydantic import BaseModel

from app.clients import HttpClient
from app.names import display_name
from app.pokeapi import GenerationResource, ResourceList, TypeResource

API = "https://pokeapi.co/api/v2"
ARTWORK = (
    "https://raw.githubusercontent.com/PokeAPI/sprites/master"
    "/sprites/pokemon/other/official-artwork"
)
MAX_CALLS_AT_ONCE = 30


class Pokemon(BaseModel):
    id: int
    name: str
    types: list[str]
    generation: int
    image: str


class Pokedex:
    """Every Pokémon, loaded from PokéAPI on first use and then kept in memory."""

    def __init__(self, http: AsyncClient) -> None:
        self._http = http
        self._slots = asyncio.Semaphore(MAX_CALLS_AT_ONCE)
        self._loading = asyncio.Lock()
        self._pokemon: list[Pokemon] | None = None

    async def all(self) -> list[Pokemon]:
        # The lock makes simultaneous first requests share one load. If the load
        # fails, nothing is stored and the next request tries again.
        async with self._loading:
            if self._pokemon is None:
                self._pokemon = await self._load()
            return self._pokemon

    async def _load(self) -> list[Pokemon]:
        types, generations = await asyncio.gather(
            self._fetch_all("type", TypeResource),
            self._fetch_all("generation", GenerationResource),
        )

        types_by_id: dict[int, list[tuple[int, str]]] = defaultdict(list)
        for type_ in types:
            for member in type_.pokemon:
                types_by_id[member.pokemon.id].append((member.slot, type_.name))

        # Types also list alternate forms. Starting from species leaves them out.
        pokemon = [
            Pokemon(
                id=species.id,
                name=display_name(species.name),
                types=[name for _, name in sorted(types_by_id[species.id])],
                generation=generation.id,
                image=f"{ARTWORK}/{species.id}.png",
            )
            for generation in generations
            for species in generation.pokemon_species
        ]
        return sorted(pokemon, key=lambda p: p.id)

    async def _fetch_all[T: BaseModel](self, resource: str, model: type[T]) -> list[T]:
        """Fetches a resource's list, then every item on it."""
        listing = await self._fetch(f"{API}/{resource}?limit=1000", ResourceList)
        return await asyncio.gather(
            *(self._fetch(item.url, model) for item in listing.results)
        )

    async def _fetch[T: BaseModel](self, url: str, model: type[T]) -> T:
        async with self._slots:
            response = await self._http.get(url)
        response.raise_for_status()
        return model.model_validate(response.json())


async def pokedex(http: HttpClient) -> AsyncIterator[Pokedex]:
    yield Pokedex(http)


# One Pokédex shared by every request, so the list is only loaded once.
PokedexDep = Annotated[Pokedex, Depends(pokedex, scope="lifespan")]
