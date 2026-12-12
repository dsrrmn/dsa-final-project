# Barangay DRRM Geospatial Platform

A monorepo for the Barangay Disaster Risk Reduction and Management (DRRM) Geospatial Platform, featuring a React + Vite frontend and a Spring Boot backend.

---

## Repository Structure

```text
.
├── backend/    # Spring Boot REST API
└── frontend/   # React + Vite geospatial client
```

---

## Getting Started

### Prerequisites

- **Node.js**: v20.19+ or v22.12+ and `npm` (required by Vite 8)
- **Java (JDK)**: JDK 17 or newer only if running the backend locally
- **Database**: PostgreSQL (or Supabase) by default, configured in `backend/.env`. The Windows launcher can use an H2 database instead, so it needs no PostgreSQL.

---

### 1. Start the app on Windows

After cloning the repository and installing Node.js 22.12+ (or Node.js 20.19+), run this once from the repository root in PowerShell or Command Prompt:

```powershell
.\start-local-weather.cmd
```

The launcher checks the frontend packages and runs `npm ci` when they are missing or incomplete. It starts the local frontend and prints the weather report URL. If you have an OpenWeather key in `backend/.env` or in `OPENWEATHER_API_KEY`, it also starts the backend locally. Otherwise, it connects the local frontend to the team's hosted Render backend, so a personal API key and local JDK are not needed for the demo. The hosted service can take about a minute to wake after inactivity.

Keep the opened frontend window running while using the local page. Close that window or press Ctrl+C to stop it. If the launcher opened a backend window too, keep that open as well.

### 2. Frontend Setup for development

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install the exact locked dependencies:**
   ```bash
   npm ci
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app calls the backend at `/api` by default, and the Vite dev server forwards that to `http://localhost:8080` (or to `WEATHER_BACKEND_URL` when that is set), so tunnel links and phones on the same Wi-Fi work too. To call a backend directly instead, set `VITE_API_BASE_URL`, e.g. `http://localhost:8080/api`.

---

### 3. Backend Setup for local backend development

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Local configuration:**
   ```bash
   cp .env.example .env
   ```
   Fill in the PostgreSQL `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` (or uncomment the H2 lines to run without PostgreSQL). The backend listens on port 8080 unless `PORT` or `SERVER_PORT` is set. To run the backend locally with live weather, create an OpenWeather account and put your key in `backend/.env` as `OPENWEATHER_API_KEY=...`; keep that file untracked. The shared hosted backend lets teammates run the frontend without creating or sharing a key. The free OpenWeather API plan provides current conditions and a five-day forecast in three-hour intervals. Change `drrm.weather.latitude`, `drrm.weather.longitude`, and `drrm.weather.display-name` in `application.properties` to use another location.

3. **Run the Spring Boot application:**
   ```bash
   ./mvnw spring-boot:run
   ```
   *(On Windows Command Prompt, use `mvnw.cmd spring-boot:run`)*

### Weather refresh schedule

The backend fetches current conditions and a five-day, three-hour forecast from OpenWeather when it starts, then checks every five minutes whether a refresh is needed. It retries every five minutes while no successful report is available and refreshes a successful snapshot once it is three hours old. The daily maximum UV index is fetched separately from Open-Meteo's free, non-commercial forecast API; attribution is shown in the weather report. The dashboard and weather report read the same cached snapshot from `GET /api/weather`; open pages check the backend every five minutes. Daily high/low values are derived from OpenWeather's three-hour temperature points. The daily condition is the most common condition across that day's forecast periods (ties use the period nearest noon); rain chance remains the highest probability among those periods, not the chance of rain all day or an official PAGASA warning. Only the backend calls weather providers. Keep the OpenWeather key in the ignored local `backend/.env` file or in the hosted provider's secret environment settings; never commit it. Three provider calls per successful refresh is about 720 calls per month at the three-hour schedule (480 OpenWeather, 240 Open-Meteo).

The protected refresh endpoint is `POST /api/weather/refresh`. The team's cron-job.org schedule calls the deployed backend every three hours (Asia/Manila) with an `X-Cron-Secret` header. The same `WEATHER_CRON_SECRET` must be configured as a private environment variable on the backend host and in the cron job; never commit either secret. The cron schedule belongs to the team's cron-job.org account and is separate from the source code. This endpoint requires a deployed, reachable backend; an external scheduler cannot reach a backend running only on `localhost`.

### Hosting on Railway

The whole app runs as **one Railway service**: the `Dockerfile` builds the frontend into the Spring Boot jar, so the site and `/api` share one address. Railway builds it on its own servers; Docker isn't needed on your computer.

1. New Project → Deploy from GitHub repo. Leave **Root Directory** as `.` (the repository root); Railway finds the `Dockerfile`.
2. Variables: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `OPENWEATHER_API_KEY` (as in `backend/.env`), plus `WEATHER_CRON_SECRET` if the cron job is used.
   **Required for security:** `APP_JWT_SECRET` and `APP_DATA_ENCRYPTION_KEY`. Without them the app falls back to keys that are public in this repository. Keep the encryption key the same once data exists, or that data becomes unreadable. For the first admin account also set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD`. Railway sets `PORT` itself. `VITE_API_BASE_URL` is not needed: the build uses `/api` on the same address.
3. Add a **Volume** mounted at `/app/uploads`, so uploaded IDs and incident photos survive redeploys.
4. Settings → Networking → **Generate Domain**. Every page route (e.g. `/dashboard`, `/admin/queue`) is sent to the app, so links and refreshes work.

---

## Git Rules

All team members must adhere to the following workflow rules:

1. **Never commit `.env` files**: Secret keys and database passwords must never be tracked in source control. Only commit `.env.example`.
2. **Always work on feature branches**: Create and work on a branch prefixed with your domain:
   - Frontend tasks: `fe/task-name` (e.g., `fe/map-view`)
   - Backend tasks: `be/task-name` (e.g., `be/incident-api`)
3. **Never push directly to `main` or `dev`**: All contributions must be submitted via a Pull Request (PR) for review and validation before merging.
