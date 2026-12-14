# FIXPROOF // Bengaluru

**No photo, no closure.** A MERN web app for reporting Bengaluru civic issues (potholes, garbage black-spots, dead streetlights, waterlogging, broken footpaths, pipe leaks). Every complaint has a public deadline, and it can only be closed with an after-repair photo **and** the reporting citizen's confirmation.

> CIA3 Backend Development project · team of 5 · MongoDB, Express, React, Node.js

## The problem

Bengaluru's civic complaint system has a trust gap. The city reports thousands of potholes repaired, but residents say complaints are often **marked closed without any repair**. The Karnataka High Court has asked the city authority to explain how potholes are identified, tracked and fixed. Right now a "closed" status proves nothing. See [docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md#2-problem-research) for the research and sources.

## What FIXPROOF does

| Role | Can do |
|---|---|
| **Citizen** (public sign-up) | Report with GPS/map pin + photo · get duplicate warnings within 75 m · +1 existing issues · **confirm or reject** the fix on their own reports · earn civic points |
| **Ward officer** (created by admin) | See only their ward's queue, sorted by priority · acknowledge / start / reject (with reason) · **resolve only with an after-photo** · add progress notes |
| **GBA admin** | City-wide dashboard · escalation inbox · re-assign issues · create/disable officer and admin accounts · run the SLA sweep |
| **Anyone** (no login) | Live map, every issue's before/after photos and audit trail, ward report card (A–F) |

Also: the whole app in **English, हिन्दी and ಕನ್ನಡ** (switch at the top) · **FIXBOT**, an explainer opened from the "? Explain" button on every section · an interactive colour **Leaflet** map with streets / satellite / terrain layers and ward zones coloured by grade.

Key mechanics: auto ward detection → auto-assignment · severity-based SLA (24 h to 7 days) · automatic escalation every minute when a deadline is missed · disputed fixes reopen the issue with a new 48 h deadline and count against the ward's grade.

## Run locally (no MongoDB install needed)

```powershell
npm run build
```
```powershell
npm start
```
Open http://localhost:5000. Without `MONGO_URI` the server starts an **in-memory MongoDB** and seeds demo data (data resets on restart). To use a real database, copy `server/.env.example` to `server/.env` and set `MONGO_URI`.

Dev mode with hot reload: `npm run dev:server` and `npm run dev:client` (Vite on :5173, proxies `/api`).

### Demo accounts (test data only)

| Role | Email | Password |
|---|---|---|
| Citizen | ananya@demo.in (also rahul@, priya@) | Citizen@1234 |
| Ward officer | officer.koramangala@fixproof.in (one per ward: `officer.<ward>@fixproof.in`, e.g. `officer.hsrlayout`) | Officer@1234 |
| GBA admin | admin@fixproof.in | Admin@1234 |

## Tests

```powershell
npm test
```
26 API tests (auth, RBAC, full lifecycle, proof-of-fix, escalation, stats). All passing. See [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Deploy (public link)

One service serves both the API and the built React app.

1. Create a free **MongoDB Atlas** cluster and copy its connection string; allow access from `0.0.0.0/0`.
2. Push this repo to GitHub, then on **Render** choose *New → Blueprint* and pick the repo (uses `render.yaml`).
3. Set `MONGO_URI` in the Render dashboard. `JWT_SECRET` is generated for you.
4. On first boot the empty database is seeded with the demo data. Set `SEED_ON_EMPTY=false` afterwards if you want.

Railway / Cyclic / any Node host works the same way: build `npm run build`, start `npm start`, env `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`.

## Demo video and screenshots

- `demo/out/fixproof-demo.mp4`: the 2:58 captioned walkthrough (citizen → officer → citizen → admin, plus FIXBOT, languages and the map).
- `demo/record-demo.js` records it with Playwright (`bash demo/run-demo.sh`). Convert it with `ffmpeg -i demo/out/fixproof-demo.webm -vf "setpts=PTS/1.08,fps=30" -c:v libx264 -crf 22 -pix_fmt yuv420p demo/out/fixproof-demo.mp4`.
- `demo/shots.js` regenerates `docs/screenshots/`.

## Demo photos

The demo issues use real, openly licensed photos (potholes, garbage, streetlights, waterlogging, footpaths, pipe leaks, and "after fix" shots).
They are in `server/seed-photos/`, with photographer credits and licences in [server/seed-photos/CREDITS.md](server/seed-photos/CREDITS.md).

## Structure

```
server/            Express API
  src/models/      User, Issue (2dsphere index, timeline), Media, Counter
  src/routes/      auth, issues, admin, meta (stats/media)
  src/middleware/  JWT auth + requireRole, multer upload
  src/services/    SLA escalation + priority score
  test/            node:test + supertest + in-memory Mongo
client/            React (Vite) + react-router + react-leaflet, neo-brutalist CSS
  src/i18n/        en / hi / kn dictionaries + LangProvider
  src/components/  Maps (layers, ward zones), ChatBot (FIXBOT), Nav, IssueBits
docs/              documentation, sprint plan, worklog, test report, screenshots
demo/              Playwright video + screenshot scripts
```
