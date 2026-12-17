from fastapi import FastAPI


app = FastAPI()


@app.get("/health")
def health():
    return "Healthy"


@app.get("/telemetry")
def get_telemetry(satelliteId: str, status: str):
    pass


@app.post("/telemetry")
def post_telemetry():
    pass


@app.get("/telemetry/{id}")
def get_telemetry_by_id(id: int):
    pass


@app.delete("/telemetry/{id}")
def delete_telemetry_by_id(id: int):
    pass





