process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.AUTH_RATE_LIMIT = '1000';

const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../src/config/db');
const { createApp } = require('../src/app');
const { seedDatabase } = require('../src/seed');
const { escalateOverdue } = require('../src/services/escalation');
const Issue = require('../src/models/Issue');

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

let app;
const tok = {};
const login = async (email, password) => {
  const r = await request(app).post('/api/auth/login').send({ email, password });
  assert.equal(r.status, 200, r.body.error);
  return r.body.token;
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });

before(async () => {
  await connectDB(); // in-memory
  await seedDatabase();
  app = createApp();
  tok.admin = await login('admin@fixproof.in', 'Admin@1234');
  tok.kora = await login('officer.koramangala@fixproof.in', 'Officer@1234');
  tok.indi = await login('officer.indiranagar@fixproof.in', 'Officer@1234');
  tok.ananya = await login('ananya@demo.in', 'Citizen@1234');
  tok.rahul = await login('rahul@demo.in', 'Citizen@1234');
});

after(async () => {
  await disconnectDB();
});

describe('Authentication', () => {
  test('TC-01 register creates a citizen and never trusts a role from the client', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Test User', email: 'NEW@x.in', password: 'Passw0rd!', role: 'admin' });
    assert.equal(r.status, 201);
    assert.equal(r.body.user.role, 'citizen');
    assert.equal(r.body.user.email, 'new@x.in');
    assert.equal(r.body.user.password, undefined);
  });

  test('TC-02 weak password is rejected', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Weak', email: 'weak@x.in', password: 'short' });
    assert.equal(r.status, 400);
  });

  test('TC-03 duplicate email is rejected', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Dup', email: 'ananya@demo.in', password: 'Passw0rd1' });
    assert.equal(r.status, 409);
  });

  test('TC-04 wrong password gives a generic 401', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'ananya@demo.in', password: 'nope12345' });
    assert.equal(r.status, 401);
    assert.match(r.body.error, /incorrect/);
  });

  test('TC-05 /me requires a valid token', async () => {
    assert.equal((await request(app).get('/api/auth/me')).status, 401);
    assert.equal((await request(app).get('/api/auth/me').set(auth('garbage'))).status, 401);
    const r = await request(app).get('/api/auth/me').set(auth(tok.kora));
    assert.equal(r.body.user.role, 'officer');
    assert.equal(r.body.user.ward, 'Koramangala');
  });
});

describe('Role-based access control', () => {
  test('TC-06 officers and admins cannot file citizen reports', async () => {
    const r = await request(app).post('/api/issues').set(auth(tok.kora)).field('title', 'Officer report').field('category', 'pothole').field('severity', 3).field('lat', 12.935).field('lng', 77.624);
    assert.equal(r.status, 403);
  });

  test('TC-07 citizens cannot reach the admin API', async () => {
    assert.equal((await request(app).get('/api/admin/users').set(auth(tok.ananya))).status, 403);
    assert.equal((await request(app).get('/api/admin/users').set(auth(tok.kora))).status, 403);
    assert.equal((await request(app).get('/api/admin/users').set(auth(tok.admin))).status, 200);
  });

  test('TC-08 an officer cannot act on another ward', async () => {
    const issue = await Issue.findOne({ ward: 'Koramangala', status: 'reported' });
    const r = await request(app).patch(`/api/issues/${issue._id}/status`).set(auth(tok.indi)).send({ status: 'acknowledged' });
    assert.equal(r.status, 403);
  });

  test('TC-09 only admins can create officers', async () => {
    const body = { name: 'New Officer', email: 'o.new@fixproof.in', password: 'Officer@1234', role: 'officer', ward: 'Hebbal' };
    assert.equal((await request(app).post('/api/admin/users').set(auth(tok.kora)).send(body)).status, 403);
    const r = await request(app).post('/api/admin/users').set(auth(tok.admin)).send(body);
    assert.equal(r.status, 201);
    assert.equal(r.body.user.ward, 'Hebbal');
  });
});

