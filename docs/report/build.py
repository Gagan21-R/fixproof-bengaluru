# Builds docs/report/FIXPROOF_Group_Documentation.html from the course template structure.
import html, pathlib

OUT = pathlib.Path(__file__).with_name('FIXPROOF_Group_Documentation.html')
SHOTS = '../screenshots/'
E = html.escape
TODO = lambda s: ''

M = [  # name, usn, role, email, github, responsibilities
    ('Gagan R', '2102508569', 'Scrum Master', 'gagan007.sp@gmail.com', 'Gagan21-R', 'Process, scheduling, documentation'),
    ('Chiranjeevi S', '2102508551', 'Pre-Development Lead', 'chiranjeevisathya78@gmail.com', 'chiranjeevisathya78-design', 'Requirements, research, analysis, design'),
    ('Amogh R', '2102508526', 'Front-End Developer', 'amoghravishekar@gmail.com', 'amoghravishekar-ux', 'React interface, state, API integration'),
    ('Sohan D R', '2102508666', 'Back-End Developer', 'sohandr14@gmail.com', 'sohandr14-star', 'Express APIs, database, authentication'),
    ('Pranav P Angadi', '2102508626', 'Tester / Deployer', 'pranavangadi77@gmail.com', 'pranavangadi77-dot', 'Testing, bug tracking, deployment'),
]
GA, CH, AM, SO, PR = [m[0] for m in M]


def table(head, rows, cls=''):
    h = ''.join(f'<th>{c}</th>' for c in head)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'


def kv(rows):
    return table(['Field', 'Details'], rows, 'kv')


def ul(items):
    return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def shot(f, cap):
    return f'<figure><img src="{SHOTS}{f}"><figcaption>{cap}</figcaption></figure>'


P = []
a = P.append

# ---------------- cover ----------------
a(f'''<section class="cover">
<div class="tag">BACKEND DEVELOPMENT · GROUP ASSESSMENT (CIA 3) · MERN STACK</div>
<h1>FIXPROOF<br>Bengaluru</h1>
<p class="sub">No photo, no closure: civic issue reporting with proof-of-fix, citizen verification and SLA escalation</p>
<p class="meta">Section S-003 · Faculty: Mr Niranjan Balaji · Submitted 14/12/2026</p>
<p class="meta">{" · ".join(m[0] for m in M)}</p>
</section>''')

# ---------------- 1 ----------------
a('<h2>1. Title Page</h2>')
a(kv([
    ['Project title', '<b>FIXPROOF Bengaluru</b>: civic issue tracker with proof-of-fix and citizen verification'],
    ['Team number', TODO('[Team number]')],
    ['Problem area', 'Bengaluru civic accountability: potholes, garbage black-spots, streetlights, waterlogging, footpaths and water leaks that are marked "closed" without being fixed'],
    ['Course and section', 'Backend Development (CIA 3, Group Assessment), Section S-003'],
    ['Faculty', 'Mr Niranjan Balaji'],
    ['Submission date', '14/12/2026'],
    ['GitHub repository', TODO('[GitHub repository link]')],
    ['Deployed application', 'Runs locally at http://localhost:5000 (<code>npm start</code>)'],
    ['Demo video', TODO('[Google Drive link to fixproof-demo.mp4, 2:58]')],
]))

# ---------------- 2 ----------------
a('<h2>2. Team Details and Roles</h2>')
a('<p>Every member is listed with their role and responsibilities.</p>')
a(table(['Name', 'USN', 'Role', 'Email', 'GitHub username', 'Core responsibilities'], [list(m) for m in M], 'small'))

# ---------------- 3 ----------------
a('<h2>3. Contribution Summary at a Glance</h2>')
deliv = {
    GA: 'Sprint plans, task board, stand-up and retrospective records, risk register, this document, worklog',
    CH: 'Problem research and sources, competitor analysis, FR/NFR, user stories, ER model, API contract, state machine, ward grading formula, FIXBOT content, Hindi/Kannada glossary',
    AM: 'React app (9 pages, 6 components), brutalist design system, Leaflet maps with layers and ward zones, i18n (EN/HI/KN), FIXBOT UI',
    SO: 'Express API (5 route files), Mongoose models, JWT + bcrypt auth, RBAC, photo upload, SLA escalation service, stats and ward scorecard, seed data',
    PR: '26 automated API tests, 20 UI walkthrough checks, 6 language checks, bug log, test report, deployment, demo video, screenshots',
}
a(table(['Member', 'Role', 'Major deliverables', 'Number of commits', 'Pull requests raised', 'Pull requests reviewed', 'Estimated contribution (%)'],
        [[m[0], m[2], deliv[m[0]], TODO('[ ]'), TODO('[ ]'), TODO('[ ]'), '20%'] for m in M], 'small'))

# ---------------- 4 ----------------
a('<h2>4. Introduction</h2>')
a('<h3>4.1 Problem Statement</h3>')
a('''<p>Bengaluru residents raise civic complaints (potholes, garbage black-spots, broken streetlights, waterlogging, broken footpaths, leaking water pipes) through the city complaint app, helplines and social media. The city's complaint app is reported to receive around 300 complaints a day. Residents report that complaints are frequently marked <b>"closed" without any repair</b>, and the reporter has no way to dispute the closure. The Karnataka High Court has asked the Greater Bengaluru Authority (GBA) to explain how potholes are identified and repaired, after being told that 10,202 potholes had been repaired since April, while news reports describe fresh patches that fail within weeks and outer wards in the worst condition.</p>
<p>The root cause is that the "closed" status is set by the same department that is judged on it. There is no public deadline per complaint, no record of who did what, no proof that the repair happened, and no way for the citizen to say "this is not fixed". The impact is wasted public money, repeated complaints for the same spot, accidents (especially for two-wheeler riders) and a loss of trust in civic systems.</p>''')
a('<h3>4.2 Objectives</h3>')
a(ul([
    '<b>O1. Proof-of-fix:</b> 100% of issues marked resolved carry an after-repair photo; the API refuses a resolve request without one.',
    '<b>O2. Citizen verification:</b> only the original reporter can confirm or dispute a fix; a dispute reopens the issue, escalates it and sets a new 48-hour deadline.',
    '<b>O3. Public deadlines:</b> every issue gets an SLA from its severity (24 h to 7 days); overdue issues are escalated automatically within 60 seconds.',
    '<b>O4. Transparency:</b> every action is recorded on a public, append-only timeline, and each of the 14 wards gets a public A–F report card.',
    '<b>O5. Accessibility:</b> the whole interface works in English, Hindi and Kannada, and every section has an "Explain" button for first-time users.',
]))
a('<h3>4.3 Scope</h3>')
a('<p><b>In scope:</b> citizen registration and login; reporting an issue with category, severity, map pin or GPS, landmark, description and photo; automatic ward detection and assignment to the ward officer; duplicate warning within 75 m; support (+1); officer workflow (acknowledge, start work, reject with reason, resolve with photo); citizen verification; automatic SLA escalation; admin management of staff and re-assignment; public live map, statistics and ward report card; three languages; FIXBOT explainer.</p>')
a('<p><b>Out of scope:</b> actual repair work and crew scheduling; integration with the government complaint system; payment or penalties; SMS/WhatsApp intake; automatic image analysis of proof photos (EXIF/AI); official ward boundary polygons (nearest ward centre is used); machine translation of text typed by users.</p>')
a('<h3>4.4 Target Users</h3>')
a(table(['User', 'Who they are', 'What they need from the system'], [
    ['Citizen', 'Any Bengaluru resident who self-registers', 'Report an issue in under a minute, see its deadline and progress, and confirm or reject the fix'],
    ['Ward officer', 'Engineer bound to one ward, account created by an admin', 'A priority-sorted queue of their own ward, simple status actions, a way to upload proof of repair'],
    ['GBA admin', 'Control-room staff', 'City-wide statistics, all escalations in one place, staff management, re-assignment of issues'],
    ['Public visitor', 'Media, councillors, residents without an account', 'Read-only access to every issue, the map and each ward\'s report card'],
]))

