const express = require('express');
const { z } = require('zod');
const Issue = require('../models/Issue');
const Media = require('../models/Media');
const User = require('../models/User');
const { nextIssueCode } = require('../models/Counter');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { ah, validate, HttpError } = require('../utils/http');
const { detectWard, insideBengaluru } = require('../utils/geo');
const { priorityScore } = require('../services/escalation');
const {
  CATEGORIES, STATUSES, OPEN_STATUSES, SLA_HOURS, REOPEN_SLA_HOURS, OFFICER_TRANSITIONS, POINTS, WARD_NAMES,
} = require('../config/constants');

const router = express.Router();

const DUPLICATE_RADIUS_M = 75;

// ---------- helpers ----------

async function saveMedia(file, userId) {
  if (!file) return null;
  const m = await Media.create({ data: file.buffer, contentType: file.mimetype, size: file.size, uploadedBy: userId });
  return m._id;
}

function canManage(user, issue) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return user.role === 'officer' && user.ward === issue.ward;
}

function actor(user) {
  return { by: user._id, byName: user.name, byRole: user.role };
}

function shape(issue, user) {
  const o = typeof issue.toJSON === 'function' ? issue.toJSON() : { ...issue };
  const up = (issue.upvotes || []).map(String);
  o.upvoteCount = up.length;
  o.hasUpvoted = user ? up.includes(String(user._id)) : false;
  delete o.upvotes;
  o.overdue = OPEN_STATUSES.includes(o.status) && new Date(o.slaDueAt) < new Date();
  o.priority = Math.round(priorityScore(issue));
  o.canManage = canManage(user, issue);
  o.isReporter = user ? String(o.reporter?._id || o.reporter) === String(user._id) : false;
  return o;
}

const POPULATE = [
  { path: 'reporter', select: 'name' },
  { path: 'assignedTo', select: 'name ward' },
];

async function loadIssue(id) {
  const issue = await Issue.findById(id).populate(POPULATE);
  if (!issue) throw new HttpError(404, 'Issue not found.');
  return issue;
}

// ---------- schemas ----------

const createSchema = z.object({
  title: z.string().trim().min(5, 'is too short (min 5 chars)').max(100),
  description: z.string().trim().max(1000).optional().default(''),
  category: z.enum(Object.keys(CATEGORIES)),
  severity: z.coerce.number().int().min(1).max(5),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  landmark: z.string().trim().max(140).optional().default(''),
});

const listSchema = z.object({
  ward: z.enum(WARD_NAMES).optional(),
  category: z.enum(Object.keys(CATEGORIES)).optional(),
  status: z.string().optional(), // comma separated, or "open"
  mine: z.enum(['1']).optional(),
  queue: z.enum(['1']).optional(),
  escalated: z.enum(['1']).optional(),
  q: z.string().trim().max(60).optional(),
  sort: z.enum(['new', 'top', 'priority']).optional().default('new'),
  limit: z.coerce.number().int().min(1).max(500).optional().default(200),
});

const nearbySchema = z.object({
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  category: z.enum(Object.keys(CATEGORIES)).optional(),
});

const statusSchema = z.object({
  status: z.enum(STATUSES),
  note: z.string().trim().max(500).optional().default(''),
});

const resolveSchema = z.object({ note: z.string().trim().min(5, 'describe the fix (min 5 chars)').max(500) });

const verifySchema = z.object({
  accepted: z.preprocess((v) => v === true || v === 'true', z.boolean()),
  note: z.string().trim().max(500).optional().default(''),
});

// ---------- routes ----------

