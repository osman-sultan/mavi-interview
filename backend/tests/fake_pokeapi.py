"""A small PokéAPI with a handful of Pokémon, for tests."""

from httpx2 import Request, Response

API = "https://pokeapi.co/api/v2"

TYPES = {
    "poison": [(1, 2), (29, 1)],
    "grass": [(1, 1)],
    "electric": [(25, 1), (172, 1), (10080, 1)],
    "psychic": [(122, 1)],
    "fairy": [(122, 2)],
    "normal": [(128, 1), (133, 1)],
    "water": [(134, 1)],
    "stellar": [],
}
GENERATIONS = {
    1: {
        1: "bulbasaur",
        25: "pikachu",
        29: "nidoran-f",
        122: "mr-mime",
        128: "tauros",
        133: "eevee",
        134: "vaporeon",
    },
    2: {172: "pichu"},
}


def link(resource: str, id: int, name: str = "") -> dict[str, str]:
    return {"name": name, "url": f"{API}/{resource}/{id}/"}


def build_responses() -> dict[str, dict]:
    responses: dict[str, dict] = {
        "type": {"results": [link("type", n) for n in range(1, len(TYPES) + 1)]},
        "generation": {"results": [link("generation", n) for n in GENERATIONS]},
    }
    for n, (name, members) in enumerate(TYPES.items(), start=1):
        responses[f"type/{n}"] = {
            "name": name,
            "pokemon": [
                {"slot": slot, "pokemon": link("pokemon", id)} for id, slot in members
            ],
        }
    for n, species in GENERATIONS.items():
        responses[f"generation/{n}"] = {
            "id": n,
            "pokemon_species": [
                link("pokemon-species", id, name) for id, name in species.items()
            ],
        }
    return responses


class FakePokeApi:
    def __init__(self) -> None:
        self.responses = build_responses()
        self.calls: list[str] = []
        self.down = False

    def __call__(self, request: Request) -> Response:
        path = request.url.path.removeprefix("/api/v2/").strip("/")
        self.calls.append(path)
        if self.down:
            return Response(500)
        if path not in self.responses:
            return Response(404)
        return Response(200, json=self.responses[path])