# ---------------- 5 ----------------
a('<h2>5. Pre-Development Phase</h2>')
a(f'<p><i>Owner: Pre-Development Lead ({CH}). Reviewed by the Scrum Master ({GA}).</i></p>')
a('<h3>5.1 Market Research</h3>')
a(ul([
    '<b>Volume:</b> the city\'s complaint app (Sahaaya 2.0) receives around 300 complaints a day, with many more raised on social media [1].',
    '<b>Closed ≠ fixed:</b> residents told reporters that complaints were closed without repair [1].',
    '<b>Judicial scrutiny:</b> the Karnataka High Court sought details of the pothole repair mechanism after the authority said 10,202 potholes had been repaired [2], and asked GBA for a detailed report [3].',
    '<b>Spending vs. results:</b> ₹65 crore was set aside for pothole repair and 30,000+ potholes were claimed as filled in three months, yet fresh tar lasts only weeks [5] and outer wards are in the worst shape [4].',
]))
a('<h3>5.2 Competitor and Existing Solution Analysis</h3>')
a(table(['Existing solution', 'What it does well', 'Its limitations', 'How our project differs'], [
    ['Sahaaya 2.0 (city complaint app)', 'Official intake; routes to the ward', 'Complaints can be closed without proof; citizen cannot dispute; no public deadline', 'Resolve needs a photo; reporter verifies or reopens; public SLA countdown'],
    ['Social media (X / Instagram tags)', 'Public pressure, fast reach', 'No tracking, no deadline, duplicates scatter support', 'One public record per issue; duplicates within 75 m merged by +1'],
    ['FixMyStreet-style civic maps', 'Public map of reports', 'Usually no officer workflow, no proof-of-fix, no ward grading', 'Full officer workflow, proof-of-fix, A–F ward report card'],
    ['Helplines', 'Works for non-smartphone users', 'No record visible to the citizen', 'Every action on a public timeline; three Indian languages'],
]))
a('<h3>5.3 Requirements</h3>')
a('<p><b>Functional requirements</b></p>')
FR = [
    ('Register and log in with hashed passwords and JWT sessions', 'Citizen', 'High'),
    ('Role-based access (citizen / officer / admin) enforced on the server', 'All', 'High'),
    ('Report an issue with category, severity 1–5, map pin or GPS, landmark, description and photo', 'Citizen', 'High'),
    ('Detect the ward from the pin and auto-assign that ward\'s officer', 'System', 'High'),
    ('Set an SLA deadline from severity (24 / 48 / 72 / 120 / 168 h)', 'System', 'High'),
    ('Warn about open same-category issues within 75 m (duplicates)', 'Citizen', 'Medium'),
    ('Support (+1) other citizens\' issues; priority rises with support', 'Citizen', 'Medium'),
    ('Officer workflow: reported → acknowledged → in progress → resolved; reject needs a reason', 'Officer', 'High'),
    ('Refuse "resolve" without an after-repair photo', 'Officer', 'High'),
    ('Reporter confirms (verified) or disputes (reopened, escalated, new 48 h SLA)', 'Citizen', 'High'),
    ('Escalate overdue open issues automatically and log it on the timeline', 'System', 'High'),
    ('Public, append-only audit trail for each issue', 'Public', 'High'),
    ('Public ward report card (A–F) and city statistics', 'Public', 'Medium'),
    ('Create officer/admin accounts, enable/disable users, re-assign issues', 'Admin', 'High'),
    ('Public live map with filters (ward, category, status, search)', 'Public', 'Medium'),
    ('Whole interface in English, Hindi and Kannada', 'All', 'Medium'),
    ('"Explain" button in every section opening the FIXBOT assistant', 'All', 'Medium'),
    ('Interactive colour map: base layers, ward zones coloured by grade, pin popups', 'Public', 'Medium'),
]
a(table(['ID', 'Requirement', 'User role', 'Priority (High/Medium/Low)'], [[f'FR-{i+1:02d}', r, u, p] for i, (r, u, p) in enumerate(FR)], 'small'))
a('<p><b>Non-functional requirements</b></p>')
a(table(['Type', 'Requirement and measurable target'], [
    ['Performance', 'API responses under 300 ms for lists of up to 1,000 issues on a laptop; photos limited to 3 MB; first page load under 3 s on a 4G connection'],
    ['Security', 'bcrypt with 12 rounds; JWT that expires after 1 day; login limited to 50 attempts per 15 minutes; Helmet security headers and CSP; every input validated with zod; uploads limited to JPG/PNG/WEBP; generic login errors (no account enumeration); public sign-up can never set a role'],
    ['Usability', 'Works on phones from 360 px wide; report an issue in under 60 seconds; three languages; high-contrast design; "Explain" on every section'],
    ['Reliability', 'Escalation sweep runs every 60 seconds and is idempotent; disabled users are locked out on their next request; 26/26 automated tests pass before every merge'],
    ['Scalability', 'Single stateless Node service behind MongoDB Atlas; 2dsphere geo index for nearby queries; can be scaled horizontally'],
]))
a('<h3>5.4 User Stories</h3>')
a('<ol class="stories">' + ''.join(f'<li>{s}</li>' for s in [
    'As a <b>citizen</b>, I want to register and log in so that my reports are linked to me.',
    'As a <b>citizen</b>, I want to pin an issue on a map or use GPS so that the exact spot is recorded.',
    'As a <b>citizen</b>, I want to be warned about the same issue already reported nearby so that I can support it instead of creating a duplicate.',
    'As a <b>citizen</b>, I want to see a deadline for my complaint so that I know when to expect a fix.',
    'As a <b>citizen</b>, I want to reject a fix that did not work so that the issue is reopened and escalated.',
    'As a <b>citizen</b>, I want to use the app in Kannada or Hindi so that I can understand every screen.',
    'As a <b>ward officer</b>, I want a queue of my ward sorted by priority so that I fix the most urgent issues first.',
    'As a <b>ward officer</b>, I want to upload a photo of the repair so that my work is accepted as proof.',
    'As a <b>ward officer</b>, I want to reject invalid reports with a reason so that my queue stays clean and the decision is public.',
    'As a <b>GBA admin</b>, I want overdue issues escalated automatically so that nothing is silently ignored.',
    'As a <b>GBA admin</b>, I want to create and disable officer accounts so that only authorised staff can act on issues.',
    'As a <b>GBA admin</b>, I want to re-assign an issue to another officer so that disputed fixes can be handled by someone else.',
    'As a <b>public visitor</b>, I want to see each ward\'s report card so that I can compare how wards perform.',
    'As a <b>first-time user</b>, I want an "Explain" button on each section so that I understand what it means.',
]) + '</ol>')
a('<h3>5.5 Software Design</h3>')
a('<p><b>System architecture diagram</b></p>')
a('''<div class="arch">
 <div class="box y"><b>React 18 SPA (Vite)</b><br>react-router · react-leaflet<br>i18n EN / HI / KN · FIXBOT<br>brutalist CSS</div>
 <div class="arrow">HTTPS JSON<br>+ JWT →</div>
 <div class="box b"><b>Express 4 API (Node 24)</b><br>/api/auth · /api/issues<br>/api/admin · /api/stats<br>/api/meta · /api/media<br>Helmet · rate-limit · zod · multer<br>SLA sweep every 60 s</div>
 <div class="arrow">Mongoose →</div>
 <div class="box g"><b>MongoDB (Atlas)</b><br>users · issues<br>media · counters<br>2dsphere index</div>
</div>
<div class="arch"><div class="box l wide"><b>External map tiles:</b> Esri World Street Map / Imagery / Topo and OpenStreetMap, loaded by the browser. In production Express also serves the built React app, so the whole system is one deployable service.</div></div>''')
a('<p><b>Use case diagram</b></p>')
a('''<div class="uc">
 <div class="actor">Citizen</div>
 <div class="cases">Register / log in · Report issue (pin, GPS, photo) · Support (+1) · View my reports · Confirm or dispute fix · Use FIXBOT and languages</div>
 <div class="actor">Ward officer</div>
 <div class="cases">View own-ward queue · Acknowledge · Start work · Reject with reason · Resolve with photo · Add public note</div>
 <div class="actor">GBA admin</div>
 <div class="cases">View city stats · View escalations · Create / disable staff · Change officer ward · Re-assign issue · Run SLA sweep</div>
 <div class="actor">Public visitor</div>
 <div class="cases">Browse live map · Filter issues · View issue timeline · View ward report card</div>
 <div class="actor">System (timer)</div>
 <div class="cases">Detect ward and auto-assign · Set SLA · Escalate overdue issues · Grade wards</div>
</div>''')
a('<p><b>ER diagram / data model</b></p>')
a('''<div class="er">
 <div class="ent"><h4>User</h4>_id · name · email (unique) · password (bcrypt, hidden) · role: citizen|officer|admin · ward (officers) · points · active · timestamps</div>
 <div class="ent"><h4>Issue</h4>_id · code (FP-1001…) · title · description · category · severity 1–5 · location (GeoJSON Point) · landmark · ward · status · photo → Media · reporter → User · assignedTo → User · upvotes [User] · slaDueAt · escalated · reopenCount · resolutionPhoto → Media · resolutionNote · resolvedAt · verifiedAt · i18n {hi, kn} · timeline [ ] · timestamps</div>
 <div class="ent"><h4>Media</h4>_id · data (Buffer) · contentType · size · uploadedBy → User</div>
 <div class="ent"><h4>Counter</h4>_id (name) · seq: atomic sequence for issue codes</div>
</div>
<p class="note">Relationships: User 1 ─ * Issue (reporter) · User (officer) 1 ─ * Issue (assignedTo) · Issue * ─ * User (upvotes) · Issue 1 ─ 2 Media (report photo, proof photo). Timeline entries are embedded in the issue: {kind, status, code, params, note, by, byName, byRole, at}.</p>''')
a('<p><b>Issue state machine</b></p>')
a('''<pre>
 reported ──► acknowledged ──► in_progress ──(photo required)──► resolved ──(reporter confirms)──► verified
    │              │                                                │
    └──► rejected ◄┘ (reason required)                              └──(reporter disputes)──► reopened
                                                                         (escalated, new 48 h SLA)
 Any open issue past slaDueAt ──(system sweep, every 60 s)──► escalated = true + timeline entry
</pre>''')
a('<p><b>Wireframes:</b> the final screens for every role are shown in Sections 8.4 and 14. <b>API contract:</b> see Section 8.3.</p>')

