from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="MELO API", version="0.1.0")


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"


@app.get("/api/v1/health", tags=["System"])
def health() -> HealthResponse:
    """Confirm that the API process can answer requests."""
    return HealthResponse()
