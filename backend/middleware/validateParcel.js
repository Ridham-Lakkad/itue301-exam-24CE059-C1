/**
 * Parcel booking validation middleware.
 * Validates parcel request BEFORE any database queries.
 * Does NOT make any database calls.
 * 
 * Checks:
 * 1. destinationCity is a non-empty string
 * 2. weightKg is a valid positive number
 * 3. serviceType must be 'standard' or 'express'
 * 4. originHubId is provided
 */

const validateParcel = function (req, res, next) {
  const errors = []

  // 1. Validate destinationCity
  if (!req.body.destinationCity || typeof req.body.destinationCity !== 'string' || req.body.destinationCity.trim().length === 0) {
    errors.push('destinationCity must be a non-empty string.')
  }

  // 2. Validate weightKg
  if (req.body.weightKg === undefined || req.body.weightKg === null) {
    errors.push('weightKg is required.')
  } else if (typeof req.body.weightKg !== 'number' || !Number.isFinite(req.body.weightKg)) {
    errors.push('weightKg must be a valid number.')
  } else if (req.body.weightKg < 0.1 || req.body.weightKg > 30) {
    errors.push('weightKg must be between 0.1 and 30 kg.')
  }

  // 3. Validate serviceType
  if (!req.body.serviceType || !['standard', 'express'].includes(req.body.serviceType)) {
    errors.push('serviceType must be either "standard" or "express".')
  }

  // 4. Validate originHubId is provided
  if (!req.body.originHubId) {
    errors.push('originHubId is required.')
  }

  // If there are validation errors, return 400
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    })
  }

  next()
}

module.exports = validateParcel