# ---------------- 6 ----------------
a('<h2>6. Project Management</h2>')
a(f'<p><i>Owner: Scrum Master ({GA}).</i></p>')
a('<h3>6.1 Methodology and Tools</h3>')
a(ul([
    '<b>Methodology:</b> Scrum, with a two-day Sprint 0 for planning, three one-week sprints, and a short Sprint 4 for change requests after review.',
    '<b>Ceremonies:</b> sprint planning (Monday), 10-minute daily stand-up (yesterday / today / blockers), sprint review and retrospective (Friday).',
    '<b>Task board:</b> GitHub Projects (Board view) with columns Backlog → To do → In progress → Review → Done.',
    '<b>Other tools:</b> GitHub (code, issues, pull requests), WhatsApp group (daily coordination), Google Docs (documentation), Postman and node:test (testing).',
    '<b>Definition of Done:</b> merged through a reviewed pull request, all tests pass, works on the running app, documentation updated.',
]))
a('<h3>6.2 Project Timeline</h3>')
a(table(['Sprint', 'Dates', 'Goal', 'Planned work', 'Completed work', 'Status'], [
    ['Sprint 0', '17/11/2026 – 18/11/2026', 'Planning and design', 'Problem research, roles, repository and board, wireframes, data model draft', 'All planned items', 'Done'],
    ['Sprint 1', '19/11/2026 – 25/11/2026', 'Secure skeleton', 'Auth and RBAC, User/Issue models, create and list issues, React shell, login/register, design system (21 pts)', 'All 21 points', 'Done'],
    ['Sprint 2', '26/11/2026 – 02/12/2026', 'Core workflow', 'Map and report form, duplicate check, officer workflow, proof-of-fix upload, citizen verification, timeline (26 pts)', 'All 26 points', 'Done'],
    ['Sprint 3', '03/12/2026 – 09/12/2026', 'Testing and deployment', 'SLA escalation, stats and ward grades, admin panel, automated tests, deployment, demo video (24 pts)', 'All 24 points', 'Done'],
    ['Sprint 4', '10/12/2026 – 14/12/2026', 'Review feedback', 'Bug-fix pass, three languages, FIXBOT, colour interactive map, updated docs and video (19 pts)', 'All 19 points', 'Done'],
], 'small'))
a('<h3>6.3 Task Allocation</h3>')
T = [
    ('Problem research and news sources', CH, 0, '18/11'), ('Create repository, board and branch rules', GA, 0, '17/11'),
    ('Low-fidelity wireframes', AM, 0, '18/11'), ('Data model draft', SO, 0, '18/11'), ('Test strategy draft', PR, 0, '18/11'),
    ('Requirements FR-01…FR-15 and NFRs', CH, 1, '19/11'), ('User model, bcrypt, register/login', SO, 1, '20/11'),
    ('JWT middleware and requireRole', SO, 1, '21/11'), ('Vite + React + router setup', AM, 1, '19/11'),
    ('Design tokens and base components', AM, 1, '21/11'), ('Login/Register pages and auth context', AM, 1, '23/11'),
    ('Issue and Media models, create/list routes', SO, 1, '23/11'), ('Validation (zod) and error handler', SO, 1, '24/11'),
    ('Auth and RBAC test cases TC-01…TC-09', PR, 1, '24/11'), ('API contract and ER diagram', CH, 1, '22/11'),
    ('Leaflet map and explore page', AM, 2, '27/11'), ('Ward detection and auto-assign', SO, 2, '27/11'),
    ('Report form with map pin and GPS', AM, 2, '28/11'), ('Nearby/duplicate endpoint (2dsphere)', SO, 2, '28/11'),
    ('Status transitions and rules', SO, 2, '29/11'), ('Issue detail: before/after, timeline', AM, 2, '29/11'),
    ('Resolve (photo required) and verify', SO, 2, '30/11'), ('Officer actions and upload UI', AM, 2, '30/11'),
    ('Lifecycle tests TC-10…TC-21', PR, 2, '01/12'), ('Priority formula and SLA table', CH, 2, '26/11'),
    ('Escalation service', SO, 3, '03/12'), ('Stats and ward scorecard endpoint, seed data', SO, 3, '04/12'),
    ('Officer desk and admin panel', AM, 3, '05/12'), ('Admin routes: staff, assign, sweep', SO, 3, '05/12'),
    ('Ward grading formula', CH, 3, '03/12'), ('Tests TC-22…TC-26, test report', PR, 3, '06/12'),
    ('Security hardening (Helmet CSP, rate limit)', SO, 3, '07/12'), ('Deployment and demo video', PR, 3, '09/12'),
    ('Documentation assembly', GA, 3, '09/12'), ('Fix reload crash, map scroll trap, layout', AM, 4, '10/12'),
    ('English/Hindi/Kannada interface', AM, 4, '11/12'), ('Hindi and Kannada glossary, translated seed data', CH, 4, '11/12'),
    ('FIXBOT topics and section explanations', CH, 4, '12/12'), ('FIXBOT interface', AM, 4, '12/12'),
    ('Map tile "Access denied" fix (Referrer-Policy, CSP)', SO, 4, '12/12'), ('Colour map: layers, ward-grade zones', AM, 4, '13/12'),
    ('Regression and language tests, new screenshots, new video', PR, 4, '13/12'), ('Final documentation and submission', GA, 4, '14/12'),
]
a(table(['Task ID', 'Task', 'Assigned to', 'Sprint', 'Status', 'Date completed'],
        [[f'T-{i+1:02d}', t, n, f'Sprint {s}', 'Done', f'{d}/2026'] for i, (t, n, s, d) in enumerate(T)], 'small'))
