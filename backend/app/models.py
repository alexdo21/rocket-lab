"""
All models in application
"""
from pydantic import BaseModel
from datetime import datetime


# Pydantic class for easy integration with FastAPI
class Telemetry(BaseModel):
    id: int
    satelliteId: str
    timestamp: datetime # ISO 8601 standard compliant and easily integratable with python
    altitude: float # need floating point accuracy for altitude
    velocity: float # need floating point accuracy for velocity
    status: str

    model_config={"from_attributes": True}


class CreateTelemetryRequest(BaseModel):
    # without the id
    satelliteId: str
    timestamp: datetime # will use datetime to register an exception handler for the validation
    altitude: float
    velocity: float
    status: str

    model_config={"from_attributes": True}
