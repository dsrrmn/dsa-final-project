# Barangay DRRM Geospatial Platform: Project Overview

A disaster risk reduction and management (DRRM) platform for a barangay in Albay. Residents use it to check weather, demographics, hazard maps, evacuation plans, hotlines and relief queues; barangay admins use it to manage records and relief inventory. It is a monorepo with a React + Vite frontend and a Spring Boot backend.

For setup commands, see `README.md`. This file describes what the project contains and how the parts fit together.

---

## Repository layout

```text
.
├── backend/               Spring Boot REST API (Java 17, Spring Boot 4.1, Maven wrapper)
├── frontend/              React 19 + Vite 8 + TypeScript app (desktop and mobile views)
├── scripts/               backend.cmd / frontend.cmd: one-click local start on Windows
├── start-local-weather.*  Windows launcher: frontend + H2 backend (or the hosted Render backend)
└── README.md              Setup and run instructions
```

---

## Backend (`backend/`)

Package root: `com.barangay.drrm`. PostgreSQL by default; any JDBC URL works (H2 is on the classpath). Hibernate `ddl-auto=update` creates and updates tables. There is no migration tool.

| Module | Package | Endpoints | Notes |
|---|---|---|---|
| Health | `controller/HealthController` | `GET /api/health` | Used by Railway's health check. |
| News scraper | `scraper/` | `GET /api/news`, `POST /api/news/refresh` | Scrapes GMA RSS, PHIVOLCS and PAGASA every 15 min (sources in `application.properties`). |
| Demographics | `controller/DemographicController`, `service/DemographicService` | `GET /api/demographics`, `GET /api/demographics/summary`, `GET /api/demographics/{id}`, `PUT /api/demographics/{id}` (admin) | Per-purok counts; `DemographicSeeder` adds a sample row on an empty DB. |
| Inventory (LAARNI) | `controller/Inventory*`, `BundleController`, `service/InventoryService`, `BundleService`, `dsa/` | `/api/v1/inventory/items/**`, `/api/v1/inventory/bundles/**`, `/api/v1/inventory/dashboard/**`, `/transactions`, `/expiring`, `/search/trie?q=`, `/export/csv`, `/dispatch` | Relief goods, bundles, stock transactions. DSA engines: search trie, restock heap, expiration priority queue, audit circular queue, bundle bottleneck calculator. **Not admin-protected yet.** |
| Hazard map | `hazardmap/` (own controllers, models, repos, services) | `/api/hazard-map/zones`, `/landmarks`, `/boundaries` (each with `/geojson`), `/history/**` (years, calamities, incidents, summary), `/export/map` | GeoJSON zones and landmarks, disaster history records, server-rendered map export (PNG/PDF). Has its own `@RestControllerAdvice`. Uses Jackson 2 (`spring.http.converters.preferred-json-mapper=jackson2`). |
| Weather | `weather/` | `GET /api/weather`, `POST /api/weather/refresh-now` (5-min cooldown), `POST /api/weather/refresh` (needs `X-Cron-Secret`) | OpenWeather current + 5-day/3-hour forecast, UV from Open-Meteo. Cached in memory and refreshed every 3 h. 503 until a snapshot exists (e.g. no API key). |

Cross-cutting config (`config/`):
- `CorsConfig`: `/api/**` from any `localhost` / `127.0.0.1` port; GET, POST, PUT, PATCH, DELETE, OPTIONS.
- `WebConfig`: registers the admin interceptor on `/api/**`.
- `ApiErrorHandler` (ResponseStatusException) and `GlobalExceptionHandler` (IllegalArgument / IllegalState / DataIntegrityViolation) are both global and handle different exception types.

Other entities (`model/`): `Incident`, `EvacuationCenter`, `HazardZone`, `EmergencyHotline`. These have tables but no controllers yet.

### Configuration (`application.properties` + `backend/.env`)

`backend/.env` is loaded through `spring.config.import`; real environment variables override it. Template: `backend/.env.example`.

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | `jdbc:postgresql://localhost:5432/barangay_drrm`, `postgres`, empty | Database. H2 example: `jdbc:h2:file:./data/drrm;DB_CLOSE_ON_EXIT=FALSE`. |
| `PORT` / `SERVER_PORT` | 8080 | HTTP port (`PORT` is set by Railway, `SERVER_PORT` by the launcher). |
| `OPENWEATHER_API_KEY` | empty | Weather data. |
| `WEATHER_CRON_SECRET` | empty | Protects `POST /api/weather/refresh`. |
| `DRRM_SCRAPER_SOURCES_<n>_ENABLED` | true | Turn individual news sources off (the launcher turns all off). |

