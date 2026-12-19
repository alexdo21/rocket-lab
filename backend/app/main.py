"""
Launchpoint for uvicorn app.main:app

Module for all controllers/endpoints
"""
import sqlite3
import logging

from fastapi import FastAPI, status, HTTPException, Query
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

import app.telemetry_service as ts
from app.models import CreateTelemetryRequest


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


app = FastAPI()

origins = [
    "http://localhost:5173", # vite frontend
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return "Healthy"


@app.get("/api/telemetry")
def get_all_telemetry(satelliteId: str = "", status: str = "", sortBy: str = "id", sortDir: str = "ASC", page: int = Query(1, ge=1), pageSize: int = Query(-1, ge=-1)):
    telemetry_list, total, satellite_ids = ts.get_all_telemetry(satelliteId, status, sortBy, sortDir, page, pageSize)
    return {
        "data": telemetry_list,
        "sortBy": sortBy,
        "sortDir": sortDir,
        "page": page,
        "pageSize": pageSize,
        "total": total, 
        "satelliteIds": satellite_ids,
    }


@app.post("/api/telemetry", status_code=status.HTTP_201_CREATED)
def post_telemetry(create_telemetry_request: CreateTelemetryRequest):
    # at this point, timestamp validation is already done
    new_telemetry = ts.create_telemetry(create_telemetry_request)
    return {"data": new_telemetry}


@app.get("/api/telemetry/{id}")
def get_telemetry(id: int):
    telemetry = ts.get_telemetry_by_id(id)
    if telemetry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return telemetry


@app.delete("/api/telemetry/{id}")
def delete_telemetry(id: int):
    is_delete_successful = ts.delete_telemetry_by_id(id)
    if not is_delete_successful:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return {"data": is_delete_successful}


@app.exception_handler(RequestValidationError)
async def validation_handler(request, exc):
    """
    let this handle all validation errors from JSON to request model controller endpoint surface
    """
    logger.info("Validation error")
    return JSONResponse(status_code=400, content={"error": [f"{e['loc'][-1]}: {e['msg']}" for e in exc.errors()]})
 

@app.exception_handler(sqlite3.IntegrityError)
async def integrity_error_handler(request, exc):
    """
    return generic 500 to client on db error
    """
    logger.info("DB error")
    return JSONResponse(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content={"error": "Internal server error"})


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": exc.detail})

