from datetime import datetime, timezone, timedelta
import pytest
from app.db import telemetry_db


"""
Test happy path endpoints
"""
def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == "Healthy"


def test_post_telemetry(client):
    now_date = str(datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"))
    response = client.post("/api/telemetry", json={
        "satelliteId": "s1",
        "timestamp": now_date,
        "altitude": 100.0,
        "velocity": 15.0,
        "status": "healthy",
    })
    assert response.status_code == 201
    assert response.json() == {"data": {
        "id": 1,
        "satelliteId": "s1",
        "timestamp": now_date,
        "altitude": 100.0,
        "velocity": 15.0,
        "status": "healthy",
    }}


def test_post_telemetry_many(client):
    for i in range(1, 5):
        now_date = str(datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"))
        response = client.post("/api/telemetry", json={
            "satelliteId": "s1",
            "timestamp": now_date,
            "altitude": 100.0,
            "velocity": 15.0,
            "status": "healthy",
        })
        assert response.status_code == 201
        assert response.json() == {"data": {
            "id": i + 1,
            "satelliteId": "s1",
            "timestamp": now_date,
            "altitude": 100.0,
            "velocity": 15.0,
            "status": "healthy",
        }}


def test_get_all_telemetry(client):
    response = client.get("/api/telemetry")
    assert response.status_code == 200
    body = response.json()
    assert len(body["data"]) == 5
    assert body["total"] == 5
    assert body["page"] == 1
    assert body["pageSize"] == -1


def test_delete_one_not_exist(client):
    response = client.delete("/api/telemetry/10")
    assert response.status_code == 404
    assert response.json() == {"error": "Not found"}


def test_delete_one_telemetry(client):
    response = client.delete("/api/telemetry/1")
    assert response.status_code == 200
    assert response.json() == {"data": True}


def test_get_one_telemetry(client):
    response = client.get("/api/telemetry/5")
    assert response.status_code == 200
    body = response.json()
    assert body["id"] == 5


def test_get_one_not_exist(client):
    response = client.get("/api/telemetry/10")
    assert response.status_code == 404
    assert response.json() == {"error": "Not found"}

"""
Test validation
"""
def test_timestamp_validation(client):
    response = client.post("/api/telemetry", json={
        "satelliteId": "s1",
        "timestamp": "not a timestamp",
        "altitude": 100.0,
        "velocity": 15.0,
        "status": "healthy",
    })
    assert response.status_code == 400
    assert response.json() == {"error": ["timestamp: Input should be a valid datetime or date, invalid character in year"]}


def test_altitude_validation(client):
    now_date = str(datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"))
    response = client.post("/api/telemetry", json={
        "satelliteId": "s1",
        "timestamp": now_date,
        "altitude": -100.0,
        "velocity": 15.0,
        "status": "healthy",
    })
    assert response.status_code == 400
    assert response.json() == {"error": ["altitude: Input should be greater than or equal to 0"]}


def test_velocity_validation(client):
    now_date = str(datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"))
    response = client.post("/api/telemetry", json={
        "satelliteId": "s1",
        "timestamp": now_date,
        "altitude": 100.0,
        "velocity": -15.0,
        "status": "healthy",
    })
    assert response.status_code == 400
    assert response.json() == {"error": ["velocity: Input should be greater than or equal to 0"]}


"""
Test sorting and pagination
"""
class TestSortingAndPagination:
    def _payload(self, satellite_id="s1", timestamp=None, altitude=0.0, velocity=0.0, status="healthy"):
        now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        return {
            "satelliteId": satellite_id,
            "timestamp": timestamp or now,
            "altitude": altitude,
            "velocity": velocity,
            "status": status,
        }

    @pytest.fixture(autouse=True)
    def clear_db_once_per_class(self):
        telemetry_db.execute("DELETE FROM telemetry")
        telemetry_db.commit()
        yield

    def test_sort_by_id(self, client):
        for sid in ("s1", "s2", "s3"):
            client.post("/api/telemetry", json=self._payload(sid))

        response = client.get("/api/telemetry", params={"sortBy": "id", "sortDir": "DESC"})
        assert response.status_code == 200
        ids = [item["id"] for item in response.json()["data"]]
        assert ids == [3, 2, 1]

        response = client.get("/api/telemetry", params={"sortBy": "id", "sortDir": "ASC"})
        ids = [item["id"] for item in response.json()["data"]]
        assert ids == [1, 2, 3]

    def test_sort_by_timestamp(self, client):
        base = datetime.now(timezone.utc)
        for i, sid in enumerate(("s1", "s2", "s3")):
            ts = (base + timedelta(seconds=i)).isoformat().replace("+00:00", "Z")
            client.post("/api/telemetry", json=self._payload(sid, timestamp=ts))

        response = client.get("/api/telemetry", params={"sortBy": "timestamp", "sortDir": "DESC"})
        timestamps = [item["timestamp"] for item in response.json()["data"]]
        assert timestamps == sorted(timestamps, reverse=True)

        response = client.get("/api/telemetry", params={"sortBy": "timestamp", "sortDir": "ASC"})
        timestamps = [item["timestamp"] for item in response.json()["data"]]
        assert timestamps == sorted(timestamps)

    def test_sort_by_altitude(self, client):
        for sid, alt in (("s1", 30.0), ("s2", 10.0), ("s3", 20.0)):
            client.post("/api/telemetry", json=self._payload(sid, altitude=alt))

        response = client.get("/api/telemetry", params={"sortBy": "altitude", "sortDir": "ASC"})
        alts = [item["altitude"] for item in response.json()["data"]]
        assert alts == [10.0, 20.0, 30.0]

        response = client.get("/api/telemetry", params={"sortBy": "altitude", "sortDir": "DESC"})
        alts = [item["altitude"] for item in response.json()["data"]]
        assert alts == [30.0, 20.0, 10.0]

    def test_sort_by_velocity(self, client):
        for sid, vel in (("s1", 5.0), ("s2", 15.0), ("s3", 10.0)):
            client.post("/api/telemetry", json=self._payload(sid, velocity=vel))

        response = client.get("/api/telemetry", params={"sortBy": "velocity", "sortDir": "ASC"})
        vels = [item["velocity"] for item in response.json()["data"]]
        assert vels == [5.0, 10.0, 15.0]

        response = client.get("/api/telemetry", params={"sortBy": "velocity", "sortDir": "DESC"})
        vels = [item["velocity"] for item in response.json()["data"]]
        assert vels == [15.0, 10.0, 5.0]

    def test_pagination(self, client):
        for i in range(25):
            client.post("/api/telemetry", json=self._payload(f"s{i}"))

        response = client.get("/api/telemetry", params={"page": 1, "pageSize": 10})
        body = response.json()
        assert len(body["data"]) == 10
        assert body["total"] == 25
        assert body["page"] == 1
        assert body["pageSize"] == 10

        response = client.get("/api/telemetry", params={"page": 3, "pageSize": 10})
        assert len(response.json()["data"]) == 5

        response = client.get("/api/telemetry", params={"page": 4, "pageSize": 10})
        assert response.json()["data"] == []

    def test_pagination_no_page_size_returns_all(self, client):
        for i in range(5):
            client.post("/api/telemetry", json=self._payload(f"s{i}"))

        response = client.get("/api/telemetry")
        body = response.json()
        assert len(body["data"]) == 5
        assert body["total"] == 5

    def test_pagination_invalid_page(self, client):
        response = client.get("/api/telemetry", params={"page": 0, "pageSize": 10})
        assert response.status_code == 400
