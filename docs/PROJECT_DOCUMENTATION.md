# FIXPROOF Bengaluru: Project Documentation

CIA3 · Backend Development · MERN stack · Team of 5

| Role | Member | Owns |
|---|---|---|
| Scrum Master | _Member 1 name_ | Process, sprint plans, task board, daily stand-ups, this document, worklog |
| Pre-Development Lead | _Member 2 name_ | Problem research, requirements, market analysis, software design (ER, API contract, workflow) |
| Front-End Developer | _Member 3 name_ | `client/` React app, brutalist design system, maps |
| Back-End Developer | _Member 4 name_ | `server/` Express API, MongoDB models, auth & RBAC, escalation service |
| Tester / Deployer | _Member 5 name_ | `server/test/`, test report, Render + Atlas deployment, demo video |

> Replace the _italic placeholders_ with real names, dates and links before you submit. The worklog in §9 is a day-by-day plan of who does what. Edit each line so it records what was **actually** done that day.

---

## 1. Executive summary

FIXPROOF is a civic-issue reporting platform for Bengaluru with one rule: **an issue cannot be closed without photo proof, and it is not "fixed" until the citizen who reported it agrees.** It adds what current complaint channels lack: a public deadline (SLA) per complaint, automatic escalation when a deadline is missed, and a public A–F report card for every ward.

## 2. Problem research

### 2.1 What is happening
- **Volume:** the city's civic complaint app (Sahaaya 2.0) is reported to receive around 300 complaints a day, with many more raised on social media.
- **Closed ≠ fixed:** residents told reporters that their complaints on the app had not been addressed, and that complaints were sometimes **closed without repair**.
- **Courts are asking:** the Karnataka High Court asked the Greater Bengaluru Authority (GBA) for a detailed account of how potholes are identified and repaired, after being told that 10,202 potholes had been repaired since April.
- **Money spent, roads still failing:** the GBA set aside ₹65 crore for pothole repair and claimed 30,000+ potholes filled in three months. Reports describe fresh patches that last only weeks, and outer wards in the worst condition.

