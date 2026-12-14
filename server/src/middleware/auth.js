const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError } = require('../utils/http');

function jwtSecret() {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return s || 'dev-only-insecure-secret-change-me';
}

function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, jwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

async function resolveUser(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  let payload;
  try {
    payload = jwt.verify(token, jwtSecret());
  } catch {
    throw new HttpError(401, 'Session expired or invalid. Please log in again.');
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.active) throw new HttpError(401, 'Account not found or disabled.');
  return user;
}

/** Requires a valid JWT. Attaches req.user. */
async function requireAuth(req, _res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) throw new HttpError(401, 'Login required.');
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Attaches req.user if a valid token is present, otherwise continues anonymously. */
async function optionalAuth(req, _res, next) {
  try {
    req.user = await resolveUser(req);
    next();
  } catch {
    req.user = null;
    next();
  }
}

/** Role-based access control: requireRole('officer', 'admin') */
function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'Login required.'));
    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have access to this action.'));
    }
    next();
  };
}

module.exports = { signToken, requireAuth, optionalAuth, requireRole };
