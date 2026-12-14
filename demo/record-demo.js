/*
 * Records the ~3 minute FIXPROOF demo video with on-screen captions.
 * Needs a FRESHLY started server (seed data untouched):  node server/src/server.js
 * Usage: node demo/record-demo.js [baseUrl]
 * Output: demo/out/fixproof-demo.webm (convert with ffmpeg, see README)
 */
const { chromium } = require('playwright');
const launchOpts = require('./browser');
const path = require('path');
const fs = require('fs');

const BASE = process.argv[2] || 'http://localhost:5000';
const OUT = path.join(__dirname, 'out');
const W = 1440;
const H = 900;
fs.mkdirSync(OUT, { recursive: true });

// ---------- overlay: captions, scene chip, fake cursor, title cards ----------
const OVERLAY = () => {
  const css = `
  #demo-cap{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;max-width:1180px;width:max-content;
    background:#0b0b0b;color:#fff;border:4px solid #0b0b0b;box-shadow:8px 8px 0 #ffd400;padding:14px 22px;
    font:700 21px/1.35 'Space Grotesk',Arial,sans-serif;pointer-events:none;transition:opacity .25s}
  #demo-cap b{background:#ffd400;color:#0b0b0b;padding:0 6px}
  #demo-chip{position:fixed;top:80px;right:20px;z-index:99999;background:#d7c9ff;color:#0b0b0b;border:4px solid #0b0b0b;
    box-shadow:5px 5px 0 #0b0b0b;padding:6px 14px;font:900 16px 'Archivo Black',Arial Black,sans-serif;text-transform:uppercase;
    transform:rotate(2deg);pointer-events:none}
  #demo-cursor{position:fixed;z-index:100000;width:22px;height:22px;border:3px solid #0b0b0b;background:#ffd400;border-radius:50%;
    pointer-events:none;transform:translate(-50%,-50%);transition:width .1s,height .1s;left:-50px;top:-50px}
  #demo-cursor.down{width:14px;height:14px;background:#d7c9ff}
  #demo-card{position:fixed;inset:0;z-index:100001;background:#ffd400;display:flex;flex-direction:column;justify-content:center;
    padding:80px 110px;font-family:'Archivo Black',Arial Black,sans-serif;color:#0b0b0b;
    background-image:linear-gradient(#0b0b0b22 2px,transparent 2px),linear-gradient(90deg,#0b0b0b22 2px,transparent 2px);background-size:48px 48px}
  #demo-card h1{font-size:104px;line-height:.92;margin:0 0 26px;text-transform:uppercase}
  #demo-card p{font:700 26px/1.4 'Space Mono',monospace;margin:6px 0;max-width:1100px}
  .bot-launch{bottom:104px !important}
  #demo-card .strip{display:inline-block;background:#0b0b0b;color:#ffd400;padding:6px 14px;font:700 20px 'Space Mono',monospace;margin-bottom:22px;width:max-content}`;
  const boot = () => {
    if (document.getElementById('demo-cap')) return;
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    const cap = document.createElement('div'); cap.id = 'demo-cap'; document.body.appendChild(cap);
    const chip = document.createElement('div'); chip.id = 'demo-chip'; document.body.appendChild(chip);
    const cur = document.createElement('div'); cur.id = 'demo-cursor'; document.body.appendChild(cur);
    const pos = JSON.parse(sessionStorage.getItem('demo-pos') || '[-50,-50]');
    cur.style.left = pos[0] + 'px'; cur.style.top = pos[1] + 'px';
    window.addEventListener('mousemove', (e) => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; sessionStorage.setItem('demo-pos', JSON.stringify([e.clientX, e.clientY])); }, true);
    window.addEventListener('mousedown', () => cur.classList.add('down'), true);
    window.addEventListener('mouseup', () => cur.classList.remove('down'), true);
    window.__cap = (html) => { sessionStorage.setItem('demo-cap', html || ''); cap.innerHTML = html || ''; cap.style.opacity = html ? 1 : 0; };
    window.__chip = (t, bg) => { sessionStorage.setItem('demo-chip', JSON.stringify([t, bg])); chip.textContent = t || ''; chip.style.display = t ? 'block' : 'none'; chip.style.background = bg || '#d7c9ff'; chip.style.color = bg === '#0b0b0b' ? '#fff' : '#0b0b0b'; };
    window.__card = (html) => {
      let c = document.getElementById('demo-card');
      if (!html) { if (c) c.remove(); return; }
      if (!c) { c = document.createElement('div'); c.id = 'demo-card'; document.body.appendChild(c); }
      c.innerHTML = html;
    };
    window.__cap(sessionStorage.getItem('demo-cap'));
    const [t, bg] = JSON.parse(sessionStorage.getItem('demo-chip') || '[null,null]');
    window.__chip(t, bg);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
};

