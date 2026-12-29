from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from httpx2 import AsyncClient, MockTransport

from app import main
from app.clients import http_client
from app.main import app
from app.names import display_name
from tests.fake_pokeapi import FakePokeApi


@pytest.fixture
def pokeapi() -> FakePokeApi:
    return FakePokeApi()


@pytest.fixture
def client(pokeapi: FakePokeApi) -> Iterator[TestClient]:
    async def fake_client():
        async with AsyncClient(transport=MockTransport(pokeapi)) as http:
            yield http

    app.dependency_overrides[http_client] = fake_client
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()


def ids(body: dict) -> list[int]:
    return [pokemon["id"] for pokemon in body["items"]]


def test_lists_pokemon_in_number_order_without_alternate_forms(client: TestClient):
    body = client.get("/api/pokemon").json()
    assert ids(body) == [1, 25, 26, 29, 122, 128, 133, 134, 172]
    assert body["total"] == 9
    assert body["items"][0] == {
        "id": 1,
        "name": "Bulbasaur",
        "types": ["grass", "poison"],
        "generation": 1,
        "stage": "none",
        "image": "https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master"
        "/sprites/pokemon/other/official-artwork/1.png",
    }


def test_pages(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(main, "PAGE_SIZE", 3)
    assert ids(client.get("/api/pokemon?page=2").json()) == [29, 122, 128]
    last = client.get("/api/pokemon?page=99").json()
    assert (last["page"], last["total_pages"], ids(last)) == (3, 3, [133, 134, 172])
    assert client.get("/api/pokemon?page=0").status_code == 422


@pytest.mark.parametrize(
    ("query", "expected"),
    [
        ({"search": "CHU"}, [25, 26, 172]),
        ({"search": "mr mime"}, [122]),
        ({"search": "Mr. Mime"}, [122]),
        ({"search": "25"}, [25]),
        ({"search": "#0025"}, [25]),
        ({"search": "# 25"}, [25]),
        ({"search": "nidoran♀"}, [29]),
        ({"search": "nidoran♂"}, []),
        ({"search": "  "}, [1, 25, 26, 29, 122, 128, 133, 134, 172]),
        ({"search": "?!"}, []),
        ({"search": "agumon"}, []),
        ({"type": "poison"}, [1, 29]),
        ({"generation": 2}, [172]),
        ({"stage": "first"}, [133, 172]),
        ({"stage": "second"}, [25, 134]),
        ({"stage": "third"}, [26]),
        ({"stage": "none"}, [1, 29, 122, 128]),
        ({"search": "chu", "generation": 1, "stage": "second"}, [25]),
    ],
)
def test_search_and_filters(client: TestClient, query: dict, expected: list[int]):
    body = client.get("/api/pokemon", params=query).json()
    assert ids(body) == expected
    assert body["total"] == len(expected)


def test_no_results_is_one_empty_page(client: TestClient):
    body = client.get("/api/pokemon?search=agumon&page=4").json()
    assert body == {"items": [], "page": 1, "total_pages": 1, "total": 0}


def test_details(client: TestClient):
    body = client.get("/api/pokemon/25").json()
    family = body.pop("family")
    assert body == {
        "height_m": 0.4,
        "weight_kg": 6.0,
        "abilities": [
            {"name": "Static", "hidden": False},
            {"name": "Lightning Rod", "hidden": True},
        ],
        "stats": [{"name": "hp", "value": 35}],
    }
    assert [[p["name"] for p in stage] for stage in family] == [
        ["Pichu"],
        ["Pikachu"],
        ["Raichu"],
    ]


def test_details_when_pokeapi_fails(client: TestClient, pokeapi: FakePokeApi):
    client.get("/api/pokemon")
    pokeapi.down = True
    assert client.get("/api/pokemon/25").status_code == 502


def test_details_of_a_missing_pokemon(client: TestClient):
    # 10080 is a real PokéAPI number, but an alternate form we leave out.
    assert client.get("/api/pokemon/10080").status_code == 404


def test_loads_once(client: TestClient, pokeapi: FakePokeApi):
    client.get("/api/pokemon")
    calls = len(pokeapi.calls)
    client.get("/api/pokemon?page=2")
    assert len(pokeapi.calls) == calls


def test_recovers_after_a_failed_load(client: TestClient, pokeapi: FakePokeApi):
    pokeapi.down = True
    assert client.get("/api/pokemon").status_code == 502
    pokeapi.down = False
    assert client.get("/api/pokemon").json()["total"] == 9


@pytest.mark.parametrize(
    ("api_name", "shown"),
    [
        ("pikachu", "Pikachu"),
        ("great-tusk", "Great Tusk"),
        ("mr-mime", "Mr. Mime"),
        ("ho-oh", "Ho-Oh"),
        ("nidoran-f", "Nidoran♀"),
        ("flabebe", "Flabébé"),
    ],
)
def test_display_names(api_name: str, shown: str):
    assert display_name(api_name) == shown