Sources:
- [The South First: 'pothole-free' Bengaluru deadline nears, roads remain in ruins](https://thesouthfirst.com/karnataka/karnataka-governments-pothole-free-bengaluru-deadline-nears-but-roads-remain-in-ruins)
- [LiveLaw: 10,202 potholes repaired, HC seeks details of the mechanism](https://www.livelaw.in/high-court/karnataka-high-court/karnataka-high-court-pothole-crisis-bbmp-claims-potholes-545776)
- [Siasat: Bengaluru pothole case, HC seeks detailed report from GBA](https://www.siasat.com/bengaluru-pothole-case-hc-seeks-detailed-report-from-gba-3524712/)
- [Deccan Herald: outer Bengaluru in worst shape, dataset shows](https://www.deccanherald.com/india/karnataka/bengaluru/outer-bengaluru-in-worst-shape-as-dataset-showsreality-of-pothole-conditions-3739487)
- [Deccan Herald: crores spent but fresh tar roads last only weeks](https://www.deccanherald.com/india/karnataka/bengaluru/bengalurus-pothole-crisis-crores-spent-but-fresh-tar-roads-last-only-weeks-3752331)

### 2.2 Root cause
The "closed" status is set by the same department that is judged on it, so nobody can check it independently. There is no deadline the public can see, no record of who did what, and the citizen cannot dispute a closure.

### 2.3 Market / existing solutions analysis

| Existing channel | What it does well | Gap FIXPROOF fills |
|---|---|---|
| Sahaaya 2.0 (city complaint app) | Official intake, ward routing | Closure without proof; citizen cannot dispute; no public SLA |
| Social media (X / Instagram tags) | Public pressure | No tracking, no deadline, duplicates scatter |
| Civic-tech issue maps (e.g. FixMyStreet-style platforms) | Public map of reports | Usually no officer workflow, no proof-of-fix, no ward grading |
| Helplines | Easy for non-smartphone users | No record visible to the citizen |

**Differentiators:** (1) photo proof is required to resolve, enforced by the API, (2) the reporter verifies or reopens, (3) SLA countdown with automatic escalation, (4) public ward report card, shown as colour-coded zones on the map, (5) geo duplicate detection so support is concentrated on one report, (6) the whole interface in **English, Hindi and Kannada**, (7) a built-in explainer (**FIXBOT**) on every section, for first-time and non-technical users.

## 3. Requirements

### 3.1 Users and roles
- **Citizen:** self-registers. Reports, supports (+1), verifies own reports.
- **Ward officer:** created by an admin, bound to one ward. Works only that ward's queue.
- **Admin (GBA control room):** creates and disables staff, re-assigns issues, watches escalations and stats.
- **Public visitor:** reads everything, changes nothing.

### 3.2 Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Citizen registration and login with hashed passwords and JWT sessions | Must |
| FR-02 | Role-based access: citizen / officer / admin, enforced on the server | Must |
| FR-03 | Report an issue with category, severity 1–5, map pin or GPS, landmark, description, photo | Must |
| FR-04 | Auto-detect the ward from the pin and auto-assign that ward's officer | Must |
| FR-05 | SLA deadline from severity (24/48/72/120/168 h) | Must |
| FR-06 | Warn about open same-category issues within 75 m (duplicates) | Should |
| FR-07 | Citizens can +1 others' issues; priority rises with support | Should |
| FR-08 | Officer workflow: reported → acknowledged → in progress → resolved; reject needs a reason | Must |
| FR-09 | Resolve is refused without an after-repair photo | Must |
| FR-10 | Reporter confirms (verified) or disputes (reopened + escalated + new 48 h SLA) | Must |
| FR-11 | Automatic escalation of overdue open issues, logged on the timeline | Must |
| FR-12 | Public, append-only audit trail per issue | Must |
| FR-13 | Public ward report card (A–F) and city stats | Should |
| FR-14 | Admin: create officer/admin accounts, enable/disable users, re-assign issues | Must |
| FR-15 | Public live map with filters (ward, category, status, search) | Should |
| FR-16 | Whole UI available in English, Hindi and Kannada, switchable at any time; seeded issue content translated | Should |
| FR-17 | "Explain" button in every section opening an assistant (FIXBOT) that explains it and answers questions in all three languages | Should |
| FR-18 | Interactive colour map: switchable base layers (streets, OpenStreetMap, satellite, terrain), ward zones coloured by grade (click to filter), pin tooltips and photo popups, fit-all and my-location controls | Should |

### 3.3 Non-functional requirements
- **Security:** bcrypt (12 rounds); JWT with expiry; Helmet CSP headers; login rate limiting; zod validation on every input; uploads limited to JPG/PNG/WEBP up to 3 MB; photos served with a sandbox CSP; public sign-up can never set a role; disabled users are locked out on their next request; generic login errors (no account enumeration).
- **Usability:** mobile-responsive (collapsing nav); high-contrast brutalist UI; one-tap GPS; three languages with Noto Devanagari/Kannada fonts; maps never trap page scrolling (wheel-zoom only after clicking the map).
- **Deployability:** single Node service, MongoDB Atlas, zero-setup local mode (in-memory MongoDB).
- **Transparency:** all issue data is public. Only the reporter's name is shown, never their email.

## 4. Software design

### 4.1 Architecture

```
 React SPA (Vite)  ──HTTP/JSON + JWT──►  Express API  ──Mongoose──►  MongoDB
   react-router                          ├─ /api/auth     (register, login, me)
   react-leaflet (Esri/OSM, layers)      ├─ /api/issues   (CRUD-ish workflow)
   i18n: en / hi / kn dictionaries       ├─ /api/admin    (staff, assign, sweep)
   FIXBOT explainer (client-side)        │
   neo-brutalist CSS                     │
                                         ├─ /api/stats, /api/meta, /api/media/:id
                                         └─ escalation sweep (setInterval 60 s)
 In production Express also serves client/dist → one deployable service.
```

### 4.2 Data model (MongoDB)

**User**: `name, email (unique), password (bcrypt, select:false), role [citizen|officer|admin], ward (officers), points, active, timestamps`

**Issue**: `code (FP-1001…), title, description, category, severity 1–5, location GeoJSON Point (2dsphere index), landmark, ward, photo → Media, status, reporter → User, assignedTo → User, upvotes [User], slaDueAt, escalated, reopenCount, resolutionPhoto → Media, resolutionNote, resolvedAt, verifiedAt, i18n {hi, kn: {title, landmark, description, resolutionNote}}, timeline [{kind, status, code, params, note, by, byName, byRole, at}], timestamps`

Timeline entries store a language-neutral `code` (e.g. `auto_routed`, `esc_sla`) plus `params`, so the client renders each event in the reader's language. Free text typed by users (`note`) is shown as written.

**Media**: `data (Buffer), contentType, size, uploadedBy`. Photos live inside MongoDB, so no separate file storage is needed.

**Counter**: atomic sequence for human-readable issue codes.

Relationships: User 1─* Issue (reporter), User(officer) 1─* Issue (assignedTo), Issue *─* User (upvotes), Issue 1─2 Media.

### 4.3 Issue state machine

```
             officer                officer              officer + PHOTO
 reported ──────────► acknowledged ─────────► in_progress ───────────────► resolved
    │                    │                                                   │
    └──► rejected ◄──────┘ (reason required)                  reporter only  │
                                                     ┌──────── confirms ─────┤
                                                     ▼                       │ disputes
                                                  verified                   ▼
                                       reopened (escalated, +48 h SLA) ──► in_progress / acknowledged
 Any open state past slaDueAt ──(system sweep)──► escalated = true + timeline entry
```

### 4.4 API contract

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register | public | Create citizen, returns JWT |
| POST | /api/auth/login | public (rate-limited) | Returns JWT |
| GET | /api/auth/me | any role | Current user |
| GET | /api/issues | public (`mine`=citizen, `queue`=officer/admin) | List + filters: ward, category, status, q, sort, escalated |
| GET | /api/issues/nearby | public | Duplicate check within 75 m + detected ward |
| GET | /api/issues/:id | public | Full issue + timeline |
| POST | /api/issues | citizen | Create (multipart, optional photo) |
| POST | /api/issues/:id/upvote | citizen | Toggle support (not own) |
| PATCH | /api/issues/:id/status | officer (own ward) / admin | Workflow transition |
| POST | /api/issues/:id/resolve | officer (own ward) / admin | Resolve: photo required |
| POST | /api/issues/:id/verify | reporter | `{accepted, note}` → verified or reopened |
| POST | /api/issues/:id/notes | officer / admin | Public progress note |
| GET/POST/PATCH | /api/admin/users | admin | List, create staff, enable/disable/change ward |
| PATCH | /api/admin/issues/:id/assign | admin | Re-assign to an officer |
| POST | /api/admin/escalations/run | admin | Run the SLA sweep now |
| GET | /api/stats | public | Totals, by status/category, ward scorecard |
| GET | /api/media/:id | public | Photo bytes |

### 4.5 Priority and grading formulas
- **Officer queue priority** = severity × 10 + upvotes × 3 + 25 (if reopened) + hours overdue (capped at 100).
- **Ward score** = 50 % fix rate + 30 % open issues still within SLA + 20 % fixes not disputed → A ≥ 80, B ≥ 65, C ≥ 50, D ≥ 35, else F.

### 4.6 UI design: neo-brutalism
Thick 3 px black borders, hard offset shadows (no blur), flat loud colour blocks (yellow, lilac, green, blue, cyan, pink), oversized Archivo Black display type, Space Mono labels, a graph-paper background, rotated "sticker" labels, a scrolling stats ticker, and full-colour Leaflet maps with brutalist-styled controls, pins and popups. Buttons physically "press" (shadow collapses on click). No red is used; alerts and SLA breaches use light lilac with dark text.

### 4.7 Languages and FIXBOT
- **i18n:** `client/src/i18n/{en,hi,kn}.js` hold ~450 keys each (identical key sets, checked by script). A `LangProvider` exposes `t(key, params)` plus helpers for wards, categories, statuses, dates (`en-IN` / `hi-IN` / `kn-IN`), countdowns and API errors. The API returns stable English messages; the client maps them to the selected language. The choice is saved in `localStorage` and sets `<html lang>`.
- **FIXBOT:** a rule-based assistant (`client/src/components/ChatBot.jsx`) that works offline. Every section has an "? Explain" button that opens it with that section's explanation. Typed questions are matched against keywords in all three languages (15 topics: SLA, escalation, proof-of-fix, verification, grades, duplicates, priority, privacy, roles, map use and more). Suggested questions change with the current page. Past messages re-render when the language changes.

### 4.8 Maps
React-Leaflet with a layer switcher: Esri street map (no API key; falls back to OpenStreetMap automatically if tiles fail), OpenStreetMap, Esri satellite and Esri terrain. Overlays: ward zones coloured by A–F grade (hover for grade, open and late counts; click to filter the list to that ward) and issue pins (tooltip on hover, popup with photo and link). Controls: fit all pins, my location, metric scale. Wheel-zoom is enabled only after the user clicks the map, so scrolling the page never gets trapped. A `ResizeObserver` keeps tiles correct when the layout changes. The server sends `Referrer-Policy: strict-origin-when-cross-origin` because tile servers refuse requests with no referrer.

## 5. Agile process

- **Framework:** Scrum with 3 one-week sprints plus a short Sprint 0.
- **Ceremonies:** sprint planning (Mon), 10-minute daily stand-up (yesterday / today / blockers), sprint review + retrospective (Fri).
- **Task board:** GitHub Projects (Board view) with columns *Backlog → To do → In progress → Review → Done*. Every card links to an issue; every PR closes an issue.
- **Branching:** `main` is protected; feature branches `feat/<area>-<short>`; at least one review per PR; every member commits under their own GitHub account.
- **Definition of Done:** code merged via PR, tests pass, works on the deployed URL, docs updated.

## 6. Sprint plan

| Sprint | Dates (edit) | Goal | Key stories |
|---|---|---|---|
| Sprint 0 | _Day 1–2_ | Problem chosen, repo + board ready | Research, problem statement, roles, repo, board, wireframes |
| Sprint 1 | _Day 3–7_ | Secure skeleton | Auth + RBAC, User/Issue models, create/list issues, React shell, login/register, design system |
| Sprint 2 | _Day 8–12_ | Core workflow | Map + report form, duplicate check, officer workflow, proof-of-fix upload, citizen verification, timeline |
| Sprint 3 | _Day 13–17_ | Accountability + release | SLA escalation, stats + ward grades, admin panel, tests, deployment, demo video, docs |
| Sprint 4 | _Day 18–20_ | Review feedback | Bug-fix pass, three languages, FIXBOT, colour interactive map, refreshed docs and video |

### Sprint backlogs (story points)

**Sprint 1 (21 pts):** US-01 register/login (5) · US-02 RBAC middleware (3) · US-03 data models (3) · US-04 create & list issues API (5) · US-05 React shell, routing, brutalist CSS (5)

**Sprint 2 (26 pts):** US-06 map pin + GPS report form (5) · US-07 ward detection + auto-assign (3) · US-08 duplicate detection (3) · US-09 officer workflow + transitions (5) · US-10 resolve with photo proof (5) · US-11 citizen verify/reopen (5)

**Sprint 3 (24 pts):** US-12 SLA escalation service (3) · US-13 stats + ward scorecard (5) · US-14 admin panel (5) · US-15 automated API tests (5) · US-16 deployment (3) · US-17 demo video (3)

**Sprint 4: change requests after review (19 pts):** US-18 bug-fix pass: reload crash, map scroll trap, tile loading, layout (5) · US-19 English/Hindi/Kannada UI + translated seed data (5) · US-20 FIXBOT explainer in every section (5) · US-21 colour interactive map: layers, ward-grade zones (3) · US-22 updated docs, screenshots, demo video (1)

Velocity: 21 → 26 → 24 → 19 points.

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Team members cannot install MongoDB | In-memory MongoDB fallback, zero setup |
| Fake/abusive reports | Login required, rate limits, officers can reject with a public reason |
| Officers upload any old photo as "proof" | Citizen verification + public dispute count per ward |
| Free hosting sleeps | Health check endpoint; mention cold start in the demo |
| Large photos | 3 MB limit, type whitelist |

## 8. Future scope
BMTC bus-camera feed integration (auto-detect potholes on bus routes) · EXIF GPS/timestamp check on proof photos · machine translation of user-typed text · LLM-backed FIXBOT for open-ended questions · SMS/WhatsApp intake · real ward boundary polygons (GeoJSON) instead of nearest-centre detection.

## 9. Daily worklog

> **Edit every line** so it records what each member actually did. Link the commit or PR where possible.

| Day / Date | Scrum Master (M1) | Pre-Dev Lead (M2) | Front-End (M3) | Back-End (M4) | Tester/Deployer (M5) |
|---|---|---|---|---|---|
| D1 _date_ | Kick-off, roles, created GitHub repo + Project board | Researched Bengaluru problems (traffic, water, potholes); collected news sources | Explored brutalist UI references | Set up Node/Express skeleton | Set up Atlas account, Render account |
| D2 _date_ | Sprint 0 review; wrote problem statement in docs | Chose pothole/civic accountability; existing-solution comparison | Low-fi wireframes: home, map, report, desks | Drafted data model with M2 | Drafted test strategy |
| D3 _date_ | Sprint 1 planning, backlog in board | Requirements FR-01…FR-15, NFRs | Vite + React + router setup | User model, bcrypt, register/login | Postman collection for auth |
| D4 _date_ | Stand-up notes; branch rules | API contract table | Design tokens + base components (btn, card, badge) | JWT middleware + requireRole | Auth test cases TC-01…05 |
| D5 _date_ | Stand-up; unblocked CORS issue | ER diagram + state machine | Login/Register pages, auth context | Issue + Media models, create/list routes | RBAC tests TC-06…09 |
| D6 _date_ | Mid-sprint check | UX flows for 3 roles | Nav, protected routes | Validation (zod), error handler | Ran tests, logged bugs |
| D7 _date_ | Sprint 1 review + retro | Updated requirements from review | Home page hero + stats | Upload middleware, media route | First deploy to Render (staging) |
| D8 _date_ | Sprint 2 planning | Priority formula + SLA table | Leaflet map, explore page | Ward detection + auto-assign | Lifecycle test plan |
| D9 _date_ | Stand-up | Duplicate-radius research (75 m) | Report form with map pin + GPS | Nearby/duplicate endpoint (2dsphere) | TC-10…13 |
| D10 _date_ | Stand-up | Officer workflow review | Issue detail: before/after, timeline | Status transitions + rules | TC-14…16 |
| D11 _date_ | Stand-up | Verification UX copy | Officer actions + upload UI | Resolve (photo required) + verify | TC-17…21 |
| D12 _date_ | Sprint 2 review + retro | Demo to faculty mentor, feedback | Citizen dashboard | Upvotes, notes, points | Bug-fix verification |
| D13 _date_ | Sprint 3 planning | Ward grading formula | Officer desk queue | Escalation service + interval | TC-22 escalation |
| D14 _date_ | Stand-up | Data seed scenarios (36 issues) | Admin panel: overview + charts | Stats/scorecard endpoint, seed script | TC-23…24 |
| D15 _date_ | Stand-up | Docs: design sections | Admin users tab, polish, mobile | Admin routes: staff, assign, sweep | TC-25…26; production deploy (Atlas) |
| D16 _date_ | Final docs assembly | Final review of requirements vs build | Removed red, accessibility pass | Security hardening (Helmet CSP, rate limit) | Test report; recorded demo video |
| D17 _date_ | Submission | Presentation slides | Screenshots | Code freeze | Final smoke test on public URL |
| D18 _date_ | Sprint 4 planning from review feedback ("maps not working", languages, explainer) | Wrote Hindi + Kannada glossary for civic terms | Fixed map scroll trap, tile loading, page padding, collapsing nav | Fixed reload crash; timeline codes + translated seed data | Logged BUG-04…BUG-09, regression run |
| D19 _date_ | Stand-up | Wrote FIXBOT topics and section explanations | i18n provider, language switcher, all pages translated, FIXBOT UI | Fixed tile "Access denied" (Referrer-Policy), CSP for map tiles | Tested every role in EN / HI / KN |
| D20 _date_ | Sprint 4 review | Reviewed translations with native speakers | Colour map: layers, ward-grade zones, popups | Static API error messages for translation | New screenshots 01–13, re-recorded demo video |

## 10. Deployment

See [README.md](../README.md#deploy-public-link). Public URL: _https://fixproof-bengaluru.onrender.com (fill in after deploy)_ · Repo: _https://github.com/&lt;team&gt;/fixproof-bengaluru_

## 11. Screenshots

`docs/screenshots/`: 01 home · 02 live map · 03 verified issue · 04 disputed issue · 05 login · 06 citizen dashboard · 07 report form · 08 officer desk · 09 admin overview · 10 admin users · 11 live map in Hindi · 12 FIXBOT in Kannada · 13 satellite layer with ward-grade zones.

Demo video: `demo/out/fixproof-demo.mp4` (2:58).
