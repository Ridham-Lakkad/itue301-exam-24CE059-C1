/**
 * JWT Authentication middleware.
 * 
 * Requirements:
 * 1. Read the Authorization header
 * 2. Expect format: Bearer <token>
 * 3. Return 401 if the token is missing
 * 4. Verify the token using JWT_SECRET
 * 5. Return 401 for invalid or expired tokens
 * 6. Attach the following object to the request: req.user = { id, role }
 * 7. Pass the request to the next middleware after successful verification
 */

const jwt = require('jsonwebtoken')

const authGuard = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    // Check if Authorization header exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization header missing or invalid format. Expected: Bearer <token>',
      })
    }

    // Extract the token
    const token = authHeader.split(' ')[1] // "Bearer <token>" -> token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token not found',
      })
    }

    // Verify JWT using JWT_SECRET from env
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Attach user to request
    req.user = {
      id: decoded.id,
      role: decoded.role,
    }

    next()
  } catch (error) {
    // Token expired or invalid
    console.error('JWT verification error:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Token expired or invalid. Please log in again.',
    })
  }
}

module.exports = authGuard