# Handoff: open PRs merged into `dev` (2026-12-08)

## Status

All five open PRs into `dev` are merged **locally** and verified. **Nothing has been pushed.** Local `dev` is 77 commits ahead of `origin/dev`; it started from `9b47da4`.

Next step: review, then `git push origin dev`. GitHub should mark #2, #4, #5, #10 and #12 as merged automatically, because their branch heads are in the history.

## What was merged (in order)

| # | PR | Merge commit | Follow-up fix |
|---|---|---|---|
| 1 | #4 G7 evacuation & hotlines (`evac-hotlines-pages/`) | `fd94c7d` | — |
| 2 | #5 Demographics + admin auth | `b9629f7` | `33926c6` |
| 3 | #10 Hazard map module | `ae0df4a` | `8c2d013` |
| 4 | #2 Inventory (LAARNI) backend + admin UI | `5347f5d` | `77fe9ef` |
| 5 | #12 Weather reports (OpenWeather, popup, Render) | `90b38e8` | `172b845` |

The merge commit messages list each conflict and how it was resolved.

## Decisions made (approved before merging)

- **Java 17** for the whole backend. `dev` had 25, #10 wanted 21, #12 wanted 17.
- **Port 8080 and PostgreSQL stay the defaults.** H2 is only an option: the launcher and Render pass an H2 `DB_URL`. The Postgres driver and dialect are no longer hard-coded, so any JDBC URL works.
- **Kept `dev`'s `App.tsx`** (router + mobile app). #12 would have replaced it with an older single-file dashboard.
- **Kept `dev`'s `Modal`.** #2's scroll lock would have applied to every modal; the inventory modals use `contained` instead.

## Fixes made on top of the PRs

- `dev` itself didn't build: Java 25 target, missing Maven wrapper properties, and `lucide-react` used but not declared.
- #5 removed the demographics constants the newer mobile dashboard used. The mobile cards and population page now use `useDemographics()`.
- #10: `Deflater` in try-with-resources needs Java 25, so it now calls `end()` in a `finally`. Restored the `.env` import #10 removed, which #5's admin bootstrap needs.
- #2: the mobile inventory badge now handles the new `expired` status.
- #12: its UI changed a weather card nothing renders any more. A new `features/dashboard/weatherStore.ts` (with `data/weather.ts` and `services/weather.ts`) feeds `/api/weather` into the live desktop and mobile weather card, details and forecast. If the backend has no snapshot, the design's sample data stays up, labelled "Sample data". The reload buttons call `refresh-now`. The Docker build and launcher set `VITE_API_BASE_URL=/api`. Removed the duplicate root `package.json`/lock and the unused `frontend/rain.jpg`. README updated.

## Verification done

- After every merge: `.\mvnw.cmd clean test-compile`, `npm run build`, `npm run typecheck` and `npm run lint` passed. Lint shows warnings only (listed below). The backend has no test sources, so `mvnw test` runs nothing.
- End to end (backend jar on in-memory H2):
  - The backend boots cleanly.
  - Health, news, demographics, admin login and `/auth/me` work. An admin-only PUT without a token returns 401.
  - Inventory create, search, summary, transactions and delete work, and the PATCH preflight is allowed.
  - All hazard-map endpoints respond.
  - `/api/weather` returns 503, which is expected with no API key.
- Through the Vite proxy: the app, the weather popup and the API all respond, and admin login works from a tunnel-style `Origin`.
- The weather mapping was checked against a sample report: Manila local time, icons, no duplicate "today", null UV handled.

**Not verified:** the UI was not opened in a browser, the Docker image was not built, live OpenWeather data was not fetched (no key), and nothing ran against a real PostgreSQL database.

## Open issues and suggested next work

1. **Inventory endpoints are not admin-protected.** `/api/v1/inventory/**` accepts writes from anyone who can reach the backend. Add `@AdminOnly` to the write endpoints (and the frontend already sends the token).
2. **Backend modules the UI doesn't use yet:** hazard map (`/api/hazard-map/**`) and news (`/api/news`). Historical records, the map and news slides still use static data in `frontend/src/data/`.
3. **Mobile admin inventory** (`mobile/admin/inventory`) still shows static data; only desktop calls `inventoryApi.ts`.
4. **Lint warnings:** `InventoryBundlesPage.tsx:29` sets state inside an effect; `AddBundleModal.tsx:38` calls `Date.now` during render.
5. **Dead code:** removed in the repository cleanup (unused components, mock data, legacy standalone pages, unused endpoints).
6. **Hosted fallback:** `start-local-weather.ps1` falls back to `dsa-final-project-5ro0.onrender.com`, which is on #12's author's Render account. Decide whether the team keeps that.
7. **No automated tests** in `backend/src/test` or the frontend.
8. **API path styles differ:** inventory uses `/api/v1/...`, every other module uses `/api/...`.
9. Possibly: in the Docker image, Spring only serves static files, so refreshing on a deep link such as `/dashboard/typhoon` may 404. Not checked.

## Local leftovers

- Read-only refs `refs/remotes/pr/{2,4,5,10,12}` were fetched for the merges. Remove them with `git update-ref -d refs/remotes/pr/<n>`.
- `backend/target/` and `frontend/dist/` hold build output (both gitignored).

See `project.md` for the architecture, endpoints and configuration reference.
