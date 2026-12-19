# satellite-mission-control-ui
See https://satellite-mission-control.alexdo.io for a live demo of this application.

## How to run locally

### Directly on local machine
This application was built with node v26.15.1 and npm v11.21.3. In this directory (frontend/), install dependencies with ```npm install```, then build with ```npm run build```, and finally run with ```npm run dev``` to start the vite server. In a web browser, navigate to localhost:5173 to see the dashboard.

### Using Docker
If docker is installed, run ```docker built -t satellite-mission-control-ui:latest .``` in this directory (frontend/). Run with ```docker run -d -p 8000:8000 satellite-mission-control-ui:latest```, which will forward local machine port at 3000 to the container's open port 80. In a web browser, navigate to localhost:3000 to see the dashboard.

### Running with Docker Compose
Navigate to root directory rocket-lab/. Run ```docker-compose up --build``` to run both the frontend and backend in separate containers. Access the frontend at localhost:3000 and the backend at localhost:8000.

## How to test
In the frontend/ directory, simply run ```npm run test:run``` to run the unit tests for the components in this application.

If preferred, swap the import on line 3 of TelemetryTable.jsx from ```import { fetchTelemetry, addTelemetry, deleteTelemetry } from "../services.js"``` to ```import { fetchTelemetry, addTelemetry, deleteTelemetry } from "../mocks.js"``` to use mock data instead of manually creating telemetry entries with the backend via the form.