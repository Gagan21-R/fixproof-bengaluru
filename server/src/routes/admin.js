const express = require('express');
const { z } = require('zod');
const User = require('../models/User');
const Issue = require('../models/Issue');
const { requireAuth, requireRole } = require('../middleware/auth');
const { ah, validate, HttpError } = require('../utils/http');
const { escalateOverdue } = require('../services/escalation');
const { WARD_NAMES, ROLES } = require('../config/constants');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

router.get(
  '/users',
  validate(z.object({ role: z.enum(ROLES).optional() }), 'query'),
  ah(async (req, res) => {
    const filter = req.validQuery.role ? { role: req.validQuery.role } : {};
    const users = await User.find(filter).sort({ role: 1, ward: 1, name: 1 }).lean();
    const openByOfficer = await Issue.aggregate([
      { $match: { status: { $in: ['reported', 'acknowledged', 'in_progress', 'reopened'] }, assignedTo: { $ne: null } } },
      { $group: { _id: '$assignedTo', open: { $sum: 1 } } },
    ]);
    const openMap = Object.fromEntries(openByOfficer.map((o) => [String(o._id), o.open]));
    res.json({ users: users.map(({ password, __v, ...u }) => ({ ...u, openAssigned: openMap[String(u._id)] || 0 })) });
  })
);

const createStaffSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8).max(72).regex(/[A-Za-z]/, 'must contain a letter').regex(/[0-9]/, 'must contain a number'),
    role: z.enum(['officer', 'admin']),
    ward: z.enum(WARD_NAMES).optional(),
  })
  .refine((d) => d.role !== 'officer' || d.ward, { message: 'is required for officers', path: ['ward'] });

/** Only admins can create officer/admin accounts. */
router.post(
  '/users',
  validate(createStaffSchema),
  ah(async (req, res) => {
    if (await User.findOne({ email: req.body.email })) throw new HttpError(409, 'That email is already registered.');
    const user = await User.create({ ...req.body, ward: req.body.role === 'officer' ? req.body.ward : null });
    res.status(201).json({ user });
  })
);

router.patch(
  '/users/:id',
  validate(z.object({ active: z.boolean().optional(), ward: z.enum(WARD_NAMES).optional(), role: z.enum(ROLES).optional() })),
  ah(async (req, res) => {
    if (String(req.params.id) === String(req.user._id) && (req.body.active === false || (req.body.role && req.body.role !== 'admin'))) {
      throw new HttpError(400, 'You cannot disable or demote your own admin account.');
    }
    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, 'User not found.');
    Object.assign(user, req.body);
    if (user.role === 'officer' && !user.ward) throw new HttpError(400, 'Officers need a ward.');
    if (user.role !== 'officer') user.ward = null;
    await user.save();
    res.json({ user });
  })
);

/** Re-assign an issue to a specific officer (e.g. after escalation). */
router.patch(
  '/issues/:id/assign',
  validate(z.object({ officerId: z.string().regex(/^[a-f\d]{24}$/i, 'invalid id') })),
  ah(async (req, res) => {
    const [issue, officer] = await Promise.all([Issue.findById(req.params.id), User.findById(req.body.officerId)]);
    if (!issue) throw new HttpError(404, 'Issue not found.');
    if (!officer || officer.role !== 'officer' || !officer.active) throw new HttpError(400, 'Pick an active officer.');
    issue.assignedTo = officer._id;
    issue.timeline.push({ kind: 'assign', code: 'reassigned', params: { officer: officer.name, ward: officer.ward }, note: '', by: req.user._id, byName: req.user.name, byRole: 'admin' });
    await issue.save();
    res.json({ ok: true });
  })
);

/** Run the SLA escalation sweep immediately. */
router.post(
  '/escalations/run',
  ah(async (_req, res) => {
    const escalated = await escalateOverdue();
    res.json({ escalated });
  })
);

module.exports = router;
