/**
 * Global Express error-handling middleware (must be registered last with 4 arguments).
 * Maps Mongoose/JWT/DB errors to clean HTTP status codes and never exposes stack traces.
 */
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (err.code === 11000) {
    const duplicateKeys = err.keyPattern ? Object.keys(err.keyPattern) : [];
    if (duplicateKeys.includes('email')) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }
    if (duplicateKeys.includes('doctorId')) {
      return res.status(409).json({
        success: false,
        message: 'This slot is already booked for the selected doctor',
      });
    }
    return res.status(409).json({
      success: false,
      message: 'Duplicate value already exists',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path} value`,
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }

  const statusCode = err.status || 500;
  const message = statusCode < 500 ? err.message : 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
