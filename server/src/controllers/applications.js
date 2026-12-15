const mongoose = require('mongoose');
const Application = require('../models/Application');
const { AppError, asyncHandler } = require('../middleware/error');
const { EMPLOYMENT_TYPES, STATUSES, PRIORITIES } = Application;

const PAGE_SIZE = 10;
const LIST_QUERY_KEYS = new Set(['search', 'status', 'priority', 'employmentType', 'sortBy', 'sortOrder', 'page']);
const SORT_FIELDS = new Set(['appliedDate', 'company']);

const queryValue = (query, key, fallback = '') => {
  const value = query[key];
  if (value === undefined) return fallback;
  if (typeof value !== 'string') throw new AppError(`Invalid ${key} query parameter`);
  return value.trim();
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
  const unknownKeys = Object.keys(req.query).filter((key) => !LIST_QUERY_KEYS.has(key));
  if (unknownKeys.length) throw new AppError(`Unsupported query parameter: ${unknownKeys[0]}`);

  const search = queryValue(req.query, 'search');
  if (search.length > 120) throw new AppError('Search must be 120 characters or fewer');

  const status = queryValue(req.query, 'status');
  const priority = queryValue(req.query, 'priority');
  const employmentType = queryValue(req.query, 'employmentType');
  const sortBy = queryValue(req.query, 'sortBy', 'appliedDate');
  const sortOrder = queryValue(req.query, 'sortOrder', 'desc');
  const pageValue = queryValue(req.query, 'page', '1');
  const page = Number(pageValue);

  if (status && !STATUSES.includes(status)) throw new AppError('Invalid status query parameter');
  if (priority && !PRIORITIES.includes(priority)) throw new AppError('Invalid priority query parameter');
  if (employmentType && !EMPLOYMENT_TYPES.includes(employmentType)) throw new AppError('Invalid employmentType query parameter');
  if (!SORT_FIELDS.has(sortBy)) throw new AppError('Invalid sortBy query parameter');
  if (!['asc', 'desc'].includes(sortOrder)) throw new AppError('Invalid sortOrder query parameter');
  if (!/^[1-9]\d*$/.test(pageValue) || !Number.isSafeInteger(page)) throw new AppError('Page must be a positive integer');

  const filter = { userId: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (employmentType) filter.employmentType = employmentType;
  if (search) {
    const matcher = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: matcher }, { role: matcher }];
  }

  const total = await Application.countDocuments(filter);
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const direction = sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortBy]: direction, _id: direction };
  let query = Application.find(filter).sort(sort).skip((currentPage - 1) * PAGE_SIZE).limit(PAGE_SIZE);
  if (sortBy === 'company') query = query.collation({ locale: 'en', strength: 2 });
  const data = await query;

  res.json({
    success: true,
    data,
    pagination: { page: currentPage, pageSize: PAGE_SIZE, total, totalPages },
  });
});

exports.board = asyncHandler(async (req, res) => {
  const data = await Application.find({ userId: req.user._id }).sort({ updatedAt: -1 });
  res.json({ success: true, data });
});

exports.schedule = asyncHandler(async (req, res) => {
  const applications = await Application.find({ userId: req.user._id })
    .select('company role status deadline assessmentDate interviewDate')
    .lean();
  const data = [];

  for (const application of applications) {
    const base = {
      applicationId: String(application._id),
      company: application.company,
      role: application.role,
      status: application.status || 'Applied',
    };
    if (application.deadline) {
      data.push({
        ...base,
        id: `${application._id}-deadline`,
        type: 'deadline',
        scheduledAt: application.deadline,
        dateOnly: true,
      });
    }
    if (application.assessmentDate) {
      data.push({
        ...base,
        id: `${application._id}-assessment`,
        type: 'assessment',
        scheduledAt: application.assessmentDate.toISOString(),
        dateOnly: false,
      });
    }
    if (application.interviewDate) {
      data.push({
        ...base,
        id: `${application._id}-interview`,
        type: 'interview',
        scheduledAt: application.interviewDate.toISOString(),
        dateOnly: false,
      });
    }
  }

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
  let data;
  if ('status' in set) {
    for (let attempt = 0; attempt < 5 && !data; attempt += 1) {
      const current = await Application.findOne({ _id: req.params.id, userId: req.user._id })
        .select('status')
        .lean();
      if (!current) throw new AppError('Application not found', 404);

      const previousStatus = current.status || 'Applied';
      const statusCondition = current.status === undefined ? { status: { $exists: false } } : { status: current.status };
      const atomicUpdate = { ...update };
      if (previousStatus !== set.status) {
        atomicUpdate.$push = {
          statusHistory: { previousStatus, newStatus: set.status, changedAt: new Date() },
        };
      }
      data = await Application.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id, ...statusCondition },
        atomicUpdate,
        { new: true, runValidators: true }
      );
    }
    if (!data) throw new AppError('Application changed while updating; try again', 409);
  } else {
    data = await Application.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, update, {
      new: true,
      runValidators: true,
    });
  }
  if (!data) throw new AppError('Application not found', 404);
  res.json({ success: true, data });
});

exports.remove = asyncHandler(async (req, res) => {
  await findOwned(req);
  await Application.deleteOne({ _id: req.params.id, userId: req.user._id });
  res.json({ success: true, data: null });
});
