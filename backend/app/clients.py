from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends
from httpx2 import AsyncClient


async def http_client() -> AsyncIterator[AsyncClient]:
    async with AsyncClient(timeout=10, follow_redirects=True) as client:
        yield client


# One client shared by every request.
HttpClient = Annotated[AsyncClient, Depends(http_client, scope="lifespan")]
