# FIXPROOF: Test Report

**Prepared by:** _Tester/Deployer name_ · **Build:** `main` · **Run date:** 9 Dec 2026
**Environment:** Node 24, MongoDB 7 (mongodb-memory-server), Windows 11. Browser checks on Microsoft Edge (Chromium) at 1440×900.

## 1. Summary

| Suite | Cases | Passed | Failed |
|---|---|---|---|
| Automated API (node:test + supertest) | 26 | 26 | 0 |
| Manual / scripted UI walkthrough (Playwright) | 20 | 20 | 0 |
| Language checks (EN / HI / KN) | 6 | 6 | 0 |
| **Total** | **52** | **52** | **0** |

Run: `npm test` (from the repo root).

## 2. Automated API tests: `server/test/api.test.js`

| ID | Area | Scenario | Expected | Result |
|---|---|---|---|---|
| TC-01 | Auth | Register with `role: admin` in the body | Created as **citizen**; email lower-cased; no password in the response | Pass |
| TC-02 | Auth | Weak password `short` | 400 | Pass |
| TC-03 | Auth | Duplicate email | 409 | Pass |
| TC-04 | Auth | Wrong password | 401 with generic message | Pass |
| TC-05 | Auth | `/me` with no token / bad token / officer token | 401 / 401 / officer + ward | Pass |
| TC-06 | RBAC | Officer tries to file a citizen report | 403 | Pass |
| TC-07 | RBAC | Citizen and officer call `/admin/users`; admin does too | 403, 403, 200 | Pass |
| TC-08 | RBAC | Indiranagar officer updates a Koramangala issue | 403 | Pass |
| TC-09 | RBAC | Officer creates an officer; admin creates one | 403; 201 with ward | Pass |
| TC-10 | Lifecycle | Citizen reports severity 5 with photo near Sony signal | Ward = Koramangala, officer assigned, code FP-n, SLA = 24 h | Pass |
| TC-11 | Validation | Pin in Mumbai | 400 "inside Bengaluru" | Pass |
| TC-12 | Security | Upload an SVG (script) as photo | 400, rejected | Pass |
| TC-13 | Duplicates | Nearby query 25 m away | New issue returned | Pass |
| TC-14 | Upvote | Other citizen +1; reporter self +1 | count = 1; 400 | Pass |
| TC-15 | Workflow | reported → in_progress directly | 400 illegal transition | Pass |
| TC-16 | Workflow | Acknowledge → start work | Statuses update | Pass |
| TC-17 | **Proof-of-fix** | Resolve **without** photo | 400 "photo … mandatory" | Pass |
| TC-18 | Proof-of-fix | Resolve with photo | status resolved, resolutionPhoto set | Pass |
| TC-19 | Verify | Non-reporter verifies | 403 | Pass |
| TC-20 | Verify | Reporter disputes | reopened, escalated, reopenCount = 1 | Pass |
| TC-21 | Verify | Re-fix + reporter confirms | verified, +5 points, timeline order correct | Pass |
| TC-22 | SLA | Force an overdue issue, run sweep twice | escalated once (idempotent), timeline entry added | Pass |
| TC-23 | Stats | `/api/stats` | 14 wards with grades, totals ≥ 36 | Pass |
| TC-24 | Queue | Officer queue sorted by priority; citizen asks for queue | own ward only, descending; 403 | Pass |
| TC-25 | Admin | Admin disables self | 400 | Pass |
| TC-26 | Admin | Disable an officer, then use their token | 401 immediately | Pass |

Console output of the last run:

```
▶ Authentication            ✔ TC-01 … TC-05
▶ Role-based access control ✔ TC-06 … TC-09
▶ Issue lifecycle with proof-of-fix ✔ TC-10 … TC-21
▶ SLA escalation and stats  ✔ TC-22 … TC-26
ℹ tests 26  ℹ pass 26  ℹ fail 0
```

## 3. UI walkthrough (scripted in `demo/record-demo.js`, recorded on video)

| ID | Step | Result |
|---|---|---|
| UI-01 | Home loads with live ticker, stats, ward report card | Pass |
| UI-02 | Live map + "Disputed" filter + issue detail with before/after + audit trail | Pass |
| UI-03 | Citizen login redirects to the citizen dashboard | Pass |
| UI-04 | "Use my GPS" pins the location and shows the detected ward | Pass |
| UI-05 | Duplicate warning appears for an open pothole within 75 m | Pass |
| UI-06 | Submitting a report redirects to the new issue (auto-assigned, 24 h SLA) | Pass |
| UI-07 | Officer desk shows only the officer's ward, priority-sorted | Pass |
| UI-08 | Acknowledge → Start work buttons update status and timeline | Pass |
| UI-09 | "Submit fix" with no photo shows the API refusal | Pass |
| UI-10 | Fix with photo → "Fixed (awaiting citizen)" | Pass |
| UI-11 | Citizen sees "ACTION NEEDED", rejects → reopened + escalated | Pass |
| UI-12 | Admin sees the escalation; users tab lists staff with open load | Pass |
| UI-13 | "? Explain" on a section opens FIXBOT with that section's explanation | Pass |
| UI-14 | FIXBOT answers typed questions in English, Hindi and Kannada ("what is SLA?", "ಗಡುವು ಎಂದರೇನು", "वार्ड ग्रेड कैसे") | Pass |
| UI-15 | Map: all tiles load in colour; 26 pins and 14 ward zones drawn | Pass |
| UI-16 | Map: scrolling over the map scrolls the page and shows a hint; wheel-zoom works after a click | Pass |
| UI-17 | Map: hovering a ward shows its grade; clicking it filters the list to that ward | Pass |
| UI-18 | Map: layer switch to Satellite / Terrain / OpenStreetMap and back | Pass |
| UI-19 | Map: pin popup shows photo, status, category, ward and link | Pass |
| UI-20 | Reloading an issue page while logged in as officer keeps working (no crash) | Pass |

