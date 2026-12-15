const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, asyncHandler } = require('./error');

module.exports = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new AppError('Authentication required', 401);
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError('Session expired. Please log in again', 401);
  }
  const user = await User.findById(payload.id);
  if (!user) throw new AppError('Authentication required', 401);
  req.user = user;
  next();
});
