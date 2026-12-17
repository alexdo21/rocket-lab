"""
Database setup with SQLite for telemetry_service module to use
"""
import sqlite3


telemetry_db = sqlite3.connect(":memory:") # in-memory db, single process app expected
telemetry_db.execute(
        "CREATE TABLE telemetry (id INTEGER PRIMARY KEY, satellite_id TEXT, timestamp TEXT, altitude REAL, velocity REAL, status TEXT)")

