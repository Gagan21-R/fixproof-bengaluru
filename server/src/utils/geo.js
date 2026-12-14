const { WARDS } = require('../config/constants');

const toRad = (d) => (d * Math.PI) / 180;

/** Great-circle distance in metres. */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Nearest ward centre to a point (simple Voronoi-style ward detection). */
function detectWard(lat, lng) {
  let best = WARDS[0];
  let bestD = Infinity;
  for (const w of WARDS) {
    const d = haversine(lat, lng, w.lat, w.lng);
    if (d < bestD) {
      bestD = d;
      best = w;
    }
  }
  return best.name;
}

// Rough bounding box of Greater Bengaluru — rejects pins dropped in another city.
const BLR_BOUNDS = { minLat: 12.7, maxLat: 13.25, minLng: 77.35, maxLng: 77.85 };
function insideBengaluru(lat, lng) {
  return lat >= BLR_BOUNDS.minLat && lat <= BLR_BOUNDS.maxLat && lng >= BLR_BOUNDS.minLng && lng <= BLR_BOUNDS.maxLng;
}

module.exports = { haversine, detectWard, insideBengaluru };
