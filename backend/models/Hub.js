/**
 * Hub model for SwiftParcel pickup/drop-off locations.
 * Represents a physical hub where parcels are processed.
 */

const mongoose = require('mongoose')

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required.'],
      trim: true,
      maxlength: [100, 'Hub name cannot exceed 100 characters.'],
    },
    city: {
      type: String,
      required: [true, 'Hub city is required.'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Hub pincode is required.'],
      trim: true,
      match: [/^\d{6}$/, 'Hub pincode must be exactly 6 digits.'],
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

// Index on city for faster hub searches
hubSchema.index({ city: 1 })

const Hub = mongoose.model('Hub', hubSchema, 'Hub')

module.exports = Hub