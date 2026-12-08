/**
 * Role authorization middleware.
 * 
 * Usage: authorize('agent'), authorize('customer'), authorize('agent', 'customer')
 * 
 * Checks if req.user.role is included in the permitted roles array.
 * Returns 403 if role is not permitted.
 * Allows request if role is authorized.
 */

const authorize = function (...allowedRoles) {
  return function (req, res, next) {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: 'User role not found. Authentication required.',
      })
    }

    const userRole = req.user.role

    // Check if user's role is in the allowed list
    const isAuthorized = allowedRoles.includes(userRole)

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: `Role '${userRole}' is not authorized to perform this action. Required roles: ${allowedRoles.join(', ')}`,
      })
    }

    next()
  }
}

module.exports = authorize