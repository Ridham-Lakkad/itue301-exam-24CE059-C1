/**
 * Authentication Routes.
 * POST /api/v1/auth/register
 * POST /api/v1/auth/login
 */

const Router = require('express').Router
const { register, login } = require('../controllers/authController.js')

const router = Router()

// Public routes
router.post('/register', register)
router.post('/login', login)

module.exports = router