async function makePhoto(browser, file, kind) {
  const p = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const pothole = `<div style="position:absolute;left:230px;top:200px;width:360px;height:230px;border-radius:48% 52% 45% 55%;background:radial-gradient(ellipse at 45% 40%,#1a1a1a,#050505 60%,#2b2b2b 72%);box-shadow:0 0 0 14px #3a3a3a, 0 0 40px 20px #222"></div>
    <div style="position:absolute;left:300px;top:270px;width:140px;height:60px;border-radius:50%;background:#3d4a55;opacity:.7"></div>`;
  const fixed = `<div style="position:absolute;left:210px;top:180px;width:400px;height:270px;background:#151515;border:6px solid #1d1d1d;box-shadow:inset 0 0 30px #000"></div>`;
  await p.setContent(`<body style="margin:0"><div style="position:relative;width:800px;height:600px;overflow:hidden;
    background:#5b5b5b;background-image:radial-gradient(#6d6d6d 1.5px,transparent 1.5px),radial-gradient(#474747 1.5px,transparent 1.5px);background-size:9px 9px,13px 13px">
    <div style="position:absolute;left:0;right:0;top:40px;height:16px;background:repeating-linear-gradient(90deg,#f5f5f5 0 80px,transparent 80px 140px)"></div>
    ${kind === 'pothole' ? pothole : fixed}
    <div style="position:absolute;left:20px;bottom:20px;background:#000;color:#fff;font:700 20px monospace;padding:6px 10px">${kind === 'pothole' ? 'IMG_2041.JPG · 80 FT RD' : 'AFTER · HOT-MIX PATCH'}</div>
  </div></body>`);
  await p.screenshot({ path: file, type: 'jpeg', quality: 85 });
  await p.close();
}

