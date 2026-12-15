const { Schema, model } = require('mongoose');

const EMPLOYMENT_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];
const STATUSES = ['Applied', 'Assessment', 'Interview', 'Awaiting Result', 'Offered', 'Accepted', 'Rejected', 'Withdrawn'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const statusHistorySchema = new Schema(
  {
    previousStatus: { type: String, enum: { values: STATUSES, message: 'Invalid previous status' }, required: true },
    newStatus: { type: String, enum: { values: STATUSES, message: 'Invalid new status' }, required: true },
    changedAt: { type: Date, required: true },
  },
  { _id: false }
);

const isoDay = {
  type: String,
  trim: true,
  validate: {
    validator: (v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v).toISOString().slice(0, 10) === v),
    message: 'Dates must be valid YYYY-MM-DD values',
  },
};
const text = (max, extra = {}) => ({ type: String, trim: true, maxlength: max, ...extra });

const applicationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    company: text(120, { required: [true, 'Company name is required'] }),
    role: text(120, { required: [true, 'Job role is required'] }),
    employmentType: { type: String, enum: { values: EMPLOYMENT_TYPES, message: 'Invalid employment type' } },
    status: { type: String, enum: { values: STATUSES, message: 'Invalid status' }, default: 'Applied' },
    statusHistory: { type: [statusHistorySchema], default: [] },
    priority: { type: String, enum: { values: PRIORITIES, message: 'Invalid priority' }, default: 'Medium' },
    source: text(120),
    location: text(120),
    appliedDate: isoDay,
    deadline: isoDay,
    assessmentDate: Date,
    interviewDate: Date,
    jobUrl: text(2000, {
      validate: {
        validator: (v) => {
          if (!v) return true;
          try {
            return ['http:', 'https:'].includes(new URL(v).protocol);
          } catch {
            return false;
          }
        },
        message: 'Job URL must be a valid http or https URL',
      },
    }),
    compensation: text(120),
    notes: { type: String, maxlength: [5000, 'Notes must be 5000 characters or fewer'] },
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, updatedAt: -1 });
applicationSchema.set('toJSON', {
  transform: (_, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = model('Application', applicationSchema);
module.exports.EMPLOYMENT_TYPES = EMPLOYMENT_TYPES;
module.exports.STATUSES = STATUSES;
module.exports.PRIORITIES = PRIORITIES;
