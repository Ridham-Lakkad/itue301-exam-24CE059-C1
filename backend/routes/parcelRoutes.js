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
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController.js')

const router = Router()

// Book parcel: authGuard + authorize('customer') + validateParcel applied in server.js
router.post('/', async function (req, res) {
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

// Get my parcels: authGuard + authorize('customer') applied in server.js
router.get('/my', async function (req, res) {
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

// Cancel own parcel: authGuard applied in server.js (checks owner match)
router.patch('/:id/cancel', async function (req, res) {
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

// Update parcel status: authGuard + authorize('agent') applied in server.js
router.patch('/:id/status', async function (req, res) {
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