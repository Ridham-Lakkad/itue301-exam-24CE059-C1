/**
 * SwiftParcel Backend Server.
 * Express server with MongoDB, JWT authentication, and REST API.
 * 
 * Middleware order (important):
 * 1. requestLogger - global logging (every request)
 * 2. express.json() - parse JSON bodies
 * 3. CORS - enable CORS for frontend
 * 4. API routers mounted at /api/v1/*
 * 5. 404 handler - unknown routes (AFTER API routes)
 * 6. Global error handler - LAST
 */

const express = require('express')
const http = require('http')
const cors = require('cors')
const dotenv = require('dotenv')
const { connectDB } = require('./config/db.js')
const requestLogger = require('./middleware/requestLogger.js')
const errorHandler = require('./middleware/errorHandler.js')
const authRoutes = require('./routes/authRoutes.js')
const hubRoutes = require('./routes/hubRoutes.js')
const parcelRoutes = require('./routes/parcelRoutes.js')
const parcelEventEmitter = require('./events/parcelEvents.js')
const registerNotificationListener = require('./listeners/notificationListener.js')

dotenv.config()

// Initialize Express app
const app = express()
const port = process.env.PORT || 5000

// ==========================================
// Step 1: Database Connection
// ==========================================
connectDB()

// ==========================================
// Step 2: Middleware Configuration
// ==========================================

// 2.1: Global request logger (every request)
app.use(requestLogger)

// 2.2: Parse JSON bodies
app.use(express.json())

// 2.3: CORS configuration - allow frontend origin
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// 2.4: API routers (mounted at /api/v1/)
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

// 2.5: Register notification listener exactly once
registerNotificationListener(parcelEventEmitter)

// 2.5: 404 handler - unknown routes (registered AFTER API routes)
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: 'Route not found. Please check the URL.',
  })
})

// ==========================================
// Step 3: Global Error Handler
// ==========================================
// THIS MUST BE REGISTERED LAST, after all other middleware and routes
app.use(errorHandler)

// ==========================================
// Step 4: Start HTTP Server
// ==========================================

const server = app.listen(port, () => {
  console.log(`🚀 SwiftParcel backend running on port ${port}`)
  console.log(`📍 API base URL: http://localhost:${port}/api/v1`)
  console.log(`📚 Available endpoints:`)
  console.log(`   POST   /api/v1/auth/register`)
  console.log(`   POST   /api/v1/auth/login`)
  console.log(`   GET    /api/v1/hubs`)
  console.log(`   PATCH  /api/v1/hubs/:id`)
  console.log(`   POST   /api/v1/parcels`)
  console.log(`   GET    /api/v1/parcels/my`)
  console.log(`   GET    /api/v1/parcels/tracking/:trackingId`)
  console.log(`   PATCH  /api/v1/parcels/:id/cancel`)
  console.log(`   PATCH  /api/v1/parcels/:id/status`)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason) => {
  console.error('🛑 Unhandled Promise Rejection:', reason)
  process.exit(1)
})

// Export the server instance
module.exports = server