(async () => {
  // locate a seeded Koramangala pothole to demonstrate duplicate detection
  const list = await (await fetch(`${BASE}/api/issues?ward=Koramangala&status=open&category=pothole`)).json();
  const dupe = list.items.find((i) => i.status === 'reported') || list.items[0];
  const [dLng, dLat] = dupe.location.coordinates;

  const browser = await chromium.launch(launchOpts());
  const potholeJpg = path.join(OUT, 'pothole.jpg');
  const fixedJpg = path.join(OUT, 'fixed.jpg');
  await makePhoto(browser, potholeJpg, 'pothole');
  await makePhoto(browser, fixedJpg, 'fixed');

  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    recordVideo: { dir: OUT, size: { width: W, height: H } },
    geolocation: { latitude: dLat + 0.0002, longitude: dLng + 0.0002 },
    permissions: ['geolocation'],
  });
  await ctx.addInitScript(OVERLAY);
  const page = await ctx.newPage();
  const t0 = Date.now();
  const mark = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s  ${s}`);

  const wait = (ms) => page.waitForTimeout(ms);
  const cap = (html) => page.evaluate((h) => window.__cap(h), html);
  const chip = (t, bg) => page.evaluate(([a, b]) => window.__chip(a, b), [t, bg]);
  const card = (html) => page.evaluate((h) => window.__card(h), html);
  const moveTo = async (loc) => {
    await loc.scrollIntoViewIfNeeded();
    const b = await loc.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 18 });
    return b;
  };
  const click = async (loc, pause = 350) => { await moveTo(loc); await wait(150); await loc.click(); await wait(pause); };
  const type = async (loc, text) => { await click(loc, 100); await loc.pressSequentially(text, { delay: 20 }); };
  const scroll = async (px, steps = 10, ms = 60) => { for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, px / steps); await wait(ms); } };
  const login = async (email, pw) => {
    await click(page.getByRole('link', { name: 'Login', exact: true }));
    await type(page.locator('#email'), email);
    await type(page.locator('#password'), pw);
    await click(page.getByRole('button', { name: /Log in/ }), 1400);
  };
  const logout = async () => click(page.getByRole('button', { name: 'Logout' }), 900);

  // ===== 0. Title cards =====
  await page.goto(BASE + '/');
  await card(`<div class="strip">CIA3 · BACKEND DEVELOPMENT · MERN STACK</div>
    <h1>FIXPROOF<br>BENGALURU</h1>
    <p>Bengaluru's potholes and civic complaints get <u>closed</u> without being <u>fixed</u>.</p>
    <p>FIXPROOF: no photo, no closure. The citizen decides if it's really fixed.</p>`);
  mark('title');
  await wait(4500);
  await card('<div class="strip">THE PROBLEM</div><h1>Closed<br>≠ Fixed</h1><p>The civic app gets about 300 complaints a day. Residents say many are closed without any repair.</p><p>The High Court has asked the city how potholes are actually tracked and fixed.</p>');
  await wait(4200);
  await card(null);

  // ===== 1. Public home =====
  await chip('Public · no login', '#0b0b0b');
  await cap('Anyone can see the <b>live record</b>: open issues, SLA breaches, fixes verified by citizens.');
  mark('home');
  await wait(3000);
  await page.mouse.move(700, 420, { steps: 8 });
  await scroll(700, 12, 80);
  await cap('3 roles: <b>Citizen</b> reports → <b>Ward officer</b> fixes with photo proof → <b>GBA admin</b> handles escalations.');
  await wait(3000);
  await scroll(1500, 16, 80);
  await cap('Every ward gets a public <b>report card (A–F)</b> on fix rate, SLA breaches and disputed fixes.');
  await wait(3000);
  await scroll(-3000, 10, 40);
  await wait(600);

  // ===== 2. FIXBOT + three languages =====
  await chip('FIXBOT + 3 languages', '#d7c9ff');
  await cap('Every section has an <b>? Explain</b> button. It opens <b>FIXBOT</b>, which explains that part of the app.');
  mark('fixbot');
  await click(page.locator('[data-testid="explain-home.hero"]'), 1800);
  await cap('You can also just ask it a question…');
  await type(page.locator('[data-testid=bot-input]'), 'what is SLA?');
  await page.keyboard.press('Enter');
  await wait(2600);
  await cap('One tap switches the <b>whole app</b> to <b>हिन्दी</b>, including the assistant and the issue data…');
  await click(page.locator('[data-testid=lang-hi]'), 3300);
  await cap('…or to <b>ಕನ್ನಡ</b>. Wards, categories, dates and deadlines are all translated.');
  await click(page.locator('[data-testid=lang-kn]'), 3300);
  await cap('Back to English for the walkthrough.');
  await click(page.locator('[data-testid=lang-en]'), 900);
  await click(page.locator('.bot-head button'), 500);

  // ===== 3. Colour interactive map =====
  await chip('Public · no login', '#0b0b0b');
  await click(page.getByRole('link', { name: 'Map + Issues' }), 300);
  await page.waitForURL('**/explore', { timeout: 5000 });
  await page.waitForSelector('.leaflet-marker-icon', { timeout: 8000 });
  await wait(1500);
  await page.locator('[data-testid=issues-map]').scrollIntoViewIfNeeded();
  await cap('Interactive <b>Leaflet</b> map: pins are complaints coloured by category; circles are wards shaded by <b>A–F grade</b>.');
  mark('explore map');
  await wait(2500);
  const zp = await page.evaluate(() => {
    for (const p of document.querySelectorAll('[data-testid=issues-map] path.leaflet-interactive')) {
      const r = p.getBoundingClientRect();
      const pts = [[r.left + r.width / 2, r.top + 5], [r.left + 5, r.top + r.height / 2], [r.right - 5, r.top + r.height / 2], [r.left + r.width / 2, r.bottom - 5]];
      for (const [x, y] of pts) if (document.elementFromPoint(x, y) === p) return { x, y };
    }
    return null;
  });
  await page.mouse.move(zp.x, zp.y, { steps: 18 });
  await cap('Hover a ward to see its grade. <b>Click it</b> to show only that ward.');
  await wait(2000);
  await page.mouse.click(zp.x, zp.y);
  await wait(2600);
  await moveTo(page.locator('#fw'));
  await page.selectOption('#fw', '');
  await wait(1200);
  await cap('Switch base maps: streets, OpenStreetMap, <b>satellite</b> or terrain.');
  await moveTo(page.locator('.leaflet-control-layers'));
  await wait(700);
  await click(page.locator('.leaflet-control-layers label', { hasText: 'Satellite' }), 2600);
  await click(page.locator('.leaflet-control-layers label', { hasText: 'Streets' }), 600);
  await page.mouse.move(900, 200, { steps: 10 });
  await cap('Click a pin for its photo, status and a link to the full record.');
  await click(page.locator('.leaflet-marker-icon').nth(4), 2800);

  // ===== 4. Disputed issue =====
  await click(page.getByRole('button', { name: 'Disputed' }), 1500);
  await cap('<b>Disputed</b> = the officer said "fixed", but the citizen said it isn\'t.');
  await wait(2000);
  await click(page.locator('[data-testid=issue-card]').first(), 1800);
  await cap('Before/after photos plus a <b>public audit trail</b> of every action, by name, with a timestamp.');
  await wait(3800);

  // ===== 5. Citizen reports =====
  await chip('Citizen view', '#ffd400');
  await cap('Ananya logs in as a <b>citizen</b>. Passwords are hashed with <b>bcrypt</b>; sessions use <b>JWT</b>.');
  mark('citizen login');
  await login('ananya@demo.in', 'Citizen@1234');
  await cap('Citizen dashboard: my reports, status, and civic points.');
  await wait(1500);
  await click(page.getByRole('link', { name: '+ Report an issue' }).first(), 1500);
  await cap('She uses GPS to <b>pin</b> the location. The ward is <b>detected automatically</b>.');
  await click(page.getByRole('button', { name: /Use my GPS/ }), 2600);
  await cap('<b>Duplicate check</b>: an open pothole within 75 m already exists, so she\'s asked to +1 it instead.');
  await wait(3600);
  const mapBox = await page.locator('[data-testid=pick-map]').boundingBox();
  await cap('Hers is a different pothole down the road, so she taps the exact spot on the map.');
  await page.mouse.move(mapBox.x + mapBox.width / 2 + 150, mapBox.y + mapBox.height / 2 + 100, { steps: 16 });
  await page.mouse.click(mapBox.x + mapBox.width / 2 + 150, mapBox.y + mapBox.height / 2 + 100);
  await wait(2200);
  await click(page.locator('.sev-row button', { hasText: '5' }), 400);
  await cap('Severity 5 → the SLA deadline is <b>24 hours</b> (severity 1 gets 7 days).');
  await type(page.locator('#title'), 'Two-wheeler-sized pothole on 80 Feet Road');
  await type(page.locator('#landmark'), 'Outside the bakery, near Sony signal');
  await type(page.locator('#desc'), 'Bikes swerving into traffic to avoid it.');
  await page.locator('#photo').setInputFiles(potholeJpg);
  await wait(1000);
  await cap('Photo attached. Submit →');
  await click(page.getByRole('button', { name: /Submit report/ }), 2200);
  await cap('Created <b>and auto-routed</b> to the Koramangala ward officer, with a 24 h countdown.');
  mark('issue created');
  await wait(3000);
  const issueUrl = page.url();

  // ===== 6. Officer =====
  await logout();
  await chip('Ward officer view', '#00b8d9');
  await cap('Now the <b>Koramangala ward officer</b>. Officers only see and act on their own ward.');
  mark('officer');
  await login('officer.koramangala@fixproof.in', 'Officer@1234');
  await cap('The queue is sorted by <b>priority</b>: severity, citizen support and how late it is.');
  await wait(2600);
  await click(page.locator('[data-testid=issue-card]', { hasText: 'Two-wheeler-sized pothole' }), 1600);
  await page.mouse.move(1100, 400, { steps: 6 });
  await scroll(200, 4, 40);
  await cap('The workflow is enforced on the server: Reported → Acknowledged → In progress → Fixed.');
  await type(page.locator('[data-testid=officer-box] textarea'), 'Crew assigned, on site by 4 PM.');
  await click(page.getByRole('button', { name: 'Acknowledge' }), 1300);
  await click(page.getByRole('button', { name: 'Start work' }), 1500);
  await cap('He tries to close it <b>without a photo</b>…');
  await type(page.locator('#fixnote'), 'Patched with hot-mix asphalt');
  await click(page.getByRole('button', { name: /Submit fix with proof/ }), 1200);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await cap('…and it is refused: <b>NO PHOTO, NO CLOSURE.</b> (The API enforces this too.)');
  await wait(3000);
  await page.locator('#fixphoto').setInputFiles(fixedJpg);
  await cap('He uploads the after-repair photo and resubmits.');
  await click(page.getByRole('button', { name: /Submit fix with proof/ }), 1800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await cap('Status: <b>Fixed (awaiting citizen)</b>. It isn\'t closed until the reporter agrees.');
  mark('resolved');
  await wait(3000);

  // ===== 7. Citizen disputes =====
  await logout();
  await chip('Citizen view', '#ffd400');
  await login('ananya@demo.in', 'Citizen@1234');
  await cap('Back to Ananya: <b>ACTION NEEDED</b>. Only she can confirm the fix.');
  mark('verify');
  await wait(2200);
  await click(page.locator('[data-testid=verify-callout] [data-testid=issue-card]', { hasText: 'Two-wheeler-sized pothole' }), 1500);
  await cap('She walks past the spot. The patch has already sunk, so she <b>rejects the fix</b>.');
  await type(page.locator('[data-testid=verify-box] textarea'), 'Patch already sinking, still 3 inches deep');
  await click(page.getByRole('button', { name: /Not fixed/ }), 1800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await cap('Reopened, <b>escalated to the GBA admin</b>, a new 48 h deadline set, and it counts against the ward\'s grade.');
  await wait(3600);

  // ===== 8. Admin =====
  await logout();
  await chip('GBA admin view', '#d7c9ff');
  await login('admin@fixproof.in', 'Admin@1234');
  await cap('<b>GBA control room</b>: city-wide stats, and SLA breaches swept automatically every minute.');
  mark('admin');
  await wait(2500);
  await click(page.getByRole('button', { name: /Escalations/ }), 1500);
  await cap('Every escalation in one place, including Ananya\'s disputed fix. The admin can re-assign it.');
  await wait(3000);
  await click(page.getByRole('button', { name: /Officers & users/ }), 1500);
  await cap('Only admins can create officer accounts or disable them. Public sign-up is <b>citizen-only</b>.');
  await wait(3200);

  await cap('');
  await chip('');
  await card(`<div class="strip">MONGODB · EXPRESS · REACT · NODE</div><h1>No photo,<br>no closure.</h1>
    <p>JWT + bcrypt auth · 3-role RBAC · colour Leaflet map with ward grades · English / हिन्दी / ಕನ್ನಡ · FIXBOT explainer</p>
    <p>Geo duplicate detection · SLA auto-escalation · proof-of-fix · citizen verification · 26/26 API tests passing</p>`);
  await wait(5000);
  mark('end');

  await ctx.close();
  const video = await page.video().path();
  const final = path.join(OUT, 'fixproof-demo.webm');
  fs.renameSync(video, final);
  console.log('video:', final, 'issue:', issueUrl);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
