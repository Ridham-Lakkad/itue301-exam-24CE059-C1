/**
 * Notification Listener - SwiftParcel parcel event listener.
 * 
 * Listens for parcel-booked events and simulates
 * an asynchronous notification process (e.g., email/SMS).
 * 
 * Important:
 - Errors in this listener MUST NOT crash the server.
 - The 2-second delay is asynchronous and does NOT block
   the HTTP response.
 - This listener is registered exactly once in server.js.
 */

const cache = require('../config/cache.js')
const Customer = require('../models/Customer.js')

let isRegistered = false

function registerListener(parcelEventEmitter) {
  if (isRegistered) {
    return // Register only once
  }

  parcelEventEmitter.on('parcel-booked', async (message) => {
    try {
      const { trackingId, destinationCity, customerEmail } = message

      console.log(`[NOTIFY] start ${new Date().toISOString()}`)

      // Simulate asynchronous notification (e.g., email/SMS service)
      // 2-second delay as specified in requirements
      await new Promise((resolve) => setTimeout(resolve, 2000))

      console.log(`[NOTIFY] done ${new Date().toISOString()}`)
    } catch (error) {
      // Catch listener errors so they cannot crash the server
      console.error(`[NOTIFY] error: ${error.message}`)
    }
  })

  isRegistered = true
}

module.exports = registerListener