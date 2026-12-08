/**
 * Customer model for SwiftParcel authentication.
 * Stores user credentials with hashed passwords.
 * Role is always 'customer' - public registration never sets a role.
 */

const mongoose = require('mongoose')

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required.'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Customer email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [100, 'Email cannot exceed 100 characters.'],
    },
    password: {
      type: String,
      required: [true, 'Customer password is required.'],
      select: false, // Password should not be returned in API responses by default
    },
    phone: {
      type: String,
      required: [true, 'Customer phone is required.'],
      trim: true,
      maxlength: [15, 'Phone cannot exceed 15 characters.'],
    },
    role: {
      type: String,
      default: 'customer',
      enum: ['customer', 'agent', 'admin'],
    },
  },
  {
    timestamps: true, // Creates createdAt and updatedAt fields
  }
)

// Index on email for faster uniqueness checks
customerSchema.index({ email: 1 }, { unique: true })

const Customer = mongoose.model('Customer', customerSchema, 'Customer')

module.exports = Customer