const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../middleware/error');

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
});

const startSession = (res, user) => {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
};

const str = (v) => (typeof v === 'string' ? v.trim() : '');

exports.register = asyncHandler(async (req, res) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!name) throw new AppError('Name is required');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('Enter a valid email address');
  if (password.length < 8 || password.length > 72) throw new AppError('Password must be 8 to 72 characters');

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  startSession(res, user);
  res.status(201).json({ success: true, data: user });
});

exports.login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = email && (await User.findOne({ email }).select('+password'));
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Invalid email or password', 401);
  }
  startSession(res, user);
  res.json({ success: true, data: user });
});

exports.logout = (req, res) => {
  res.clearCookie('token', cookieOptions());
  res.json({ success: true, data: null });
};

exports.me = (req, res) => res.json({ success: true, data: req.user });
