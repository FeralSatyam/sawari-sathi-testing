const logger = require('../utils/logger');
const { error } = require('../utils/response');

function notFoundHandler(req, res) {
  return error(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (statusCode >= 500) {
    logger.error(err.message, { stack: err.stack, path: req.originalUrl });
  } else {
    logger.warn(err.message, { path: req.originalUrl });
  }

  if (err.name === 'ValidationError') {
    return error(res, 'Validation failed', 400, Object.values(err.errors).map((e) => e.message));
  }

  if (err.code === 11000) {
    return error(res, 'Duplicate entry. This record already exists.', 409);
  }

  return error(res, message, statusCode);
}

module.exports = { notFoundHandler, errorHandler };
