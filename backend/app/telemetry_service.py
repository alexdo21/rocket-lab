"""
Service module for business logic + connect to DB
"""

from app.models import CreateTelemetryRequest, Telemetry
from app.db import telemetry_db


def get_all_telemetry(satellite_id: str, status: str, sortBy: str, sortDir: str, page: int, page_size: int) -> tuple[list[Telemetry], int]:
    """
    if no satallite_id or status is passed in, then default is empty string return all telemetry
    """
    query_str = "SELECT id, satellite_id, timestamp, altitude, velocity, status FROM telemetry"
    # build the query parameters optional filters, do it in db
    conditions = []
    vals = {}
    if satellite_id:
        conditions.append("satellite_id = :satellite_id")
        vals["satellite_id"] = satellite_id
    if status:
        conditions.append("status = :status")
        vals["status"] = status

    query_str = "SELECT ... FROM ..."
    if conditions:
        query_str += " WHERE " + " AND ".join(conditions)
    query_str += " ORDER BY :sortBy :sortDir"
    vals["sortBy"] = sortBy
    vals["sortDir"] = sortDir
    if page and page_size:
        limit = page_size
        offset = (page - 1) * limit
        query_str += " LIMIT :limit OFFSET :offset"
        vals["limit"] = limit
        vals["offset"] = offset

    logging.info(f"Getting telemetry by query: {query_str}")
    cursor = telemetry_db.execute(query_str, vals)
    telemetry_list = [Telemetry.model_validate(dict(row)) for row in cursor.fetchall()]
    total = telemetry_db.execute("SELECT COUNT(*) FROM telemetry").fetchone()[0]
    return telemetry_list, total


def create_telemetry(create_telemetry_request: CreateTelemetryRequest) -> Telemetry | None:
    """
    return newly created Telemetry on success
    """
    with telemetry_db:
        cursor = telemetry_db.execute("INSERT INTO telemetry (satellite_id, timestamp, altitude, velocity, status) VALUES (:satellite_id, :timestamp, :altitude, :velocity, :status)", create_telemetry_request.model_dump())
    row = cursor.fetchone()
    return Telemetry(**dict(row)) if row is not None else None


def get_telemetry_by_id(id: int) -> Telemetry | None:
    cursor = telemetry_db.execute("SELECT id, satellite_id, timestamp, altitude, velocity, status FROM telemetry WHERE id = ?", (id,))
    row = cursor.fetchone()
    return Telemetry(**dict(row)) if row is not None else None


def delete_telemetry_by_id(id: int) -> bool:
    """
    return bool if deletion was sucessful or not (rowcount > 0)
    """
    with telemetry_db:
        cursor = telemetry_db.execute("DELETE FROM telemetry WHERE id = ?", (id,))
    return cursor.rowcount > 0 
 
