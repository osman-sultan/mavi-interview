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
