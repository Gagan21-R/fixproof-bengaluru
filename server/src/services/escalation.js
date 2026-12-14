const Issue = require('../models/Issue');
const { OPEN_STATUSES } = require('../config/constants');

/**
 * Marks every open issue whose SLA deadline has passed as escalated and
 * writes an entry to its public timeline. Idempotent: already-escalated
 * issues are skipped. Runs on a timer and on demand from the admin panel.
 */
async function escalateOverdue(now = new Date()) {
  const res = await Issue.updateMany(
    { status: { $in: OPEN_STATUSES }, slaDueAt: { $lt: now }, escalated: false },
    {
      $set: { escalated: true },
      $push: {
        timeline: {
          kind: 'escalation',
          code: 'esc_sla',
          note: '',
          byName: 'SYSTEM',
          byRole: 'system',
          at: now,
        },
      },
    }
  );
  return res.modifiedCount;
}

/** Priority used to order an officer's queue: severity, public support, and lateness. */
function priorityScore(issue, now = Date.now()) {
  const overdueHrs = Math.max(0, (now - new Date(issue.slaDueAt).getTime()) / 36e5);
  const upvotes = issue.upvotes ? issue.upvotes.length : issue.upvoteCount || 0;
  return issue.severity * 10 + upvotes * 3 + (issue.status === 'reopened' ? 25 : 0) + Math.min(overdueHrs, 100);
}

module.exports = { escalateOverdue, priorityScore };
