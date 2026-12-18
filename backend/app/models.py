"""
All models in application
"""
from pydantic import BaseModel, Field
from datetime import datetime


# Pydantic class for easy integration with FastAPI
class Telemetry(BaseModel):
    id: int
    satellite_id: str = Field(alias="satelliteId")
    timestamp: datetime # ISO 8601 standard compliant and easily integratable with python
    altitude: float # need floating point accuracy for altitude
    velocity: float # need floating point accuracy for velocity
    status: str

    model_config={"populate_by_name": True}


class CreateTelemetryRequest(BaseModel):
    # without the id
    satellite_id: str = Field(alias="satelliteId")
    timestamp: datetime # will use datetime to register an exception handler for the validation
    altitude: float = Field(ge=0)
    velocity: float = Field(ge=0)
    status: str

    model_config={"populate_by_name": True}
