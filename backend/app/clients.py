from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends
from httpx2 import AsyncClient, AsyncHTTPTransport


async def http_client() -> AsyncIterator[AsyncClient]:
    # Retries cover failed connections only, not error responses.
    transport = AsyncHTTPTransport(retries=2)
    async with AsyncClient(
        transport=transport, timeout=10, follow_redirects=True
    ) as client:
        yield client


# One client shared by every request.
HttpClient = Annotated[AsyncClient, Depends(http_client, scope="lifespan")]