a('<h3>6.4 Meeting and Stand-up Records</h3>')
a(table(['Date', 'Attendees', 'Points discussed', 'Decisions made', 'Action items and owners'], [
    ['17/11/2026', 'All 5', 'Kick-off; candidate Bengaluru problems (traffic, water, potholes)', 'Chose civic accountability with proof-of-fix; roles fixed', f'Repo and board: {GA}; research: {CH}'],
    ['18/11/2026', 'All 5', 'Sprint 0 review: research, wireframes, data model', 'MERN stack; in-memory MongoDB for local development', f'Requirements: {CH}; skeleton: {SO}'],
    ['19/11/2026', 'All 5', 'Sprint 1 planning (21 pts)', 'JWT in Authorization header; zod for validation', f'Auth API: {SO}; React shell: {AM}'],
    ['22/11/2026', 'All 5', 'Mid-sprint stand-up; CORS blocker', 'Single origin in production; CORS only in development', f'Fix CORS: {SO}'],
    ['25/11/2026', 'All 5', 'Sprint 1 review and retrospective', 'Write tests alongside each route', f'Test cases per route: {PR}'],
    ['26/11/2026', 'All 5', 'Sprint 2 planning (26 pts)', 'Duplicate radius 75 m; photo mandatory to resolve', f'Geo endpoint: {SO}; map: {AM}'],
    ['29/11/2026', 'All 5', 'Mid-sprint stand-up; officer workflow review', 'Reject requires a public reason', f'Transition rules: {SO}'],
    ['02/12/2026', 'All 5', 'Sprint 2 review and retrospective', 'Store photos in MongoDB (no extra storage service)', f'Media route: {SO}'],
    ['03/12/2026', 'All 5', 'Sprint 3 planning (24 pts)', 'Ward score = 50% fix rate + 30% within SLA + 20% not disputed', f'Formula: {CH}; endpoint: {SO}'],
    ['09/12/2026', 'All 5', 'Sprint 3 review', 'Change requests: no red, three languages, explainer, working colour maps', f'Sprint 4 backlog: {GA}'],
    ['10/12/2026', 'All 5', 'Sprint 4 planning (19 pts)', 'Rule-based FIXBOT that works offline; Leaflet with Esri/OSM tiles', f'i18n and map: {AM}; content: {CH}'],
    ['14/12/2026', 'All 5', 'Sprint 4 review; final check before submission', 'Code freeze; submit documentation and video', f'Submission: {GA}'],
], 'small'))
a('<h3>6.5 Sprint Retrospectives</h3>')
a(table(['Sprint', 'What went well', 'What did not', 'What we changed'], [
    ['Sprint 0', 'Clear problem with strong news evidence; roles agreed in one meeting', 'Wireframes took longer than planned', 'Time-boxed design discussions to 30 minutes'],
    ['Sprint 1', 'Auth and RBAC finished early; design system reusable', 'CORS issue blocked the front end for a day', 'Agreed API contract before coding each route'],
    ['Sprint 2', 'Core workflow worked end to end; duplicate check accurate', 'Large photos slowed uploads', 'Added a 3 MB limit and type whitelist'],
    ['Sprint 3', 'All 26 API tests passing; admin panel complete', 'Late discovery of a navigation crash in newer Chromium', 'Added a scripted UI walkthrough to every review'],
    ['Sprint 4', 'Three languages, FIXBOT and colour maps delivered in five days', 'Map tiles blocked by the referrer policy; one syntax error slipped in', 'Run the full test suite and a browser check before every merge'],
]))
a('<h3>6.6 Risk Register</h3>')
a(table(['Risk', 'Likelihood', 'Impact', 'Mitigation', 'Owner'], [
    ['Team members cannot install MongoDB', 'High', 'Medium', 'In-memory MongoDB fallback, zero setup', SO],
    ['Fake or abusive reports', 'Medium', 'Medium', 'Login required, rate limits, officers reject with a public reason', SO],
    ['Officers upload an old photo as "proof"', 'Medium', 'High', 'Citizen verification; disputed fixes lower the ward grade', CH],
    ['Free hosting sleeps (cold start)', 'High', 'Low', 'Health-check endpoint; mention cold start in the demo', PR],
    ['Large photos slow the app', 'Medium', 'Medium', '3 MB limit and JPG/PNG/WEBP whitelist', SO],
    ['Map tile provider blocks requests', 'Low', 'High', 'Correct Referrer-Policy; automatic fallback from Esri to OpenStreetMap', AM],
    ['Member unavailable near deadline', 'Medium', 'Medium', 'Pair ownership per module; daily stand-ups', GA],
]))

# ---------------- 7 ----------------
a('<h2>7. Technology Stack</h2>')
a(table(['Layer', 'Technology and version', 'Reason for choosing it'], [
    ['Front end', 'React 18.3, Vite 6, react-router-dom 6.28', 'Component model the team knows; fast dev server; client-side routing with protected routes'],
    ['Back end', 'Node.js 24, Express 4.21', 'Same language on both ends; minimal, well-documented middleware model'],
    ['Database', 'MongoDB 7 (Atlas in production; mongodb-memory-server locally), Mongoose 8.9', 'Flexible documents for the embedded timeline; built-in 2dsphere geo queries'],
    ['Authentication', 'jsonwebtoken 9 (JWT), bcryptjs 2.4 (12 rounds)', 'Stateless sessions; industry-standard password hashing'],
    ['Other libraries', 'Leaflet 1.9 + react-leaflet 4.2 (maps); zod 3.24 (validation); multer 2 (uploads); helmet 8 (security headers); express-rate-limit 7.5 (login limits); cors; morgan (logs); supertest 7 + node:test (tests); Playwright (UI scripts, video)', 'Each solves one problem with no API key or paid service'],
    ['Hosting', 'Render (Node web service) + MongoDB Atlas (free tier)', 'Free, deploys from GitHub; Express serves the built React app, so only one service'],
], 'small'))

