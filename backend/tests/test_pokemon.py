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
    assert ids(body) == [1, 25, 29, 122, 128, 133, 134, 172]
    assert body["total"] == 8
    assert body["items"][0] == {
        "id": 1,
        "name": "Bulbasaur",
        "types": ["grass", "poison"],
        "generation": 1,
        "image": "https://raw.githubusercontent.com/PokeAPI/sprites/master"
        "/sprites/pokemon/other/official-artwork/1.png",
    }


def test_pages(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(main, "PAGE_SIZE", 3)
    assert ids(client.get("/api/pokemon?page=2").json()) == [122, 128, 133]
    last = client.get("/api/pokemon?page=99").json()
    assert (last["page"], last["total_pages"], ids(last)) == (3, 3, [134, 172])
    assert client.get("/api/pokemon?page=0").status_code == 422


def test_loads_once(client: TestClient, pokeapi: FakePokeApi):
    client.get("/api/pokemon")
    calls = len(pokeapi.calls)
    client.get("/api/pokemon?page=2")
    assert len(pokeapi.calls) == calls


def test_recovers_after_a_failed_load(client: TestClient, pokeapi: FakePokeApi):
    pokeapi.down = True
    assert client.get("/api/pokemon").status_code == 502
    pokeapi.down = False
    assert client.get("/api/pokemon").json()["total"] == 8


@pytest.mark.parametrize(
    ("api_name", "shown"),
    [
        ("pikachu", "Pikachu"),
        ("great-tusk", "Great Tusk"),
        ("mr-mime", "Mr. Mime"),
        ("ho-oh", "Ho-Oh"),
        ("nidoran-f", "Nidoran♀"),
    ],
)
def test_display_names(api_name: str, shown: str):
    assert display_name(api_name) == shown
