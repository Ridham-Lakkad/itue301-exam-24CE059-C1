/**
 * Database connection module using Mongoose.
 * Connects to MongoDB using the MONGO_URI environment variable.
 * Exports the connection object for use across the application.
 */

const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel'

/**
 * Connect to MongoDB.
 * Uses async/await for the connection.
 * Logs success or failure messages.
 */
async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('✅ MongoDB connected successfully: ' + MONGODB_URI)
  } catch (error) {
    console.error('❌ MongoDB connection failed: ' + error.message)
    process.exit(1)
  }
}

/**
 * Optional: Disconnect from MongoDB.
 */
async function disconnectDB() {
  await mongoose.disconnect()
  console.log('👋 MongoDB disconnected')
}

module.exports = { connectDB, disconnectDB }