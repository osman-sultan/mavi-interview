import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from httpx2 import HTTPError
from pydantic import ValidationError

logger = logging.getLogger("uvicorn.error")

app = FastAPI(title="Interview app")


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
