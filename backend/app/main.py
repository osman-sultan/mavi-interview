import logging
from math import ceil
from typing import Annotated

from fastapi import FastAPI, Query, Request
from fastapi.responses import JSONResponse
from httpx2 import HTTPError
from pydantic import BaseModel, ValidationError

from app.pokedex import PokedexDep, Pokemon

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


class PokemonPage(BaseModel):
    items: list[Pokemon]
    page: int
    total_pages: int
    total: int


@app.get("/api/pokemon")
async def list_pokemon(
    pokedex: PokedexDep, page: Annotated[int, Query(ge=1)] = 1
) -> PokemonPage:
    """One page of Pokémon. A page past the end returns the last page."""
    matches = await pokedex.all()
    total_pages = max(1, ceil(len(matches) / PAGE_SIZE))
    page = min(page, total_pages)
    start = (page - 1) * PAGE_SIZE
    return PokemonPage(
        items=matches[start : start + PAGE_SIZE],
        page=page,
        total_pages=total_pages,
        total=len(matches),
    )
