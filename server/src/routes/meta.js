const express = require('express');
const Issue = require('../models/Issue');
const Media = require('../models/Media');
const User = require('../models/User');
const { ah, HttpError } = require('../utils/http');
const { WARDS, CATEGORIES, OPEN_STATUSES, SLA_HOURS } = require('../config/constants');

const router = express.Router();

router.get('/health', (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

router.get('/meta', (_req, res) => res.json({ wards: WARDS, categories: CATEGORIES, slaHours: SLA_HOURS }));

/**
 * Public ward accountability scorecard. Grades each ward on resolution rate,
 * SLA breaches and disputed (reopened) closures.
 */
router.get(
  '/stats',
  ah(async (_req, res) => {
    const now = new Date();
    const issues = await Issue.find({}, 'ward category status slaDueAt createdAt resolvedAt verifiedAt reopenCount escalated').lean();

    const byStatus = {};
    const byCategory = {};
    const wards = Object.fromEntries(
      WARDS.map((w) => [w.name, { ward: w.name, total: 0, open: 0, fixed: 0, overdue: 0, reopened: 0, hours: [] }])
    );

    for (const i of issues) {
      byStatus[i.status] = (byStatus[i.status] || 0) + 1;
      byCategory[i.category] = (byCategory[i.category] || 0) + 1;
      const w = wards[i.ward];
      if (!w) continue;
      w.total += 1;
      if (OPEN_STATUSES.includes(i.status)) {
        w.open += 1;
        if (new Date(i.slaDueAt) < now) w.overdue += 1;
      }
      if (['resolved', 'verified'].includes(i.status)) {
        w.fixed += 1;
        if (i.resolvedAt) w.hours.push((new Date(i.resolvedAt) - new Date(i.createdAt)) / 36e5);
      }
      w.reopened += i.reopenCount || 0;
    }

    const wardRows = Object.values(wards).map((w) => {
      const avgFixHours = w.hours.length ? Math.round(w.hours.reduce((a, b) => a + b, 0) / w.hours.length) : null;
      const fixRate = w.total ? w.fixed / w.total : 0;
      const breachRate = w.open ? w.overdue / w.open : 0;
      const disputeRate = w.fixed + w.reopened ? w.reopened / (w.fixed + w.reopened) : 0;
      const score = w.total ? Math.round(100 * (0.5 * fixRate + 0.3 * (1 - breachRate) + 0.2 * (1 - disputeRate))) : null;
      const grade = score === null ? '—' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F';
      const { hours, ...rest } = w;
      return { ...rest, avgFixHours, score, grade };
    });
    wardRows.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

    const open = issues.filter((i) => OPEN_STATUSES.includes(i.status)).length;
    const overdue = issues.filter((i) => OPEN_STATUSES.includes(i.status) && new Date(i.slaDueAt) < now).length;
    const fixed = issues.filter((i) => ['resolved', 'verified'].includes(i.status)).length;
    const citizens = await User.countDocuments({ role: 'citizen' });

    res.json({
      totals: { total: issues.length, open, overdue, fixed, verified: byStatus.verified || 0, escalated: issues.filter((i) => i.escalated).length, citizens },
      byStatus,
      byCategory,
      wards: wardRows,
    });
  })
);

/** Serves stored photos. Long cache: media is immutable. */
router.get(
  '/media/:id',
  ah(async (req, res) => {
    const m = await Media.findById(req.params.id).lean();
    if (!m) throw new HttpError(404, 'Photo not found.');
    res.set('Content-Type', m.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    res.send(m.data.buffer ? Buffer.from(m.data.buffer) : m.data);
  })
);

module.exports = router;