/** Public, transparent list of issues with filters. */
router.get(
  '/',
  optionalAuth,
  validate(listSchema, 'query'),
  ah(async (req, res) => {
    const f = req.validQuery;
    const filter = {};
    if (f.ward) filter.ward = f.ward;
    if (f.category) filter.category = f.category;
    if (f.status === 'open') filter.status = { $in: OPEN_STATUSES };
    else if (f.status) filter.status = { $in: f.status.split(',').filter((s) => STATUSES.includes(s)) };
    if (f.escalated) filter.escalated = true;
    if (f.q) filter.$or = [{ title: new RegExp(escapeRe(f.q), 'i') }, { code: new RegExp(escapeRe(f.q), 'i') }, { landmark: new RegExp(escapeRe(f.q), 'i') }];
    if (f.mine) {
      if (!req.user) throw new HttpError(401, 'Login required.');
      filter.reporter = req.user._id;
    }
    if (f.queue) {
      if (!req.user || !['officer', 'admin'].includes(req.user.role)) throw new HttpError(403, 'Officer access only.');
      if (req.user.role === 'officer') filter.ward = req.user.ward;
      if (!f.status) filter.status = { $in: OPEN_STATUSES };
    }

    const sort = f.sort === 'top' ? { createdAt: -1 } : { createdAt: -1 };
    let items = await Issue.find(filter)
      .select('-timeline -description')
      .sort(sort)
      .limit(f.limit)
      .populate(POPULATE);
    items = items.map((i) => shape(i, req.user));
    if (f.sort === 'top') items.sort((a, b) => b.upvoteCount - a.upvoteCount);
    if (f.sort === 'priority') items.sort((a, b) => b.priority - a.priority);
    res.json({ items, count: items.length });
  })
);

/** Duplicate detection: open issues of the same category within 75 m. */
router.get(
  '/nearby',
  optionalAuth,
  validate(nearbySchema, 'query'),
  ah(async (req, res) => {
    const { lat, lng, category } = req.validQuery;
    const filter = {
      status: { $in: OPEN_STATUSES },
      location: { $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: DUPLICATE_RADIUS_M } },
    };
    if (category) filter.category = category;
    const items = await Issue.find(filter).select('-timeline').limit(5).populate(POPULATE);
    res.json({ items: items.map((i) => shape(i, req.user)), ward: detectWard(lat, lng) });
  })
);

router.get(
  '/:id',
  optionalAuth,
  ah(async (req, res) => {
    const issue = await loadIssue(req.params.id);
    res.json({ issue: shape(issue, req.user) });
  })
);

/** Citizen reports a new issue (with optional photo). Auto-routed to the ward officer. */
router.post(
  '/',
  requireAuth,
  requireRole('citizen'),
  upload.single('photo'),
  validate(createSchema),
  ah(async (req, res) => {
    const b = req.body;
    if (!insideBengaluru(b.lat, b.lng)) throw new HttpError(400, 'Location must be inside Bengaluru.');
    const ward = detectWard(b.lat, b.lng);
    const officer = await User.findOne({ role: 'officer', ward, active: true }).sort({ createdAt: 1 });
    const photo = await saveMedia(req.file, req.user._id);
    const now = new Date();

    const timeline = [{ kind: 'status', status: 'reported', code: 'reported', note: '', ...actor(req.user), at: now }];
    if (officer) {
      timeline.push({ kind: 'assign', code: 'auto_routed', params: { ward, officer: officer.name }, note: '', byName: 'SYSTEM', byRole: 'system', at: now });
    }

    const issue = await Issue.create({
      code: await nextIssueCode(),
      title: b.title,
      description: b.description,
      category: b.category,
      severity: b.severity,
      location: { type: 'Point', coordinates: [b.lng, b.lat] },
      landmark: b.landmark,
      ward,
      photo,
      reporter: req.user._id,
      assignedTo: officer ? officer._id : null,
      upvotes: [],
      slaDueAt: new Date(now.getTime() + SLA_HOURS[b.severity] * 36e5),
      timeline,
    });
    await User.updateOne({ _id: req.user._id }, { $inc: { points: POINTS.report } });
    const full = await loadIssue(issue._id);
    res.status(201).json({ issue: shape(full, req.user) });
  })
);

/** Toggle "me too" support. Citizens only; cannot upvote your own report. */
router.post(
  '/:id/upvote',
  requireAuth,
  requireRole('citizen'),
  ah(async (req, res) => {
    const issue = await loadIssue(req.params.id);
    if (String(issue.reporter._id) === String(req.user._id)) throw new HttpError(400, 'You cannot upvote your own report.');
    const has = issue.upvotes.map(String).includes(String(req.user._id));
    await Issue.updateOne({ _id: issue._id }, has ? { $pull: { upvotes: req.user._id } } : { $addToSet: { upvotes: req.user._id } });
    const updated = await loadIssue(issue._id);
    res.json({ issue: shape(updated, req.user) });
  })
);

