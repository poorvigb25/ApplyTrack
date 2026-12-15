class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join('. ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'Email is already registered';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  } else if (!err.status) {
    console.error(err);
    status = 500;
    message = 'Internal server error';
  }
  res.status(status).json({ success: false, message });
};

module.exports = { AppError, asyncHandler, notFound, errorHandler };
