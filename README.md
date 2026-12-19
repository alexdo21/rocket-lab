# Satellite Mission Control

The repository for this entire project, including the entire git history is at https://github.com/alexdo21/rocket-lab/. Visit https://satellite-mission-control.alexdo.io for a live demo of this application.

While this project was built in one repository to make development easy, please visit the relevant subdirectories for more information on running and testing the backend and frontend, respectively.

Backend: https://github.com/alexdo21/rocket-lab/tree/main/backend

Frontend: https://github.com/alexdo21/rocket-lab/tree/main/frontend

## Assumptions, Design, and Implementation

I initally started building out this project by working on designing the backend first. A guiding principle I stuck to while building this project was to keep it as simple as possible given the time constraints.

For the backend language and framework, I chose Python and FastAPI to rapidly prototype while benefiting from FastAPI's modern features. I also used an in-memory database, SQLite, for persistance, which was a reasonable choice given that sqlite3 is part of Python's standard library.

During my initial design, I imagined that this API could be used to interface with many satellites that Rocket Lab maintains. However, I assumed that these satellites would be sending telemetry messages only a few times a minute at most. Given that Rocket Lab operates about 66 satellites, keeping this API always single-threaded throughout its runtime felt appropriate to prevent any race conditions.

Another important design decision I made was to keep all timestamps in UTC timezone. Since satellites could be orbiting over any part of the Earth at a time, making sure to translate any local time to UTC was critical to keep times consistent.

I also thought that since this application doesn't support updating single telemetry messages (it wouldn't make sense to do so) nor does creating/deleting telemetry happen frequently, I could focus a lot more on the read operations.

So while the POST and DELETE endpoints were written in a straightforward way, I spent a lot of time on the GET all operation to support pagination, filtering, and sorting for the user experience in the frontend dashboard. One big design decision I made was to always use the filter and sort results from the DB as the source of truth for the pagination. Essentially, the end user will always have a paged view of what the actual rows are in the DB given the current filter and sort, and the next page requested page would simply be the next set of results given the same filter and sort.

In terms of code design, I separated out the API concerns for the endpoint controllers and the business logic and database calls to the services. I also wrote custom models for data representation, a simple data contract for the API, and leveraged FastAPI and pydantic features for field validation and exception handling.

On the frontend, I chose JavaScript React with Vite since I was most familiar with these technologies. In terms of components, I only had a hierachy of ```App -> TelemetryTable -> TelemetryForm```. Thus, I kept it simple and used useState hooks for state management. I also opted to keep the amount of dependencies as low as possible. Thus, on the frontend I used vanilla CSS for the styling and JavaScript's standard fetch API for making HTTP requests.

Because I did a lot of the legwork for the read operations, including filter, sort, and pagination, building out the table, form, and integrations with the backend was seamless. Once I had the skeleton of the table and form completed, I spent the remaining time on styling and UI/UX to match how Ground Engineers, clients, and customers would feel using a Rocket Lab software product, taking inspiration from the company's website.

With regards to styling, I focused on making the UI as responsive as possible by designing the application to be mobile-first so that all other devices would respond well to various form factors and window sizes.

While security was definitely a concern I had while building this project, since exposing key position, speed, and trajectory data from satellites pose a considerable risk, I ultimately decided to defer setting up endpoint security and network access policies for future upgrades based on the time and functional requirements.

I deployed the backend, satellite-mission-control-api, on GCP Cloud Run and the frontend, satellite-mission-control-ui, with Vercel.