## 3a. Language checks

| ID | Check | Result |
|---|---|---|
| L-01 | `en.js`, `hi.js`, `kn.js` have identical key sets (446+ keys, script check) | Pass |
| L-02 | Switching language updates every page, nav, footer, FIXBOT and past chat messages without reload | Pass |
| L-03 | Seeded issue titles, descriptions, landmarks and fix notes appear in Hindi / Kannada | Pass |
| L-04 | Timeline events, statuses, wards, categories and dates are localised (e.g. "9 दिस॰ 2026") | Pass |
| L-05 | API errors shown in the selected language (wrong password in Kannada, validation in Hindi) | Pass |
| L-06 | Officer flow (acknowledge, fix with photo) in Kannada; citizen verify and report in Hindi | Pass |

Console errors during the screenshot run of all 13 screens: **none**.

## 4. Defects found and fixed

| ID | Defect | Fix |
|---|---|---|
| BUG-01 | Navigating Home → Map after scrolling blanked the app (`TypeError: r is not a function`). Newer Chromium returns a Promise from `window.scrollTo`, and the effect returned it as a "cleanup". | Effect body wrapped in braces (`client/src/App.jsx`) |
| BUG-02 | Photo labels cropped in thumbnails | `background-position/object-position: left` |
| BUG-03 | Vite build failed on machines whose security policy blocks Rollup's native binary | `overrides` to `@rollup/wasm-node` in `client/package.json` |
| BUG-04 | Reloading an issue page as officer/admin crashed the whole app (blank page): the issue loaded before the login check finished and the officer panel read `user.role` of `null` | Panel renders only once the user is loaded; issue re-fetched when the user changes |
| BUG-05 | Scrolling the page over a map zoomed the map instead ("scroll trap") | Wheel-zoom off until the map is clicked; hint overlay explains it |
| BUG-06 | Map tiles partly grey after layout changes; map controls drawn over the sticky nav | `ResizeObserver` → `invalidateSize()`; map box isolated in its own stacking context |
| BUG-07 | Pages had no side padding (`.page` reset the `.wrap` padding) | Only vertical padding set on `.page` |
| BUG-08 | All map tiles showed "Access denied" | Helmet's default `Referrer-Policy: no-referrer` made tile servers refuse requests; set to `strict-origin-when-cross-origin`, Esri tiles with OpenStreetMap fallback |
| BUG-09 | Server failed to start after an edit (apostrophe inside a single-quoted string) | Fixed quoting; caught by `npm test` |
| BUG-10 | FIXBOT section explanations showed raw keys (keys contain dots) | Direct lookup for section ids |
| BUG-11 | Map layer menu: radio buttons stretched to full width | Scoped CSS for Leaflet control inputs |
| BUG-12 | "Mark fixed" without photo reported a note-field error first | Client checks photo first, then note length, with translated messages |
| CR-01 | Change request: remove red from the UI | Red replaced by light lilac `#d7c9ff` with dark text everywhere (CSS, map pins, seed photos) |
| CR-02 | Change request: whole app in English, Hindi and Kannada | i18n provider + 3 dictionaries; translated seed data; language-neutral timeline codes |
| CR-03 | Change request: "explain me" chatbot in every section | FIXBOT with "? Explain" buttons on every section |
| CR-04 | Change request: interactive colour map (Leaflet), not black and white | Grayscale filter removed; layers, ward-grade zones, tooltips, popups, scale |

## 5. Not covered / known limitations
- Ward detection uses the nearest ward centre, not official ward boundary polygons. Ward zones on the map are circles around those centres.
- Text typed by users (new reports, officer notes) is not machine-translated; it is shown as written.
- FIXBOT is rule-based: questions outside its 15 topics get a list of topics instead of an answer.
- Map tiles come from Esri / OpenStreetMap and need an internet connection.
- Proof photos are not checked for EXIF location or time. Citizen verification is the safeguard.
- No load testing. `/api/stats` aggregates in memory, which is fine for thousands of issues but not millions.
- Deployed-URL smoke test to be repeated by the Tester/Deployer after the Render deploy: _date / result_.