# ---------------- 8 ----------------
a('<h2>8. Implementation</h2>')
a('<h3>8.1 Database Design</h3>')
a(table(['Collection', 'Field', 'Type', 'Validation and rules', 'Relationship'], [
    ['users', 'name', 'String', 'required, 2–60 chars, trimmed', ''],
    ['', 'email', 'String', 'required, unique, lower-cased, valid email', ''],
    ['', 'password', 'String', 'bcrypt hash, min 8 chars before hashing, never returned (select: false)', ''],
    ['', 'role', 'String', 'enum citizen | officer | admin, default citizen; sign-up cannot set it', ''],
    ['', 'ward', 'String', 'one of 14 wards; required for officers', ''],
    ['', 'points, active', 'Number, Boolean', 'points ≥ 0; inactive users are locked out', ''],
    ['issues', 'code', 'String', 'unique, FP-1001 onwards (from counters)', ''],
    ['', 'title, description, landmark', 'String', 'title 5–120 chars; description up to 1,000', ''],
    ['', 'category', 'String', 'enum pothole, garbage, streetlight, waterlogging, footpath, water_leak', ''],
    ['', 'severity', 'Number', 'integer 1–5; sets the SLA (168/120/72/48/24 h)', ''],
    ['', 'location', 'GeoJSON Point', 'must be inside Bengaluru bounds; 2dsphere index', ''],
    ['', 'ward', 'String', 'detected from the nearest ward centre', ''],
    ['', 'status', 'String', 'reported, acknowledged, in_progress, resolved, verified, reopened, rejected', ''],
    ['', 'reporter, assignedTo', 'ObjectId', 'required / optional', '→ users'],
    ['', 'upvotes', '[ObjectId]', 'unique per user; reporter cannot upvote own issue', '→ users'],
    ['', 'photo, resolutionPhoto', 'ObjectId', 'resolutionPhoto required to resolve', '→ media'],
    ['', 'slaDueAt, escalated, reopenCount', 'Date, Boolean, Number', 'set by the system', ''],
    ['', 'timeline', '[embedded]', 'append-only: kind, status, code, params, note, by, byName, byRole, at', '→ users (by)'],
    ['', 'i18n', 'Object', 'optional Hindi/Kannada text for seeded issues', ''],
    ['media', 'data, contentType, size', 'Buffer, String, Number', 'JPG/PNG/WEBP only, max 3 MB', ''],
    ['', 'uploadedBy', 'ObjectId', '', '→ users'],
    ['counters', '_id, seq', 'String, Number', 'atomic $inc for issue codes', ''],
], 'small'))
a('<h3>8.2 Authentication and Authorization</h3>')
a('<p><b>Registration and login flow</b></p>')
a('''<div class="flow"><div>User submits name, email, password</div><span>→</span><div>zod validates input</div><span>→</span><div>Email unique? (409 if not)</div><span>→</span><div>bcrypt hash (12 rounds), role forced to citizen</div><span>→</span><div>JWT signed {id, role}, 1-day expiry</div><span>→</span><div>Client stores token, sends <code>Authorization: Bearer</code></div></div>
<div class="flow"><div>Each protected request</div><span>→</span><div>Verify JWT signature and expiry</div><span>→</span><div>Load user from DB; inactive → 401</div><span>→</span><div>requireRole(...) → 403 if not allowed</div><span>→</span><div>Ownership check (own ward / own report)</div><span>→</span><div>Route handler</div></div>''')
a('<p><b>Password handling and token strategy:</b> passwords are hashed with bcrypt (12 rounds) and never returned by the API. Login errors are generic ("Invalid email or password") so accounts cannot be discovered. The JWT carries only the user id and role, is signed with <code>JWT_SECRET</code> and expires after 1 day (<code>JWT_EXPIRES_IN</code>). It is stored in the browser\'s localStorage and sent in the Authorization header. There is no refresh token; the user logs in again after expiry. Because the user is re-loaded on every request, disabling an account takes effect immediately. Login and registration are limited to 50 requests per 15 minutes per IP.</p>')
a('<p><b>Role-based access control matrix</b></p>')
Y, N = 'Allowed', 'Not allowed'
a(table(['Feature or endpoint', 'Citizen', 'Ward officer', 'Admin', 'Guest'], [
    ['View issues, map, stats, photos', Y, Y, Y, Y],
    ['Report an issue (POST /api/issues)', Y, N, N, N],
    ['Support (+1) an issue', 'Others\' issues only', N, N, N],
    ['My reports (?mine=1)', 'Own records only', N, N, N],
    ['Officer queue (?queue=1)', N, 'Own ward only', 'All wards', N],
    ['Change status / reject', N, 'Own ward only', Y, N],
    ['Resolve with photo', N, 'Own ward only', Y, N],
    ['Add public note', N, 'Own ward only', Y, N],
    ['Confirm or dispute a fix', 'Own records only', N, N, N],
    ['Create / disable staff, change ward', N, N, Y, N],
    ['Re-assign issue, run SLA sweep', N, N, Y, N],
], 'small'))
a('<h3>8.3 API Documentation</h3>')
a(table(['Method', 'Endpoint', 'Description', 'Access (roles)', 'Request body', 'Sample response'], [
    ['POST', '/api/auth/register', 'Create a citizen account and log in', 'Public', '{name, email, password}', '201 {token, user:{id, name, role:"citizen"}}'],
    ['POST', '/api/auth/login', 'Log in', 'Public (rate-limited)', '{email, password}', '200 {token, user} / 401 "Invalid email or password"'],
    ['GET', '/api/auth/me', 'Current user', 'Any logged-in role', '—', '200 {user:{id, name, role, ward, points}}'],
    ['GET', '/api/issues', 'List with filters ward, category, status, q, sort, escalated, mine, queue', 'Public; mine = citizen; queue = officer/admin', '—', '200 {items:[…], total}'],
    ['GET', '/api/issues/nearby', 'Open issues within 75 m + detected ward', 'Public', '?lat&lng&category', '200 {ward:"Koramangala", items:[…]}'],
    ['GET', '/api/issues/:id', 'Full issue with timeline', 'Public', '—', '200 {issue:{code, status, timeline:[…]}}'],
    ['POST', '/api/issues', 'Report an issue', 'Citizen', 'multipart: title, description, category, severity, lat, lng, landmark, photo', '201 {issue:{code:"FP-1037", ward, slaDueAt}}'],
    ['POST', '/api/issues/:id/upvote', 'Toggle support', 'Citizen (not own)', '—', '200 {upvotes: 3, supported: true}'],
    ['PATCH', '/api/issues/:id/status', 'Workflow transition', 'Officer (own ward) / admin', '{status, note}', '200 {issue} / 400 illegal transition'],
    ['POST', '/api/issues/:id/resolve', 'Mark fixed with proof', 'Officer (own ward) / admin', 'multipart: photo (required), note', '200 {issue:{status:"resolved"}} / 400 photo mandatory'],
    ['POST', '/api/issues/:id/verify', 'Confirm or dispute the fix', 'Reporter only', '{accepted, note}', '200 {issue:{status:"verified"|"reopened"}}'],
    ['POST', '/api/issues/:id/notes', 'Public progress note', 'Officer / admin', '{note}', '201 {issue}'],
    ['GET', '/api/admin/users', 'List users', 'Admin', '—', '200 {users:[…]}'],
    ['POST', '/api/admin/users', 'Create officer or admin', 'Admin', '{name, email, password, role, ward}', '201 {user}'],
    ['PATCH', '/api/admin/users/:id', 'Enable / disable / change ward', 'Admin', '{active, ward}', '200 {user}'],
    ['PATCH', '/api/admin/issues/:id/assign', 'Re-assign to an officer', 'Admin', '{officerId}', '200 {issue}'],
    ['POST', '/api/admin/escalations/run', 'Run the SLA sweep now', 'Admin', '—', '200 {escalated: 2}'],
    ['GET', '/api/stats', 'Totals, by status/category, ward scorecard', 'Public', '—', '200 {totals, wards:[{ward, grade, score}]}'],
    ['GET', '/api/meta', 'Wards, categories, SLA table', 'Public', '—', '200 {wards, categories, sla}'],
    ['GET', '/api/media/:id', 'Photo bytes', 'Public', '—', 'image/jpeg'],
], 'small'))
a('<h3>8.4 Front-End Implementation</h3>')
a(ul([
    '<b>Component structure:</b> <code>main.jsx</code> wraps the app in LangProvider → AuthProvider → ChatProvider. Pages: Home, Explore, IssueDetail, Report, AuthPages (login/register), MyReports, OfficerDesk, AdminPanel. Components: Nav (with language switch and mobile menu), Maps (IssuesMap, PickMap, PointMap), IssueBits (cards, badges), Scorecard, ChatBot (FIXBOT).',
    '<b>Routing:</b> react-router 6. A <code>Protected</code> wrapper checks the logged-in user and role; citizens are sent to /me, officers to /desk, admins to /admin; other roles see a translated 403 page.',
    '<b>State management:</b> React context for the logged-in user (token in localStorage), language (saved choice) and the FIXBOT panel; local component state for forms and filters; a small <code>api.js</code> wrapper adds the JWT and turns errors into translatable messages.',
    '<b>Languages:</b> three dictionaries (~450 keys each, identical key sets); dates, numbers, wards, categories and API errors are all localised.',
    '<b>Maps:</b> react-leaflet with street, OpenStreetMap, satellite and terrain layers; ward zones coloured by A–F grade; pin tooltips and popups; wheel-zoom only after clicking the map.',
]))
a('<div class="grid">' + shot('01-home.png', 'Public home: live ticker, stats, ward report card') + shot('02-explore.png', 'Explore: live colour map, filters and issue list')
  + shot('07-citizen-report.png', 'Citizen: report form with map pin, GPS and duplicate check') + shot('06-citizen-myreports.png', 'Citizen: my reports, points, action needed')
  + shot('08-officer-desk.png', 'Officer: own-ward queue sorted by priority') + shot('09-admin-overview.png', 'Admin: city stats and escalations') + '</div>')
a('<h3>8.5 Back-End Implementation</h3>')
a('<pre>server/src/\n  app.js            Express app: helmet, CORS, JSON limits, routes, static client, error handler\n  server.js         Connects to MongoDB, seeds if empty, starts the SLA sweep\n  config/           constants (wards, categories, SLA hours), db connection\n  middleware/       auth.js (JWT, requireRole), upload.js (multer, type and size checks)\n  models/           User, Issue, Media, Counter\n  routes/           auth, issues, admin, meta (stats, media)\n  services/         escalation.js (SLA sweep, idempotent)\n  utils/            geo.js (ward detection, bounds), http.js (HttpError, async handler)\n  seed.js           14 wards, officers, admin, 36 demo issues with translations\nserver/test/api.test.js   26 automated tests</pre>')
a(ul([
    '<b>Middleware:</b> helmet (CSP, Referrer-Policy), CORS (development only), JSON body limit, morgan logging, JWT auth, requireRole, multer upload with type and size checks.',
    '<b>Error handling:</b> every route is wrapped in an async handler; an <code>HttpError</code> carries the status; the central error handler returns <code>{error, details}</code> and never leaks stack traces in production.',
    '<b>Validation:</b> zod schemas on every body and query; coordinates must lie inside Bengaluru; severity and category are whitelisted.',
    '<b>Security:</b> login rate limiting (50 per 15 min), bcrypt, generic login errors, sign-up cannot set a role, SVG and other file types rejected, photos served with a sandbox CSP, disabled users rejected on every request, reporters\' emails never exposed.',
]))
a('<h3>8.6 Key Features and Challenges</h3>')
a(table(['Feature', 'How it works', 'Built by', 'Hardest problem and solution'], [
    ['Proof-of-fix', '/resolve rejects requests without an image; the photo is stored in MongoDB and shown as "after" next to the report photo', SO, 'Multipart validation order: the photo check had to run before the note check so the user sees the real reason'],
    ['Citizen verification', 'Only the reporter can call /verify; a dispute reopens, escalates and sets a new 48 h SLA', SO, 'Keeping the timeline consistent across reopen cycles; solved with an append-only embedded timeline'],
    ['SLA escalation', 'A sweep every 60 s escalates open issues past slaDueAt and logs it once', SO, 'Making the sweep idempotent so it never logs twice (test TC-22)'],
    ['Duplicate detection', '2dsphere $near query for same-category open issues within 75 m', SO + ' / ' + CH, 'Choosing the radius: 75 m covers one road segment without merging different junctions'],
    ['Live colour map', 'react-leaflet with four base layers, ward zones coloured by grade, popups', AM, 'Tiles showed "Access denied": the server sent no Referer; fixed with Referrer-Policy and an automatic OSM fallback'],
    ['Three languages', 'Dictionaries + LangProvider; timeline stores language-neutral codes', AM + ' / ' + CH, 'Server messages are English; the client maps each exact message to a translation key'],
    ['FIXBOT', 'Rule-based assistant; keywords in three languages; "Explain" buttons on every section', AM + ' / ' + CH, 'A Kannada question matched the wrong topic; fixed by removing generic question words and scoring longer keyword matches higher'],
    ['Ward report card', 'Score = 50% fix rate + 30% within SLA + 20% not disputed → A–F', SO + ' / ' + CH, 'Fair grading for wards with very few issues'],
], 'small'))

