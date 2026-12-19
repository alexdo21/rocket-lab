# satellite-mission-control-api
This API can be accessed at https://satellite-mission-control-api.alexdo.io

Endpoints:
- GET /health
- GET /api/telemetry
- POST /api/telemetry
- GET /api/telemetry/{id}
- DELETE /api/telemetry/{id}

## How to run locally

### Directly on local machine
This application was built with Python 3.12. In a new virtual environment or conda environment, install fastapi and uvicorn dependencies with: ```pip install -r requirements.txt``` . Then run ```uvicorn app.main:app --reload``` for convenience. Server will be ready at localhost:8000.

### Using Docker
If docker is installed, run ```docker built -t satellite-mission-control-api:latest .``` in this directory (backend/). Run with ```docker run -d -p 8000:8000 satellite-mission-control-api:latest```, which will forward local machine port at 8000 to the container's open port where the service is run at localhost:8000.

### Running with Docker Compose
Navigate to root directory rocket-lab/. Run ```docker-compose up --build``` to run both the frontend and backend in separate containers. Access the frontend at localhost:3000 and the backend at localhost:8000.

## How to test
In the backend/ directory, simply run ```pytest``` to run the unit tests for the endpoints and business logic in this application.
