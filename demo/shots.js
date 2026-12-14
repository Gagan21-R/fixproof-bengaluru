// Takes full-page screenshots of every screen for review / documentation.
// Usage: node shots.js [baseUrl]   (server must be running)
const { chromium } = require('playwright');
const launchOpts = require('./browser');
const path = require('path');
const fs = require('fs');

const BASE = process.argv[2] || 'http://localhost:5000';
const OUT = path.join(__dirname, '..', 'docs', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

async function token(email, password) {
  const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  return (await r.json()).token;
}

(async () => {
  const browser = await chromium.launch(launchOpts());
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  const shot = async (name, url, wait = 1500) => {
    await page.goto(BASE + url);
    await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true });
    console.log('shot', name);
  };
  const as = async (email, pw) => {
    const t = await token(email, pw);
    await page.goto(BASE + '/');
    await page.evaluate((tk) => localStorage.setItem('fixproof_token', tk), t);
  };

  const issues = await (await fetch(`${BASE}/api/issues?limit=500`)).json();
  const reopened = issues.items.find((i) => i.status === 'reopened');
  const verified = issues.items.find((i) => i.status === 'verified');

  await shot('01-home', '/');
  await shot('02-explore', '/explore', 2500);
  await shot('03-issue-verified', `/issues/${verified._id}`, 2000);
  await shot('04-issue-reopened', `/issues/${reopened._id}`, 2000);
  await shot('05-login', '/login');
  await as('ananya@demo.in', 'Citizen@1234');
  await shot('06-citizen-myreports', '/me');
  await shot('07-citizen-report', '/report', 2000);
  await as('officer.koramangala@fixproof.in', 'Officer@1234');
  await shot('08-officer-desk', '/officer');
  await as('admin@fixproof.in', 'Admin@1234');
  await shot('09-admin-overview', '/admin');
  await page.getByRole('button', { name: /Officers & users/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, '10-admin-people.png'), fullPage: true });

  // New in v2: languages, FIXBOT, colour map layers
  await page.evaluate(() => { localStorage.removeItem('fixproof_token'); localStorage.setItem('fixproof_lang', 'hi'); });
  await shot('11-explore-map-hindi', '/explore', 3500);
  await page.evaluate(() => localStorage.setItem('fixproof_lang', 'kn'));
  await page.goto(BASE + '/');
  await page.waitForTimeout(1500);
  await page.locator('[data-testid="explain-home.hero"]').click();
  await page.locator('[data-testid=bot-input]').fill('ಗಡುವು ಎಂದರೇನು?');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, '12-fixbot-kannada.png') });
  console.log('shot 12-fixbot-kannada');
  await page.evaluate(() => localStorage.setItem('fixproof_lang', 'en'));
  await page.goto(BASE + '/explore');
  await page.waitForSelector('.leaflet-marker-icon');
  await page.locator('[data-testid=issues-map]').scrollIntoViewIfNeeded();
  await page.locator('.leaflet-control-layers').hover();
  await page.locator('.leaflet-control-layers label', { hasText: 'Satellite' }).click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, '13-map-satellite-layers.png') });
  console.log('shot 13-map-satellite-layers');

  console.log('console errors:', errors.length ? errors : 'none');
  await browser.close();
})();