Build and check: `.\mvnw.cmd clean test-compile` (no DB needed) or `.\mvnw.cmd -DskipTests package`. There are no automated tests in `src/test` yet.

---

## Frontend (`frontend/`)

React 19, React Router 8, Tailwind CSS 4, Leaflet / react-leaflet, TypeScript 7, Vite 8 (Rolldown), oxlint. Node 20.19+ or 22.12+.

`App.tsx` picks the view by width: under 768 px it renders `mobile/MobileApp` (own router in `mobile/mobileRouter.tsx`); otherwise `router.tsx`. Route paths live in `routes.ts` (`ROUTES` for public pages, `ADMIN_ROUTES` under `/admin`).

| Area | Desktop | Mobile | Data source |
|---|---|---|---|
| Dashboard (normal / during / after typhoon) | `features/dashboard` | `mobile/features/dashboard` | Mixed (see below) |
| Demographics overlay + admin editor | `features/dashboard/components/demographics` | `mobile/features/dashboard/population` | **Backend** via `demographicsStore` (sample numbers if offline) |
| Weather card + details | `features/dashboard/components/weather*` | `mobile/features/dashboard/weather` | **Backend** via `weatherStore` (design sample, labelled, if no snapshot) |
| Evacuation plans | `features/evacuation` | `mobile/features/evacuation` | Static data |
| Historical records | `features/records` | `mobile/features/records` | Static data (`data/records.ts`) |
| Incident report + tracking | `features/incident-report` | `mobile/features/incident-report` | Static / local |
| Hotlines | `features/hotlines` | `mobile/features/hotlines` | Static data |
| Information center | `features/info-center` | `mobile/features/info-center` | Static data |
| Relief queue | `features/queue` | `mobile/features/queue` | Static / local |
| Admin dashboard, incident review, queue | `features/admin/*` | `mobile/admin/*` | Static / local |
| Admin inventory (dashboard, items, bundles, log) | `features/admin/inventory` | `mobile/admin/inventory` | **Backend** via `services/inventoryApi.ts` on desktop; mobile admin inventory still uses static data |

Services (`src/services/`):
- `api.ts`: `apiFetch()` adds the admin bearer token, clears the session on 401, and turns Spring error JSON into an `Error` message. Base URL is `VITE_API_BASE_URL`, or `http://localhost:8080/api` when that is unset.
- `auth.ts` / `session.ts`: admin login and the stored session.
- `demographics.ts`, `inventoryApi.ts`, `weather.ts`: typed calls per module.

Shared UI: `components/Modal.tsx`. Pass `contained` for scroll lock, focus return, Tab trap and open/close animation, and `closeOnBackdrop` to close on outside clicks. Design tokens are in `tokens.css` / `index.css` (Tailwind theme).

Vite dev proxy (`vite.config.ts`): `/api` goes to `WEATHER_BACKEND_URL` or `http://localhost:8080`, with the `Origin` header removed so tunnel links (`*.trycloudflare.com`) can sign in. The app only uses the proxy when `VITE_API_BASE_URL=/api`.

Checks: `npm run build` (runs `tsc -b`), `npm run typecheck`, `npm run lint`.

---

## Running and deploying

| Goal | How |
|---|---|
| Backend with PostgreSQL | Fill `backend/.env`, then `scripts\backend.cmd` or `cd backend && .\mvnw.cmd spring-boot:run` (port 8080). |
| Frontend | `scripts\frontend.cmd` or `cd frontend && npm ci && npm run dev` (port 5173). |
| Quick weather demo, no PostgreSQL | `.\start-local-weather.cmd`: in-memory H2 backend if an OpenWeather key is configured, otherwise the hosted Render backend. |

## Team conventions (from README)

- Never commit `.env`; only `.env.example`.
- Work on `fe/…` or `be/…` feature branches and open PRs into `dev`; never push directly to `main` or `dev`.
