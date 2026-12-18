"""
Database setup with SQLite for telemetry_service module to use
"""
import sqlite3
from datetime import datetime, timezone

"""
in-memory db, single process app expected
FastAPI runs a threadpool so need to set check_same_thread to False
"""
# keep time in UTC for consistency
sqlite3.register_adapter(datetime, lambda dt: dt.astimezone(timezone.utc).isoformat())
sqlite3.register_converter("TIMESTAMP", lambda val: datetime.fromisoformat(val.decode()))
telemetry_db = sqlite3.connect(":memory:", check_same_thread=False, detect_types=sqlite3.PARSE_COLNAMES)
telemetry_db.row_factory = sqlite3.Row
telemetry_db.execute("CREATE TABLE IF NOT EXISTS telemetry (id INTEGER PRIMARY KEY, satellite_id TEXT, timestamp TEXT, altitude REAL, velocity REAL, status TEXT)")

