/**
 * Seed script for Hub records.
 * Uses the existing Hub Mongoose model and Atlas connection.
 * Idempotent: running repeatedly will not create duplicate hubs.
 */

const mongoose = require('mongoose')
const Hub = require('../models/Hub.js')

// Read MongoDB URI from environment
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel'

/**
 * Connect to MongoDB, seed hubs, then disconnect.
 */
async function seedHubs() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('📦 Connected to MongoDB for hub seeding')

    // Define the hubs to seed (idempotent via findOneAndUpdate with upsert)
    const hubs = [
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Anand Hub',
        city: 'Anand',
        pincode: '388001',
        isOperational: true,
      },
      {
        name: 'Inactive Test Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: false,
      },
    ]

    for (const hubData of hubs) {
      // Use findOneAndUpdate with upsert to ensure idempotency
      // We match by pincode (unique identifier for hubs)
      const hub = await Hub.findOneAndUpdate(
        { pincode: hubData.pincode },
        { $set: hubData },
        {
          new: true, // Return the updated/created document
          upsert: true,
        }
      )
      const status = hub.isOperational ? 'active' : 'inactive'
      console.log(`✅ Hub seeded/updated: ${hub.name} (${status})`)
    }

    console.log('🎉 Hub seeding complete')
  } catch (error) {
    console.error('❌ Error during hub seeding:', error.message)
    throw error
  } finally {
    // Always close the connection
    await mongoose.disconnect()
    console.log('👋 MongoDB connection disconnected')
  }
}

// Run the seed function
seedHubs().then(() => {
  // Exit process with code 0 on success, 1 on failure
  process.exit(0)
}).catch((error) => {
  console.error('❌ Hub seeding failed:', error)
  process.exit(1)
})