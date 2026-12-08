/**
 * Parcel Controller.
 * Handles all parcel operations: booking, my parcels, cancellation, status update.
 */

const Parcel = require('../models/Parcel.js')
const Customer = require('../models/Customer.js')
const Hub = require('../models/Hub.js')
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv')
const parcelEventEmitter = require('../events/parcelEvents.js')

dotenv.config()

/**
 * 5. BOOK PARCEL
 * POST /api/v1/parcels
 * Access: Customer only.
 */
const bookParcel = async function (req, res) {
  try {
    const customerId = req.user.id
    const {
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
    } = req.body

    // Verify originHubId exists in database
    const hub = await Hub.findById(originHubId).lean()
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: 'Invalid origin hub ID. Hub does not exist.',
      })
    }

    // Check if hub is operational
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book from a hub that is not operational.',
      })
    }

    // Generate unique trackingId: SP + timestamp + random digits
    const timestamp = Date.now().toString().slice(-6)
    const randomDigits = Math.floor(1000 + Math.random() * 9000)
    const trackingId = `SP${timestamp}${randomDigits}`

    // Use authenticated customer's ID
    const customer = await Customer.findById(customerId).lean()
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.',
      })
    }

    // Calculate charge on server (frontend charge is ignored)
    let charge
    if (serviceType === 'express') {
      charge = Math.round((50 + 20 * weightKg) * 1.5)
    } else {
      charge = Math.round(50 + 20 * weightKg)
    }

    // Set initial status to 'booked'
    const newParcel = new Parcel({
      trackingId,
      customerId,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    })

    await newParcel.save()

    // Get customer email for notification (reuse already-declared customer)
    const customerEmail = customer.email

    // Emit parcel-booked event asynchronously (do not await)
    // This will trigger the notification listener, but the HTTP response
    // will be sent immediately without waiting for the notification
    if (customerEmail) {
      parcelEventEmitter.emit('parcel-booked', {
        trackingId,
        destinationCity,
        customerEmail,
      })
    }

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      data: {
        _id: newParcel._id,
        trackingId,
        destinationCity: newParcel.destinationCity,
        weightKg: newParcel.weightKg,
        serviceType: newParcel.serviceType,
        charge: newParcel.charge,
        status: newParcel.status,
      },
    })
  } catch (error) {
    console.error('Book parcel error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while booking parcel. Please try again.',
    })
  }
}

/**
 * 6. GET MY PARCELS
 * GET /api/v1/parcels/my
 * Access: Customer only.
 */
const getMyParcels = async function (req, res) {
  try {
    const customerId = req.user.id

    // Fetch only that customer's parcels, sorted by newest first
    const parcels = await Parcel.find({ customerId })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .lean()

    return res.json({
      success: true,
      message: 'Your parcels retrieved successfully',
      data: parcels,
    })
  } catch (error) {
    console.error('Get my parcels error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your parcels.',
    })
  }
}

/** Find a parcel by tracking ID for agent status updates. */
const getParcelByTrackingId = async function (req, res) {
  try {
    const trackingId = String(req.params.trackingId || '').trim()
    const parcel = await Parcel.findOne({ trackingId })
      .populate('originHubId', 'name city')
      .lean()

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'No parcel found with that tracking ID.',
      })
    }

    return res.json({
      success: true,
      message: 'Parcel retrieved successfully.',
      data: parcel,
    })
  } catch (error) {
    console.error('Find parcel by tracking ID error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while looking up the parcel.',
    })
  }
}

/**
 * 7. CANCEL OWN PARCEL
 * PATCH /api/v1/parcels/:id/cancel
 * Access: Owner only.
 */
const cancelParcel = async function (req, res) {
  try {
    const { id } = req.params
    const customerId = req.user.id

    // Find the parcel by MongoDB ID
    const parcel = await Parcel.findById(id)

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      })
    }

    // Check whether parcel.customerId matches req.user.id
    if (parcel.customerId.toString() !== customerId) {
      return res.status(403).json({
        success: false,
        message: 'You are not the owner of this parcel. Cancellation denied.',
      })
    }

    // Allow cancellation only when status is 'booked'
    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Parcel cannot be cancelled. Current status: ${parcel.status}. Only 'booked' parcels can be cancelled.`,
      })
    }

    // Set status to 'cancelled'
    parcel.status = 'cancelled'
    await parcel.save()

    return res.json({
      success: true,
      message: 'Parcel cancelled successfully',
      data: parcel,
    })
  } catch (error) {
    console.error('Cancel parcel error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while cancelling parcel.',
    })
  }
}

/**
 * 8. UPDATE PARCEL STATUS
 * PATCH /api/v1/parcels/:id/status
 * Access: Agent only.
 * Allowed flow: booked → in-transit → out-for-delivery → delivered
 */
const updateParcelStatus = async function (req, res) {
  try {
    const { id } = req.params
    const { status } = req.body
    const userRole = req.user.role

    // Find the parcel by MongoDB ID
    const parcel = await Parcel.findById(id)

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      })
    }

    // Define allowed status flow
    const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

    // Get current status index
    const currentIndex = FLOW.indexOf(parcel.status)
    const requestedIndex = FLOW.indexOf(status)

    // Validation checks
    if (requestedIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status '${status}'. Allowed values: ${FLOW.join(', ')}`,
      })
    }

    // Reject backward movement
    if (requestedIndex <= currentIndex) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. Cannot move backward from '${parcel.status}'.`,
      })
    }

    // Reject skipped statuses (must be immediately next)
    if (requestedIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. Must move to the immediately next status: '${FLOW[currentIndex + 1]}'.`,
      })
    }

    // Update status
    parcel.status = status
    await parcel.save()

    return res.json({
      success: true,
      message: `Parcel status updated to ${status}.`,
      data: parcel,
    })
  } catch (error) {
    console.error('Update parcel status error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while updating parcel status.',
    })
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  getParcelByTrackingId,
  cancelParcel,
  updateParcelStatus,
}
