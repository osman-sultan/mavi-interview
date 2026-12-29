import logging
from math import ceil
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import JSONResponse
from httpx2 import HTTPError
from pydantic import BaseModel, Field, ValidationError

from app.pokedex import Filters, PokedexDep, Pokemon, PokemonDetails

logger = logging.getLogger("uvicorn.error")

PAGE_SIZE = 24

app = FastAPI(title="Pokédex")


@app.exception_handler(HTTPError)
@app.exception_handler(ValidationError)
async def outside_api_failed(request: Request, error: Exception) -> JSONResponse:
    """An outside API was down, returned an error, or sent data we did not expect."""
    logger.error("Outside API failed on %s: %r", request.url.path, error)
    return JSONResponse(
        status_code=502,
        content={"detail": "The data source is not responding properly. Try again."},
    )


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


class PokemonQuery(Filters):
    page: int = Field(default=1, ge=1)


class PokemonPage(BaseModel):
    items: list[Pokemon]
    page: int
    total_pages: int
    total: int


@app.get("/api/pokemon")
async def list_pokemon(
    pokedex: PokedexDep, query: Annotated[PokemonQuery, Query()]
) -> PokemonPage:
    """One page of the Pokémon that match every filter. A page past the end returns the last page."""
    matches = [pokemon for pokemon in await pokedex.all() if query.match(pokemon)]
    total_pages = max(1, ceil(len(matches) / PAGE_SIZE))
    page = min(query.page, total_pages)
    start = (page - 1) * PAGE_SIZE
    return PokemonPage(
        items=matches[start : start + PAGE_SIZE],
        page=page,
        total_pages=total_pages,
        total=len(matches),
    )


@app.get("/api/pokemon/{id}")
async def get_pokemon(id: int, pokedex: PokedexDep) -> PokemonDetails:
    details = await pokedex.details(id)
    if details is None:
        raise HTTPException(404, "There is no Pokémon with that number.")
    return details
