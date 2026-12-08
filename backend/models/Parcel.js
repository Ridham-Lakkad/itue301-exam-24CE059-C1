/**
 * Parcel model for SwiftParcel booking and tracking.
 * Represents a booking made by a customer.
 */

const mongoose = require('mongoose')

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, 'Tracking ID is required.'],
      unique: true,
      index: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required.'],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub ID is required.'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required.'],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight in kg is required.'],
      min: [0.1, 'Weight must be at least 0.1 kg.'],
      max: [30, 'Weight must not exceed 30 kg.'],
    },
    serviceType: {
      type: String,
      required: [true, 'Service type is required.'],
      default: 'standard',
      enum: ['standard', 'express'],
    },
    charge: {
      type: Number,
      required: [true, 'Charge is required.'],
      min: [0, 'Charge must be at least 0.'],
    },
    status: {
      type: String,
      required: [true, 'Parcel status is required.'],
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  {
    timestamps: true,
  }
)

// Index for frequent queries: customer's parcels, status filtering
parcelSchema.index({ customerId: 1, status: 1 })
parcelSchema.index({ trackingId: 1 })
// Compound index for querying parcels by customer, sorted by creation date
parcelSchema.index({ customerId: 1, createdAt: -1 })

const Parcel = mongoose.model('Parcel', parcelSchema, 'Parcel')

module.exports = Parcel