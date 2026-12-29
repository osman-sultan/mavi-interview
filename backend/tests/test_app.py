import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx2 import AsyncClient, HTTPError, MockTransport, Response
from pydantic import BaseModel, ValidationError

from app.clients import HttpClient, http_client
from app.main import app, outside_api_failed


def test_health():
    with TestClient(app) as client:
        assert client.get("/api/health").json() == {"status": "ok"}


class Place(BaseModel):
    name: str


@pytest.mark.parametrize(
    ("upstream", "status"),
    [
        (Response(200, json={"name": "Toronto"}), 200),
        (Response(500), 502),
        (Response(200, json={"unexpected": True}), 502),
    ],
)
def test_outside_api_failures_become_502(upstream: Response, status: int):
    """Also the example to copy for faking an outside API."""
    test_app = FastAPI()
    test_app.add_exception_handler(HTTPError, outside_api_failed)
    test_app.add_exception_handler(ValidationError, outside_api_failed)

    @test_app.get("/place")
    async def place(http: HttpClient) -> Place:
        response = await http.get("https://example.com/place")
        response.raise_for_status()
        return Place.model_validate(response.json())

    async def fake_client():
        async with AsyncClient(transport=MockTransport(lambda _: upstream)) as client:
            yield client

    test_app.dependency_overrides[http_client] = fake_client
    with TestClient(test_app) as client:
        assert client.get("/place").status_code == status
