/**
 * Global error handler middleware.
 * Registered LAST in the middleware pipeline.
 * All errors that reach this point will be handled here.
 * 
 * Returns structured JSON error responses.
 * Does not expose stack traces or raw database errors.
 * Preserves response structure: { success: false, message: "...", errors: [] }
 */

const errorHandler = function (err, req, res, next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal Server Error'
  let errors = []

  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400
    errors = Object.values(err.errors)
      .map((val) => val.message)
    message = errors.join(', ')
  }

  // Handle Mongoose duplicate key error (e.g., duplicate email)
  if (err.code === 11000) {
    statusCode = 409
    message = 'Duplicate field value entered. Please use a different value.'
    errors = [message]
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format.'
    errors = [message]
  }

  // Handle JWT verification errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token.'
    errors = [message]
  }

  // Handle JWT token expired
  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired.'
    errors = [message]
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}

module.exports = errorHandler