/** Officer (own ward) or admin moves the issue through the workflow. */
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('officer', 'admin'),
  validate(statusSchema),
  ah(async (req, res) => {
    const issue = await loadIssue(req.params.id);
    if (!canManage(req.user, issue)) throw new HttpError(403, "Only this ward's officer or an admin can update this issue.");
    const allowed = OFFICER_TRANSITIONS[issue.status] || [];
    const { status, note } = req.body;
    if (status === 'resolved') throw new HttpError(400, 'Use "Mark fixed" and upload an after-photo to resolve.');
    if (!allowed.includes(status)) throw new HttpError(400, 'This status change is not allowed.');
    if (status === 'rejected' && note.length < 5) throw new HttpError(400, 'A reason is required to reject an issue.');

    issue.status = status;
    if (!issue.assignedTo && req.user.role === 'officer') issue.assignedTo = req.user._id;
    issue.timeline.push({ kind: 'status', status, code: status, note, ...actor(req.user) });
    await issue.save();
    res.json({ issue: shape(await loadIssue(issue._id), req.user) });
  })
);

/** Proof-of-fix: an issue can only be resolved with an after-photo and a note. */
router.post(
  '/:id/resolve',
  requireAuth,
  requireRole('officer', 'admin'),
  upload.single('photo'),
  validate(resolveSchema),
  ah(async (req, res) => {
    const issue = await loadIssue(req.params.id);
    if (!canManage(req.user, issue)) throw new HttpError(403, "Only this ward's officer or an admin can update this issue.");
    if (!['acknowledged', 'in_progress', 'reopened'].includes(issue.status)) {
      throw new HttpError(400, 'Acknowledge the issue before marking it fixed.');
    }
    if (!req.file) throw new HttpError(400, 'An after-repair photo is mandatory. No photo, no closure.');

    issue.resolutionPhoto = await saveMedia(req.file, req.user._id);
    issue.resolutionNote = req.body.note;
    issue.status = 'resolved';
    issue.resolvedAt = new Date();
    issue.timeline.push({ kind: 'status', status: 'resolved', code: 'resolved', note: req.body.note, ...actor(req.user) });
    await issue.save();
    res.json({ issue: shape(await loadIssue(issue._id), req.user) });
  })
);

/** The original reporter confirms the fix, or reopens it if it was a fake closure. */
router.post(
  '/:id/verify',
  requireAuth,
  requireRole('citizen'),
  validate(verifySchema),
  ah(async (req, res) => {
    const issue = await loadIssue(req.params.id);
    if (String(issue.reporter._id) !== String(req.user._id)) throw new HttpError(403, 'Only the citizen who reported this can verify the fix.');
    if (issue.status !== 'resolved') throw new HttpError(400, 'Only resolved issues can be verified.');
    const { accepted, note } = req.body;

    if (accepted) {
      issue.status = 'verified';
      issue.verifiedAt = new Date();
      issue.escalated = false;
      issue.timeline.push({ kind: 'status', status: 'verified', code: 'verified', note, ...actor(req.user) });
      await User.updateOne({ _id: req.user._id }, { $inc: { points: POINTS.verify } });
    } else {
      if (note.length < 5) throw new HttpError(400, 'Tell the officer what is still wrong (min 5 chars).');
      issue.status = 'reopened';
      issue.reopenCount += 1;
      issue.escalated = true; // fake/poor closures go straight to the admin
      issue.resolvedAt = null;
      issue.slaDueAt = new Date(Date.now() + REOPEN_SLA_HOURS * 36e5);
      issue.timeline.push({ kind: 'status', status: 'reopened', code: 'reopened', note, ...actor(req.user) });
      issue.timeline.push({ kind: 'escalation', code: 'esc_disputed', note: '', byName: 'SYSTEM', byRole: 'system' });
    }
    await issue.save();
    res.json({ issue: shape(await loadIssue(issue._id), req.user) });
  })
);

/** Officer/admin adds a public progress note. */
router.post(
  '/:id/notes',
  requireAuth,
  requireRole('officer', 'admin'),
  validate(z.object({ note: z.string().trim().min(2).max(500) })),
  ah(async (req, res) => {
    const issue = await loadIssue(req.params.id);
    if (!canManage(req.user, issue)) throw new HttpError(403, 'Not your ward.');
    issue.timeline.push({ kind: 'note', code: 'note', note: req.body.note, ...actor(req.user) });
    await issue.save();
    res.json({ issue: shape(await loadIssue(issue._id), req.user) });
  })
);

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = router;
