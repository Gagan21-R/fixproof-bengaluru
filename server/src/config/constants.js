// Domain constants shared across the API.

const ROLES = ['citizen', 'officer', 'admin'];

// A practical subset of Bengaluru wards/localities with approximate centre points.
// Used to auto-detect the ward from a pinned location and to route to the ward officer.
const WARDS = [
  { name: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
  { name: 'Whitefield', lat: 12.9698, lng: 77.75 },
  { name: 'HSR Layout', lat: 12.9116, lng: 77.6474 },
  { name: 'Jayanagar', lat: 12.925, lng: 77.5938 },
  { name: 'Malleshwaram', lat: 13.0031, lng: 77.5643 },
  { name: 'Hebbal', lat: 13.0358, lng: 77.597 },
  { name: 'Electronic City', lat: 12.8452, lng: 77.6602 },
  { name: 'Bellandur', lat: 12.9304, lng: 77.6784 },
  { name: 'Yelahanka', lat: 13.1007, lng: 77.5963 },
  { name: 'Rajajinagar', lat: 12.991, lng: 77.5525 },
  { name: 'BTM Layout', lat: 12.9166, lng: 77.6101 },
  { name: 'Marathahalli', lat: 12.9591, lng: 77.6974 },
  { name: 'Basavanagudi', lat: 12.9406, lng: 77.5738 },
];
const WARD_NAMES = WARDS.map((w) => w.name);

const CATEGORIES = {
  pothole: 'Pothole',
  garbage: 'Garbage black-spot',
  streetlight: 'Streetlight out',
  waterlogging: 'Waterlogging',
  footpath: 'Broken footpath',
  water_leak: 'Water pipe leak',
};

const STATUSES = ['reported', 'acknowledged', 'in_progress', 'resolved', 'verified', 'reopened', 'rejected'];
const OPEN_STATUSES = ['reported', 'acknowledged', 'in_progress', 'reopened'];

// SLA (hours to fix) by severity 1..5
const SLA_HOURS = { 1: 168, 2: 120, 3: 72, 4: 48, 5: 24 };
const REOPEN_SLA_HOURS = 48;

// Allowed workflow transitions performed by an officer/admin via PATCH /status.
// 'resolved' is not here: it needs proof (POST /resolve). 'verified'/'reopened' belong to the reporter.
const OFFICER_TRANSITIONS = {
  reported: ['acknowledged', 'rejected'],
  acknowledged: ['in_progress', 'rejected'],
  in_progress: [],
  reopened: ['acknowledged', 'in_progress'],
};

const POINTS = { report: 10, verify: 5 };

module.exports = {
  ROLES, WARDS, WARD_NAMES, CATEGORIES, STATUSES, OPEN_STATUSES,
  SLA_HOURS, REOPEN_SLA_HOURS, OFFICER_TRANSITIONS, POINTS,
};