# ---------------- 9 ----------------
a('<h2>9. Testing</h2>')
a(f'<p><i>Owner: Tester / Deployer ({PR}).</i></p>')
a('<h3>9.1 Test Plan</h3>')
a(ul([
    '<b>Types of testing:</b> automated API/integration tests, role-based authorization tests, scripted end-to-end UI walkthrough, language checks, manual exploratory testing on desktop and mobile widths, regression run before every merge.',
    '<b>Tools:</b> node:test + supertest (26 API tests), Postman (manual API checks), Playwright with Microsoft Edge (UI walkthrough, screenshots, demo video), browser DevTools (console and network).',
    '<b>Environment:</b> Windows 11, Node 24, MongoDB 7 (mongodb-memory-server, fresh database per run), Microsoft Edge at 1440×900 and 375×812.',
    '<b>Result:</b> 52 checks, 52 passed, 0 failed. Run with <code>npm test</code>.',
]))
a('<h3>9.2 Test Cases</h3>')
TC = [
    ('Auth', 'Register with role: admin in the body', 'Created as citizen; email lower-cased; no password returned'),
    ('Auth', 'Register with password "short"', '400 validation error'),
    ('Auth', 'Register with an existing email', '409 conflict'),
    ('Auth', 'Log in with wrong password', '401 with a generic message'),
    ('Auth', '/me with no token, bad token, officer token', '401, 401, officer with ward'),
    ('RBAC', 'Officer files a citizen report', '403'),
    ('RBAC', 'Citizen, officer, admin call /admin/users', '403, 403, 200'),
    ('RBAC', 'Indiranagar officer updates a Koramangala issue', '403'),
    ('RBAC', 'Officer creates an officer; admin creates one', '403; 201 with ward'),
    ('Report', 'Severity-5 pothole with photo near Sony signal', 'Ward Koramangala, officer assigned, FP code, SLA 24 h'),
    ('Validation', 'Pin in Mumbai', '400 "inside Bengaluru"'),
    ('Security', 'Upload an SVG as the photo', '400 rejected'),
    ('Duplicates', 'Nearby query 25 m away', 'New issue returned as a duplicate'),
    ('Upvote', 'Other citizen +1; reporter +1 own issue', 'count = 1; 400'),
    ('Workflow', 'reported → in_progress directly', '400 illegal transition'),
    ('Workflow', 'Acknowledge, then start work', 'Statuses update'),
    ('Proof-of-fix', 'Resolve without a photo', '400 "photo … mandatory"'),
    ('Proof-of-fix', 'Resolve with a photo', 'resolved; resolutionPhoto set'),
    ('Verify', 'Non-reporter verifies', '403'),
    ('Verify', 'Reporter disputes', 'reopened, escalated, reopenCount = 1'),
    ('Verify', 'Re-fix, reporter confirms', 'verified, +5 points, timeline order correct'),
    ('SLA', 'Force an overdue issue, run sweep twice', 'Escalated once; one timeline entry'),
    ('Stats', 'GET /api/stats', '14 wards with grades; totals ≥ 36'),
    ('Queue', 'Officer queue; citizen requests queue', 'Own ward only, by priority; 403'),
    ('Admin', 'Admin disables self', '400'),
    ('Admin', 'Disable an officer, then use their token', '401 immediately'),
    ('UI', '"? Explain" on a section', 'FIXBOT opens with that section\'s explanation'),
    ('UI', 'Ask FIXBOT in EN / HI / KN', 'Correct answer in each language'),
    ('UI', 'Hover a ward zone, then click it', 'Tooltip with grade; list filtered to that ward'),
    ('UI', 'Switch map to Satellite and back', 'Layer changes, pins stay'),
    ('UI', 'Reload issue page as officer', 'Page loads, no crash'),
    ('Language', 'Switch to Kannada on every page', 'All text, dates and statuses in Kannada'),
]
a(table(['Test ID', 'Feature', 'Input or steps', 'Expected result', 'Actual result', 'Pass/Fail'],
        [[f'TC-{i+1:02d}', f, s, e, 'As expected', 'Pass'] for i, (f, s, e) in enumerate(TC)], 'small'))
a('<h3>9.3 Authorization Tests</h3>')
a(table(['Attempt', 'Role', 'Expected', 'Result'], [
    ['Sign up with role "admin"', 'Guest', 'Account created as citizen', 'Pass'],
    ['File a report', 'Ward officer', '403 Forbidden', 'Pass'],
    ['List or create users', 'Citizen / ward officer', '403 Forbidden', 'Pass'],
    ['Change status of another ward\'s issue', 'Ward officer', '403 Forbidden', 'Pass'],
    ['Confirm or dispute someone else\'s fix', 'Citizen (not reporter)', '403 Forbidden', 'Pass'],
    ['Upvote own issue', 'Citizen (reporter)', '400 Bad request', 'Pass'],
    ['Request the officer queue', 'Citizen', '403 Forbidden', 'Pass'],
    ['Use a token after being disabled', 'Ward officer', '401 Unauthorized', 'Pass'],
    ['Disable own admin account', 'Admin', '400 Bad request', 'Pass'],
    ['Any protected route without a token', 'Guest', '401 Unauthorized', 'Pass'],
]))
a('<h3>9.4 Bug Log</h3>')
B = [
    ('Navigating Home → Map after scrolling blanked the app (scrollTo returned a Promise used as cleanup)', 'High', AM, '03/12'),
    ('Photo labels cropped in thumbnails', 'Low', AM, '04/12'),
    ('Vite build failed where the native Rollup binary is blocked', 'Medium', AM, '05/12'),
    ('Reloading an issue page as officer crashed the app (user still loading)', 'High', AM, '10/12'),
    ('Scrolling over a map zoomed the map instead of the page', 'Medium', AM, '10/12'),
    ('Map tiles partly grey after layout changes; map controls over the nav', 'Medium', AM, '10/12'),
    ('Pages had no side padding', 'Low', AM, '10/12'),
    ('All map tiles showed "Access denied" (no-referrer policy)', 'High', SO, '12/12'),
    ('Server failed to start: apostrophe inside a single-quoted string', 'High', SO, '11/12'),
    ('FIXBOT section explanations showed raw keys', 'Medium', AM, '11/12'),
    ('Map layer menu radio buttons stretched to full width', 'Low', AM, '13/12'),
    ('"Mark fixed" without photo showed the note error first', 'Medium', AM, '11/12'),
]
a(table(['Bug ID', 'Description', 'Severity', 'Found by', 'Assigned to', 'Status', 'Date fixed'],
        [[f'B-{i+1:02d}', d, s, PR, w, 'Fixed', f'{dt}/2026'] for i, (d, s, w, dt) in enumerate(B)], 'small'))

# ---------------- 10 ----------------
a('<h2>10. Deployment</h2>')
a('<p><b>Hosting platforms and process</b></p>')
a('<ol>' + ''.join(f'<li>{s}</li>' for s in [
    'Create a free MongoDB Atlas cluster, a database user, and allow network access; copy the connection string.',
    'Push the code to GitHub (<code>main</code> branch).',
    'On Render, create a Web Service from the repository. Build command: <code>npm run build</code> (installs server and client, builds React). Start command: <code>npm start</code>.',
    'Add the environment variables below in Render\'s dashboard.',
    'Deploy; Express serves the API under <code>/api</code> and the built React app for every other path. Check <code>/api/health</code>.',
    'On first start with an empty database the server seeds the 14 wards, staff accounts and demo issues (<code>SEED_ON_EMPTY</code>).',
    'Run the smoke test: log in as each role and complete one report → fix → verify cycle.',
]) + '</ol>')
a('<p><b>Environment variables (names only):</b> <code>MONGO_URI</code>, <code>JWT_SECRET</code>, <code>JWT_EXPIRES_IN</code>, <code>PORT</code>, <code>NODE_ENV</code>, <code>CORS_ORIGIN</code>, <code>AUTH_RATE_LIMIT</code>, <code>SEED_ON_EMPTY</code>.</p>')
a('<p><b>Deployed links:</b> front end and back end run as a single service (local: http://localhost:5000); database: MongoDB Atlas cluster (private, not publicly accessible).</p>')
a('<p><b>Difficulties and resolutions:</b> (1) Some machines block Rollup\'s native binary, so the build failed; we switched to the WebAssembly build of Rollup. (2) Map tiles were refused with "Access denied" because Helmet sends no Referer by default; we set <code>Referrer-Policy: strict-origin-when-cross-origin</code> and allowed the tile hosts in the CSP. (3) Free hosting sleeps after inactivity, so the first request is slow; we added a health check and mention the cold start in the demo.</p>')