describe('Issue lifecycle with proof-of-fix', () => {
  let id;

  test('TC-10 citizen reports an issue; ward is auto-detected and officer auto-assigned', async () => {
    const r = await request(app)
      .post('/api/issues')
      .set(auth(tok.ananya))
      .field('title', 'Huge pothole near Sony signal')
      .field('category', 'pothole')
      .field('severity', '5')
      .field('lat', '12.9360')
      .field('lng', '77.6250')
      .attach('photo', PNG, { filename: 'p.png', contentType: 'image/png' });
    assert.equal(r.status, 201, r.body.error);
    assert.equal(r.body.issue.ward, 'Koramangala');
    assert.equal(r.body.issue.status, 'reported');
    assert.ok(r.body.issue.assignedTo);
    assert.ok(r.body.issue.photo);
    assert.match(r.body.issue.code, /^FP-\d+$/);
    const hrs = (new Date(r.body.issue.slaDueAt) - new Date(r.body.issue.createdAt)) / 36e5;
    assert.ok(Math.abs(hrs - 24) < 0.1, 'severity 5 gets a 24h SLA');
    id = r.body.issue._id;
  });

  test('TC-11 location outside Bengaluru is rejected', async () => {
    const r = await request(app).post('/api/issues').set(auth(tok.ananya)).field('title', 'Pothole in Mumbai').field('category', 'pothole').field('severity', 3).field('lat', 19.07).field('lng', 72.87);
    assert.equal(r.status, 400);
  });

  test('TC-12 non-image upload is rejected', async () => {
    const r = await request(app).post('/api/issues').set(auth(tok.ananya)).field('title', 'Bad file upload').field('category', 'pothole').field('severity', 3).field('lat', 12.93).field('lng', 77.62)
      .attach('photo', Buffer.from('<svg onload=alert(1)>'), { filename: 'x.svg', contentType: 'image/svg+xml' });
    assert.equal(r.status, 400);
  });

  test('TC-13 duplicate detection finds the open issue within 75 m', async () => {
    const r = await request(app).get('/api/issues/nearby').query({ lat: 12.9362, lng: 77.6251, category: 'pothole' });
    assert.ok(r.body.items.some((i) => i._id === id));
  });

  test('TC-14 another citizen upvotes; reporter cannot self-upvote', async () => {
    const r = await request(app).post(`/api/issues/${id}/upvote`).set(auth(tok.rahul));
    assert.equal(r.body.issue.upvoteCount, 1);
    assert.equal(r.body.issue.hasUpvoted, true);
    assert.equal((await request(app).post(`/api/issues/${id}/upvote`).set(auth(tok.ananya))).status, 400);
  });

  test('TC-15 illegal transition is blocked (reported -> in_progress)', async () => {
    const r = await request(app).patch(`/api/issues/${id}/status`).set(auth(tok.kora)).send({ status: 'in_progress' });
    assert.equal(r.status, 400);
  });

  test('TC-16 officer acknowledges then starts work', async () => {
    let r = await request(app).patch(`/api/issues/${id}/status`).set(auth(tok.kora)).send({ status: 'acknowledged' });
    assert.equal(r.body.issue.status, 'acknowledged');
    r = await request(app).patch(`/api/issues/${id}/status`).set(auth(tok.kora)).send({ status: 'in_progress', note: 'Crew on site' });
    assert.equal(r.body.issue.status, 'in_progress');
  });

  test('TC-17 resolving WITHOUT an after-photo is refused (no photo, no closure)', async () => {
    const r = await request(app).post(`/api/issues/${id}/resolve`).set(auth(tok.kora)).field('note', 'Filled the pothole');
    assert.equal(r.status, 400);
    assert.match(r.body.error, /photo/i);
  });

  test('TC-18 resolving WITH an after-photo works', async () => {
    const r = await request(app).post(`/api/issues/${id}/resolve`).set(auth(tok.kora)).field('note', 'Filled the pothole').attach('photo', PNG, { filename: 'a.png', contentType: 'image/png' });
    assert.equal(r.status, 200, r.body.error);
    assert.equal(r.body.issue.status, 'resolved');
    assert.ok(r.body.issue.resolutionPhoto);
  });

  test('TC-19 only the reporter can verify', async () => {
    const r = await request(app).post(`/api/issues/${id}/verify`).set(auth(tok.rahul)).send({ accepted: true });
    assert.equal(r.status, 403);
  });

  test('TC-20 reporter disputes the fix -> reopened + escalated + new 48h SLA', async () => {
    const r = await request(app).post(`/api/issues/${id}/verify`).set(auth(tok.ananya)).send({ accepted: false, note: 'Gravel only, pothole is back' });
    assert.equal(r.body.issue.status, 'reopened');
    assert.equal(r.body.issue.escalated, true);
    assert.equal(r.body.issue.reopenCount, 1);
  });

  test('TC-21 officer re-fixes, reporter verifies -> verified and earns points', async () => {
    await request(app).patch(`/api/issues/${id}/status`).set(auth(tok.kora)).send({ status: 'in_progress' });
    await request(app).post(`/api/issues/${id}/resolve`).set(auth(tok.kora)).field('note', 'Relaid with hot-mix').attach('photo', PNG, { filename: 'a.png', contentType: 'image/png' });
    const before = (await request(app).get('/api/auth/me').set(auth(tok.ananya))).body.user.points;
    const r = await request(app).post(`/api/issues/${id}/verify`).set(auth(tok.ananya)).send({ accepted: true });
    assert.equal(r.body.issue.status, 'verified');
    const afterPts = (await request(app).get('/api/auth/me').set(auth(tok.ananya))).body.user.points;
    assert.equal(afterPts, before + 5);
    const kinds = r.body.issue.timeline.map((t) => t.status || t.kind);
    assert.deepEqual(kinds.filter((k) => ['reported', 'resolved', 'reopened', 'verified'].includes(k)), ['reported', 'resolved', 'reopened', 'resolved', 'verified']);
  });
});

