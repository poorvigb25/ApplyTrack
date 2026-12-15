const mongoose = require('mongoose');
const Application = require('../models/Application');
const { AppError, asyncHandler } = require('../middleware/error');

const FIELDS = [
  'company', 'role', 'employmentType', 'status', 'priority', 'source', 'location',
  'appliedDate', 'deadline', 'assessmentDate', 'interviewDate', 'jobUrl', 'compensation', 'notes',
];
const KEEP_EMPTY = ['company', 'role', 'status', 'priority']; // empty values must fail validation, not be cleared

// Whitelists client fields (never userId/timestamps); empty optional values become $unset.
const pick = (body = {}) => {
  const set = {};
  const unset = {};
  for (const f of FIELDS) {
    if (!(f in body)) continue;
    const v = typeof body[f] === 'string' ? body[f].trim() : body[f];
    if ((v === '' || v === null) && !KEEP_EMPTY.includes(f)) unset[f] = 1;
    else set[f] = v;
  }
  return { set, unset };
};

const findOwned = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid application ID', 400);
  const app = await Application.findOne({ _id: req.params.id, userId: req.user._id });
  if (!app) throw new AppError('Application not found', 404);
  return app;
};

exports.list = asyncHandler(async (req, res) => {
  const data = await Application.find({ userId: req.user._id }).sort({ updatedAt: -1 });
  res.json({ success: true, data });
});

exports.create = asyncHandler(async (req, res) => {
  const { set } = pick(req.body);
  const data = await Application.create({ ...set, userId: req.user._id });
  res.status(201).json({ success: true, data });
});

exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await findOwned(req) });
});

exports.update = asyncHandler(async (req, res) => {
  const { set, unset } = pick(req.body);
  const update = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  if (!Object.keys(update).length) throw new AppError('No valid fields to update', 400);

  await findOwned(req);
  const data = await Application.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, update, {
    new: true,
    runValidators: true,
  });
  if (!data) throw new AppError('Application not found', 404);
  res.json({ success: true, data });
});

exports.remove = asyncHandler(async (req, res) => {
  await findOwned(req);
  await Application.deleteOne({ _id: req.params.id, userId: req.user._id });
  res.json({ success: true, data: null });
});