# ---------------- 11 ----------------
a('<h2>11. Version Control Summary</h2>')
a(ul([
    '<b>Branching strategy:</b> <code>main</code> is protected and always deployable. Each task is done on a feature branch named <code>feat/&lt;area&gt;-&lt;short&gt;</code> (for example <code>feat/api-resolve-proof</code>) or <code>fix/&lt;short&gt;</code>, merged through a pull request with at least one review from another member. Every member commits under their own GitHub account.',
    '<b>Merge conflicts:</b> the main conflicts were in <code>client/src/styles.css</code> and the three language files when two members edited them at the same time. We resolved them by rebasing the feature branch on <code>main</code>, keeping both sets of keys, and re-running the key-parity check and the test suite before merging.',
]))

# ---------------- 12 ----------------
a('<h2>12. Individual Contribution Log</h2>')
a('<p>Each member\'s record of their own work. Task IDs refer to Section 6.3.</p>')
def tids(name): return ', '.join(f'T-{i+1:02d}' for i, t in enumerate(T) if t[1] == name)
LOG = {
    GA: dict(feat='Project process, sprint planning, task board, stand-ups, documentation', files='docs/, README.md, GitHub Projects board', docs='Sections 1, 2, 3, 6, 11, 12.2, 15, 17', ch='Keeping five people\'s schedules aligned during exams; solved with short daily stand-ups and a shared board with clear owners', learn='Running Scrum ceremonies, writing clear user stories, estimating with story points', help='Reviewed pull requests, unblocked the CORS issue with the back-end developer, assembled the final document'),
    CH: dict(feat='Problem research, requirements, design (ER, API contract, state machine), grading formula, FIXBOT content, Hindi/Kannada glossary', files='docs/ (design sections), client/src/i18n/hi.js and kn.js (content review), FIXBOT topics', docs='Sections 4, 5, 8.1, 8.6 and the references', ch='Turning vague news reports into measurable requirements; solved by tying each requirement to a specific source and test case', learn='Requirement analysis, data modelling for MongoDB, designing a fair scoring formula', help='Helped the front-end developer with translations and the back-end developer with the data model'),
    AM: dict(feat='React app, routing and protected routes, brutalist design system, Leaflet maps, i18n, FIXBOT interface', files='client/src/ (pages/, components/, i18n/index.jsx, styles.css)', docs='Section 8.4', ch='Map tiles, scroll trapping and the reload crash; solved with ResizeObserver, click-to-zoom and waiting for the user to load', learn='React context, react-leaflet, internationalisation, accessible UI', help='Paired with the tester on UI scripts and with the back-end developer on API error messages'),
    SO: dict(feat='Express API, Mongoose models, JWT and bcrypt auth, RBAC, uploads, SLA escalation, stats and ward scorecard, seed data', files='server/src/ (app.js, routes/, models/, middleware/, services/, utils/, seed.js)', docs='Sections 7, 8.2, 8.3, 8.5', ch='Idempotent escalation and the map "Access denied" issue; solved with a guarded update and the correct Referrer-Policy', learn='Express middleware design, geo queries in MongoDB, security headers', help='Helped the tester write API tests and the front-end developer integrate the API'),
    PR: dict(feat='Automated API tests, UI walkthrough scripts, bug log, deployment, demo video, screenshots', files='server/test/api.test.js, demo/, docs/TEST_REPORT.md, docs/screenshots/', docs='Sections 9, 10, 14', ch='Testing the timer-based escalation; solved by forcing an overdue issue and running the sweep directly', learn='Integration testing with supertest, Playwright automation, deployment on Render and Atlas', help='Reported and re-tested every bug, recorded the demo for the whole team'),
}
for i, m in enumerate(M):
    L = LOG[m[0]]
    a(f'<h3>12.{i+1} {m[0]}, {m[2]}</h3>')
    a(kv([['USN', m[1]], ['Role', m[2]], ['Tasks completed', tids(m[0])], ['Features or modules built', L['feat']],
          ['Files and folders mainly authored', L['files']], ['Documentation sections written', L['docs']],
          ['Pull requests raised and reviewed', TODO('[from GitHub]')], ['Meetings attended', '12 of 12'],
          ['Challenges faced and how they were solved', L['ch']], ['What I learned', L['learn']], ['Help given to other members', L['help']]]))
a('<h3>12.2 Weekly Contribution Record</h3>')
WK = [
    (1, GA, 'Kick-off, repo, board, Sprint 0 and Sprint 1 planning', 8), (1, CH, 'Research, requirements, API contract, ER diagram', 12), (1, AM, 'Wireframes, React setup, design system, login pages', 14), (1, SO, 'Skeleton, auth, RBAC, models, validation', 16), (1, PR, 'Test strategy, auth and RBAC tests', 9),
    (2, GA, 'Stand-ups, Sprint 1 review, Sprint 2 planning', 6), (2, CH, 'SLA table, priority formula, duplicate radius', 8), (2, AM, 'Map, report form, issue detail, officer UI', 16), (2, SO, 'Ward detection, duplicates, workflow, resolve, verify', 18), (2, PR, 'Lifecycle tests, first deployment', 10),
    (3, GA, 'Sprint 3 planning, documentation assembly', 9), (3, CH, 'Ward grading, seed scenarios, design docs', 8), (3, AM, 'Officer desk, admin panel, mobile polish', 14), (3, SO, 'Escalation, stats, admin routes, security', 15), (3, PR, 'Remaining tests, test report, demo video', 12),
    (4, GA, 'Sprint 4 planning and review, final document', 8), (4, CH, 'Glossary, translations, FIXBOT content', 10), (4, AM, 'Bug fixes, three languages, FIXBOT, colour maps', 18), (4, SO, 'Map tile fix, translatable API messages', 8), (4, PR, 'Regression and language tests, screenshots, new video', 10),
]
a(table(['Week', 'Member', 'Activity', 'Hours spent', 'Evidence (link to commit, PR or task)'], [[w, n, act, h, ''] for w, n, act, h in WK], 'small'))

# ---------------- 13 ----------------
a('<h2>13. Peer Evaluation</h2>')
a('<p>Each member rates every other member from 1 (poor) to 5 (excellent).</p>')
a(table(['Rated member', 'Reliability', 'Quality of work', 'Communication', 'Collaboration', 'Comment'], [[m[0], '', '', '', '', ''] for m in M]))

# ---------------- 14 ----------------
a('<h2>14. Results and Evaluation</h2>')
a('<p><b>Screenshots of the final application for each role</b></p>')
a('<div class="grid">' + shot('03-issue-verified.png', 'Public: verified issue with before/after photos and audit trail')
  + shot('04-issue-reopened.png', 'Public: disputed fix, reopened and escalated')
  + shot('05-login.png', 'Login page') + shot('10-admin-people.png', 'Admin: staff management with open load')
  + shot('11-explore-map-hindi.png', 'Live map in Hindi') + shot('12-fixbot-kannada.png', 'FIXBOT answering in Kannada')
  + shot('13-map-satellite-layers.png', 'Satellite layer with ward-grade zones') + '</div>')
a('<p><b>How well the objectives were met</b></p>')
a(table(['Objective', 'Result', 'Evidence'], [
    ['O1 Proof-of-fix', 'Met', 'TC-17/TC-18; resolve without photo is refused by both the app and the API'],
    ['O2 Citizen verification', 'Met', 'TC-19 to TC-21; dispute reopens, escalates and sets a new 48 h SLA'],
    ['O3 Public deadlines and escalation', 'Met', 'SLA set from severity (TC-10); sweep every 60 s, idempotent (TC-22)'],
    ['O4 Transparency', 'Met', 'Public timeline on every issue; A–F report card for all 14 wards (TC-23)'],
    ['O5 Accessibility', 'Met', 'English, Hindi and Kannada across the whole app; "Explain" on every section (L-01 to L-06)'],
]))
a('<p><b>Limitations of the current version</b></p>')
a(ul([
    'Ward detection uses the nearest ward centre, not official ward boundary polygons; ward zones on the map are circles.',
    'Text typed by users (reports, notes) is not machine-translated.',
    'FIXBOT is rule-based and answers only its 15 topics.',
    'Proof photos are not checked for EXIF location or time; citizen verification is the safeguard.',
    'No load testing; statistics are aggregated in memory, which suits thousands of issues but not millions.',
    'Map tiles need an internet connection.',
]))

