const Application = require('../models/Application');
const { asyncHandler } = require('../middleware/error');

const ACTIVE = ['Applied', 'Assessment', 'Interview', 'Awaiting Result'];

exports.summary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [total, active, interviews, offers, recent] = await Promise.all([
    Application.countDocuments({ userId }),
    Application.countDocuments({ userId, status: { $in: ACTIVE } }),
    Application.countDocuments({ userId, status: 'Interview' }),
    Application.countDocuments({ userId, status: { $in: ['Offered', 'Accepted'] } }),
    Application.find({ userId }).sort({ updatedAt: -1 }).limit(5),
  ]);
  res.json({ success: true, data: { total, active, interviews, offers, recent } });
});