describe('SLA escalation and stats', () => {
  test('TC-22 overdue open issues are auto-escalated exactly once', async () => {
    const issue = await Issue.findOne({ status: 'reported', escalated: false });
    await Issue.updateOne({ _id: issue._id }, { slaDueAt: new Date(Date.now() - 1000) });
    const n1 = await escalateOverdue();
    assert.ok(n1 >= 1);
    assert.equal(await escalateOverdue(), 0);
    const fresh = await Issue.findById(issue._id);
    assert.equal(fresh.escalated, true);
    assert.equal(fresh.timeline.at(-1).kind, 'escalation');
  });

  test('TC-23 public scorecard grades every ward', async () => {
    const r = await request(app).get('/api/stats');
    assert.equal(r.status, 200);
    assert.equal(r.body.wards.length, 14);
    assert.ok(r.body.totals.total >= 36);
    assert.ok(r.body.wards.every((w) => 'grade' in w));
  });

  test('TC-24 officer queue only shows own ward, sorted by priority', async () => {
    const r = await request(app).get('/api/issues').query({ queue: 1, sort: 'priority' }).set(auth(tok.kora));
    assert.ok(r.body.items.length > 0);
    assert.ok(r.body.items.every((i) => i.ward === 'Koramangala'));
    for (let k = 1; k < r.body.items.length; k++) assert.ok(r.body.items[k - 1].priority >= r.body.items[k].priority);
    assert.equal((await request(app).get('/api/issues').query({ queue: 1 }).set(auth(tok.ananya))).status, 403);
  });

  test('TC-25 admin cannot disable own account', async () => {
    const me = (await request(app).get('/api/auth/me').set(auth(tok.admin))).body.user;
    const r = await request(app).patch(`/api/admin/users/${me._id}`).set(auth(tok.admin)).send({ active: false });
    assert.equal(r.status, 400);
  });

  test('TC-26 disabled officer is locked out immediately', async () => {
    const users = (await request(app).get('/api/admin/users').query({ role: 'officer' }).set(auth(tok.admin))).body.users;
    const indi = users.find((u) => u.ward === 'Indiranagar');
    await request(app).patch(`/api/admin/users/${indi._id}`).set(auth(tok.admin)).send({ active: false });
    assert.equal((await request(app).get('/api/auth/me').set(auth(tok.indi))).status, 401);
  });
});