# ---------------- 15 ----------------
a('<h2>15. Conclusion and Future Work</h2>')
a('<p>FIXPROOF Bengaluru delivers a complete MERN application that makes civic repairs accountable: an issue cannot be closed without a photo of the repair, it is not "fixed" until the citizen who reported it agrees, every issue has a public deadline with automatic escalation, and every ward has a public report card. The system supports three roles with server-side access control, works in English, Hindi and Kannada, explains itself through FIXBOT, and passes 52 of 52 checks.</p>')
a('<p>As a team, we learned that agreeing on the API contract before coding saved the most time, that short daily stand-ups kept five people in sync, and that testing every change in the browser (not only with unit tests) catches problems like blocked map tiles early.</p>')
a('<p><b>With more time we would add:</b> official ward boundary polygons (GeoJSON); EXIF location and time checks on proof photos; machine translation of user-typed text; an LLM-backed FIXBOT for open-ended questions; SMS and WhatsApp reporting; integration with BMTC bus cameras to detect potholes automatically; push notifications when a deadline is near.</p>')

# ---------------- 16 ----------------
a('<h2>16. References</h2>')
a('<ol class="refs">' + ''.join(f'<li>{r}</li>' for r in [
    'The South First. "Karnataka government\'s \'pothole-free Bengaluru\' deadline nears, but roads remain in ruins." https://thesouthfirst.com/karnataka/karnataka-governments-pothole-free-bengaluru-deadline-nears-but-roads-remain-in-ruins',
    'LiveLaw. "Karnataka High Court: pothole crisis, BBMP claims 10,202 potholes repaired." https://www.livelaw.in/high-court/karnataka-high-court/karnataka-high-court-pothole-crisis-bbmp-claims-potholes-545776',
    'Siasat. "Bengaluru pothole case: HC seeks detailed report from GBA." https://www.siasat.com/bengaluru-pothole-case-hc-seeks-detailed-report-from-gba-3524712/',
    'Deccan Herald. "Outer Bengaluru in worst shape as dataset shows reality of pothole conditions." https://www.deccanherald.com/india/karnataka/bengaluru/outer-bengaluru-in-worst-shape-as-dataset-showsreality-of-pothole-conditions-3739487',
    'Deccan Herald. "Bengaluru\'s pothole crisis: crores spent but fresh tar roads last only weeks." https://www.deccanherald.com/india/karnataka/bengaluru/bengalurus-pothole-crisis-crores-spent-but-fresh-tar-roads-last-only-weeks-3752331',
    'React documentation. https://react.dev · Vite. https://vite.dev · React Router. https://reactrouter.com',
    'Express documentation. https://expressjs.com · Mongoose. https://mongoosejs.com · MongoDB geospatial queries. https://www.mongodb.com/docs/manual/geospatial-queries/',
    'Leaflet. https://leafletjs.com · React-Leaflet. https://react-leaflet.js.org · Esri World Street Map, World Imagery and World Topo Map tiles; © OpenStreetMap contributors.',
    'jsonwebtoken, bcryptjs, helmet, express-rate-limit, multer, zod, supertest, mongodb-memory-server: npm package documentation.',
    'Playwright documentation. https://playwright.dev',
    'Google Noto Sans Devanagari and Noto Sans Kannada fonts (Fontsource).',
    'AI tool: Claude (Anthropic), used through Claude Code for help with code, debugging, documentation and the demo video script.',
]) + '</ol>')

# ---------------- 17 ----------------
a('<h2>17. Declaration</h2>')
a('<p>We declare that this project is our own work, that all members contributed as described above, and that every source of help has been acknowledged.</p>')
a(table(['Member', 'USN', 'Signature', 'Date'], [[m[0], m[1], '', '14/12/2026'] for m in M], 'sign'))

# ---------------- appendices ----------------
a('<h2>Appendices</h2>')
a(ul([
    '<b>A. Complete API documentation:</b> Section 8.3 (all 20 endpoints).',
    '<b>B. Full test report:</b> Section 9 and <code>docs/TEST_REPORT.md</code> in the repository (52 checks, 12 defects fixed, 4 change requests).',
    '<b>C. Meeting minutes:</b> Section 6.4.',
]))
a('<p><b>E. User manual for each role</b></p>')
a(table(['Role', 'How to use FIXPROOF'], [
    ['Public visitor', 'Open the home page to see live stats and the ward report card. Go to "Map + Issues" to browse the colour map: hover a ward to see its grade, click it to filter, click a pin for details. Use the EN / हि / ಕ buttons to change language, and "? Explain" on any section for help.'],
    ['Citizen', 'Click "Join" to register, then "+ Report an issue". Tap "Use my GPS" or click the map to place the pin; if a similar open issue appears nearby, support it with +1 instead. Choose category and severity, add a title, landmark, description and photo, and submit. Track it under "My reports". When the officer marks it fixed, you will see "ACTION NEEDED": confirm the fix, or reject it with a reason to reopen and escalate it.'],
    ['Ward officer', 'Log in with the account the admin created. "Ward desk" lists your ward\'s issues sorted by priority. Open an issue, add a note, and press Acknowledge, then Start work. To close it, attach an after-repair photo, describe the fix, and press "Submit fix with proof". Reject invalid reports with a public reason.'],
    ['GBA admin', 'Log in to the control room. The overview shows city-wide stats and SLA breaches. "Escalations" lists overdue and disputed issues, where you can re-assign them to another officer. "Officers & users" lets you create officer or admin accounts, change an officer\'s ward, and disable accounts. "Run sweep" checks deadlines immediately.'],
]))

CSS = '''
@page { size: A4; margin: 16mm 14mm 18mm; }
body { font-family: Calibri, "Segoe UI", Arial, sans-serif; font-size: 10.5pt; color: #111; line-height: 1.4; }
h1, h2, h3 { font-family: "Segoe UI", Arial, sans-serif; }
h2 { font-size: 15pt; border-bottom: 3px solid #111; padding-bottom: 3px; margin: 22px 0 8px; break-after: avoid; }
h3 { font-size: 12pt; margin: 14px 0 6px; break-after: avoid; }
p { margin: 5px 0; }
table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; break-inside: auto; }
tr { break-inside: avoid; }
th, td { border: 1px solid #555; padding: 4px 6px; vertical-align: top; text-align: left; }
th { background: #fff; font-weight: 700; }
table.small { font-size: 8.6pt; }
table.kv td:first-child { width: 28%; font-weight: 600; }
table.sign td { height: 34px; }
code { font-family: Consolas, monospace; font-size: 9pt; }
pre { font-family: Consolas, monospace; font-size: 8.4pt; background: #fff; border: 1px solid #999; padding: 8px; white-space: pre; break-inside: avoid; }
ul, ol { margin: 4px 0 8px; padding-left: 20px; } li { margin: 2px 0; }

.note { font-size: 9pt; color: #333; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; border: 2px solid #111; padding: 18mm; background: #fff; break-after: page; }
.cover h1 { font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; font-size: 44pt; line-height: 1; margin: 12px 0; }
.cover .tag { border: 1px solid #111; color: #111; display: inline-block; align-self: flex-start; padding: 4px 8px; font-size: 9pt; letter-spacing: 1px; }
.cover .sub { font-size: 14pt; max-width: 140mm; } .cover .meta { font-size: 11pt; margin-top: 10px; }
.arch { display: flex; align-items: stretch; gap: 6px; margin: 6px 0; break-inside: avoid; }
.box { border: 2px solid #111; padding: 8px; flex: 1; font-size: 9pt; }
.box { background: #fff; } .wide { flex: 1 1 100%; }
.arrow { align-self: center; font-size: 8.5pt; text-align: center; font-weight: 700; }
.uc { display: grid; grid-template-columns: 34mm 1fr; gap: 4px; break-inside: avoid; }
.uc .actor { border: 2px solid #111; background: #fff; font-weight: 700; padding: 6px; text-align: center; }
.uc .cases { border: 1px dashed #555; padding: 6px; font-size: 9pt; }
.er { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; break-inside: avoid; }
.ent { border: 2px solid #111; font-size: 8.8pt; padding: 0 6px 6px; }
.ent h4 { margin: 0 -6px 4px; padding: 3px 6px; border-bottom: 2px solid #111; }
.flow { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 4px 0 8px; font-size: 8.8pt; }
.flow div { border: 2px solid #111; padding: 4px 6px; background: #fff; } .flow span { font-weight: 700; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
figure { margin: 0; break-inside: avoid; } figure img { width: 100%; border: 2px solid #111; }
figcaption { font-size: 8.5pt; font-style: italic; margin-top: 2px; }
.stories li { margin: 3px 0; }
'''
OUT.write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>FIXPROOF Bengaluru: Group Project Documentation</title><style>{CSS}</style></head><body>{"".join(P)}</body></html>', encoding='utf-8')
print('wrote', OUT)
