import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';

const router = Router();

// Slows down password guessing.
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many tries. Please wait a few minutes.' } }));

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

const session = (user) => ({
  token: jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { id: user._id, username: user.username, email: user.email },
});

router.post('/signup', async (req, res) => {
  const username = clean(req.body?.username);
  const email = clean(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return res.status(400).json({ message: 'Username must be 3 to 20 letters, numbers or underscores.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email.' });
  }
  // bcrypt only reads the first 72 bytes of a password.
  if (password.length < 6 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Password must be 6 to 72 characters.' });
  }

  try {
    const user = await User.create({ username, email, passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json(session(user));
  } catch (err) {
    // 11000 = MongoDB duplicate key
    if (err.code === 11000) {
      return res.status(409).json({ message: 'This username or email is already used.' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong email or password.' });
  }
  res.json(session(user));
});

export default router;
