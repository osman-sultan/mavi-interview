"""The parts of PokéAPI's responses that we use."""

from pydantic import BaseModel


class Link(BaseModel):
    """How PokéAPI points at something else: its name and URL."""

    name: str
    url: str

    @property
    def id(self) -> int:
        return int(self.url.rstrip("/").split("/")[-1])


class UnnamedLink(BaseModel):
    url: str


class ResourceList(BaseModel):
    results: list[UnnamedLink]


class TypeMember(BaseModel):
    slot: int
    pokemon: Link


class TypeResource(BaseModel):
    name: str
    pokemon: list[TypeMember]


class GenerationResource(BaseModel):
    id: int
    pokemon_species: list[Link]


class EvolutionNode(BaseModel):
    """A Pokémon and everything it evolves into, as a tree."""

    species: Link
    evolves_to: list[EvolutionNode]


class EvolutionResource(BaseModel):
    chain: EvolutionNode


class StatEntry(BaseModel):
    base_stat: int
    stat: Link


class AbilityEntry(BaseModel):
    ability: Link
    is_hidden: bool


class TranslatedName(BaseModel):
    name: str
    language: Link


class AbilityResource(BaseModel):
    name: str
    names: list[TranslatedName]

    @property
    def english_name(self) -> str:
        return next((n.name for n in self.names if n.language.name == "en"), self.name)


class PokemonResource(BaseModel):
    height: int  # In tenths of a metre.
    weight: int  # In tenths of a kilogram.
    stats: list[StatEntry]
    abilities: list[AbilityEntry]
