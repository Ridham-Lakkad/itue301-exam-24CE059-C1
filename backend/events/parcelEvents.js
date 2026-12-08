/**
 * Parcel Events - Custom EventEmitter for SwiftParcel.
 * 
 * Provides a shared EventEmitter instance that can be used
 * to notify interested listeners about parcel events
 * such as booking, status changes, and cancellations.
 * 
 * Uses Node.js built-in EventEmitter.
 */

const EventEmitter = require('events')

// Create a shared event instance
const parcelEventEmitter = new EventEmitter()

// Log when an event is emitted (useful for debugging)
parcelEventEmitter.on('newListener', (eventName, listener) => {
  // eslint-disable-line no-unused-vars
  // Could add logging or monitoring here
})

module.exports = parcelEventEmitter