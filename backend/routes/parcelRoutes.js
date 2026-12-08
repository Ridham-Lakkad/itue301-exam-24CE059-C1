/**
 * Parcel Routes.
 * POST /api/v1/parcels - book parcel (customer only)
 * GET /api/v1/parcels/my - my parcels (customer only)
 * PATCH /api/v1/parcels/:id/cancel - cancel own parcel (owner only)
 * PATCH /api/v1/parcels/:id/status - update status (agent only)
 */

const Router = require('express').Router
const {
  bookParcel,
  getMyParcels,
  getParcelByTrackingId,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController.js')
const authGuard = require('../middleware/authGuard.js')
const authorize = require('../middleware/authorize.js')
const validateParcel = require('../middleware/validateParcel.js')

const router = Router()

// Book parcel: validate and authenticate the customer before creating the parcel.
router.post('/', authGuard, authorize('customer'), validateParcel, async function (req, res) {
  try {
    // Validate required fields before database operations
    if (
      !req.body.destinationCity ||
      !req.body.weightKg ||
      !req.body.serviceType ||
      !req.body.originHubId
    ) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields for booking.',
      })
    }
    await bookParcel(req, res)
  } catch (error) {
    console.error('Book parcel route error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while booking parcel.',
    })
  }
})

// Get the signed-in customer's parcels.
router.get('/my', authGuard, authorize('customer'), async function (req, res) {
  try {
    await getMyParcels(req, res)
  } catch (error) {
    console.error('Get my parcels route error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your parcels.',
    })
  }
})

// Agent lookup by public tracking ID before advancing a parcel's status.
router.get('/tracking/:trackingId', authGuard, authorize('agent'), getParcelByTrackingId)

// Cancel own parcel: customer auth plus owner check in the controller.
router.patch('/:id/cancel', authGuard, authorize('customer'), async function (req, res) {
  try {
    await cancelParcel(req, res)
  } catch (error) {
    console.error('Cancel parcel route error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while cancelling parcel.',
    })
  }
})

// Update parcel status: agent-only transition.
router.patch('/:id/status', authGuard, authorize('agent'), async function (req, res) {
  try {
    await updateParcelStatus(req, res)
  } catch (error) {
    console.error('Update parcel status route error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while updating parcel status.',
    })
  }
})

module.exports = router
