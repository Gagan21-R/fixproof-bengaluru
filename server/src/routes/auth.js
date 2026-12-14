const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');
const { ah, validate, HttpError } = require('../utils/http');

const router = express.Router();

// Brute-force protection on credential endpoints.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT || 50),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in a few minutes.' },
});

const password = z
  .string()
  .min(8, 'must be at least 8 characters')
  .max(72)
  .regex(/[A-Za-z]/, 'must contain a letter')
  .regex(/[0-9]/, 'must contain a number');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'is too short').max(60),
  email: z.string().trim().toLowerCase().email('is not a valid email'),
  password,
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('is not a valid email'),
  password: z.string().min(1, 'is required'),
});

// Public sign-up always creates a CITIZEN. Officers/admins are created by an admin.
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  ah(async (req, res) => {
    const exists = await User.findOne({ email: req.body.email });
    if (exists) throw new HttpError(409, 'That email is already registered.');
    const user = await User.create({ ...req.body, role: 'citizen' });
    res.status(201).json({ token: signToken(user), user });
  })
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  ah(async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    // Same message for unknown email and wrong password (no account enumeration).
    if (!user || !(await user.comparePassword(req.body.password))) {
      throw new HttpError(401, 'Email or password is incorrect.');
    }
    if (!user.active) throw new HttpError(403, 'This account has been disabled by an admin.');
    res.json({ token: signToken(user), user });
  })
);

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

module.exports = router;
