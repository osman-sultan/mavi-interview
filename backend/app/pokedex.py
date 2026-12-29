import asyncio
from collections import defaultdict
from collections.abc import AsyncIterator
from typing import Annotated, Literal

from fastapi import Depends
from httpx2 import AsyncClient
from pydantic import BaseModel, Field

from app.clients import HttpClient
from app.names import display_name, searchable
from app.pokeapi import (
    AbilityResource,
    EvolutionNode,
    EvolutionResource,
    GenerationResource,
    PokemonResource,
    ResourceList,
    TypeResource,
)

API = "https://pokeapi.co/api/v2"
# The same files PokéAPI links to on GitHub, from a CDN made for serving them.
ARTWORK = (
    "https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master"
    "/sprites/pokemon/other/official-artwork"
)
MAX_CALLS_AT_ONCE = 30

# "none" is a Pokémon that has no evolutions at all.
Stage = Literal["first", "second", "third", "none"]
STAGES: tuple[Stage, ...] = ("first", "second", "third")


class Pokemon(BaseModel):
    id: int
    name: str
    types: list[str]
    generation: int
    stage: Stage
    image: str


class Filters(BaseModel):
    search: str = Field(default="", max_length=50)
    type: str | None = None
    generation: int | None = None
    stage: Stage | None = None

    def match(self, pokemon: Pokemon) -> bool:
        return (
            self._matches_search(pokemon)
            and (self.type is None or self.type in pokemon.types)
            and (self.generation is None or self.generation == pokemon.generation)
            and (self.stage is None or self.stage == pokemon.stage)
        )

    def _matches_search(self, pokemon: Pokemon) -> bool:
        text = self.search.strip()
        if not text:
            return True
        wanted = searchable(text)
        if wanted.isdecimal():
            return int(wanted) == pokemon.id
        # Punctuation on its own finds nothing rather than everything.
        return bool(wanted) and wanted in searchable(pokemon.name)


class Ability(BaseModel):
    name: str
    hidden: bool


class Stat(BaseModel):
    name: str
    value: int


class PokemonDetails(BaseModel):
    height_m: float
    weight_kg: float
    abilities: list[Ability]
    stats: list[Stat]
    # One list per stage. Eevee's is [[Eevee], [Vaporeon, Jolteon, ...]].
    family: list[list[Pokemon]]


def stages_in(root: EvolutionNode) -> list[list[int]]:
    """The numbers of every Pokémon in one evolution family, one list per stage."""
    stages: list[list[int]] = []
    members = [root]
    while members:
        stages.append([member.species.id for member in members])
        members = [child for member in members for child in member.evolves_to]
    return stages


class Pokedex:
    """Every Pokémon, loaded from PokéAPI on first use and then kept in memory."""

    def __init__(self, http: AsyncClient) -> None:
        self._http = http
        self._slots = asyncio.Semaphore(MAX_CALLS_AT_ONCE)
        self._loading = asyncio.Lock()
        self._pokemon: list[Pokemon] | None = None
        self._families: dict[int, list[list[int]]] = {}

    async def all(self) -> list[Pokemon]:
        # The lock makes simultaneous first requests share one load. If the load
        # fails, nothing is stored and the next request tries again.
        async with self._loading:
            if self._pokemon is None:
                self._pokemon = await self._load()
            return self._pokemon

    async def details(self, id: int) -> PokemonDetails | None:
        """Fetched on demand, unlike the list. None if the number doesn't exist."""
        by_id = {pokemon.id: pokemon for pokemon in await self.all()}
        if id not in by_id:
            return None
        resource = await self._fetch(f"{API}/pokemon/{id}", PokemonResource)
        abilities = await asyncio.gather(
            *(
                self._fetch(entry.ability.url, AbilityResource)
                for entry in resource.abilities
            )
        )
        return PokemonDetails(
            height_m=resource.height / 10,
            weight_kg=resource.weight / 10,
            abilities=[
                Ability(name=ability.english_name, hidden=entry.is_hidden)
                for entry, ability in zip(resource.abilities, abilities, strict=True)
            ],
            stats=[
                Stat(name=entry.stat.name, value=entry.base_stat)
                for entry in resource.stats
            ],
            family=[[by_id[m] for m in stage] for stage in self._families[id]],
        )

    async def _load(self) -> list[Pokemon]:
        types, generations, families = await asyncio.gather(
            self._fetch_all("type", TypeResource),
            self._fetch_all("generation", GenerationResource),
            self._fetch_all("evolution-chain", EvolutionResource),
        )

        types_by_id: dict[int, list[tuple[int, str]]] = defaultdict(list)
        for type_ in types:
            for member in type_.pokemon:
                types_by_id[member.pokemon.id].append((member.slot, type_.name))

        stage_by_id: dict[int, Stage] = {}
        for family in families:
            stages = stages_in(family.chain)
            for index, members in enumerate(stages):
                for id in members:
                    stage_by_id[id] = "none" if len(stages) == 1 else STAGES[index]
                    self._families[id] = stages

        # Types also list alternate forms. Starting from species leaves them out.
        pokemon = [
            Pokemon(
                id=species.id,
                name=display_name(species.name),
                types=[name for _, name in sorted(types_by_id[species.id])],
                generation=generation.id,
                stage=stage_by_id[species.id],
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
