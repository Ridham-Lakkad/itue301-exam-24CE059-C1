/**
 * Hub Routes.
 * GET /api/v1/hubs - public, fetch all hubs
 * PATCH /api/v1/hubs/:id - agent only (middleware applied in server.js)
 */

const Router = require('express').Router
const Hub = require('../models/Hub.js')

const router = Router()

// Public route: fetch all hubs
router.get('/', async function (req, res) {
  try {
    const hubs = await Hub.find().lean()
    return res.json({
      success: true,
      message: 'Hubs retrieved successfully',
      data: hubs,
    })
  } catch (error) {
    console.error('Get hubs error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching hubs.',
    })
  }
})

// Agent-only route: toggle hub operational status
// (authGuard + authorize('agent') applied in server.js middleware order)
router.patch('/:id', async function (req, res) {
  try {
    const { id } = req.params

    // Validate MongoDB ID
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hub ID format.',
      })
    }

    // Find the hub by ID
    const hub = await Hub.findById(id).lean()

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      })
    }

    // Toggle isOperational between true and false
    hub.isOperational = !hub.isOperational
    await hub.save()

    return res.json({
      success: true,
      message: `Hub ${hub.name} operational status updated to ${hub.isOperational ? 'active' : 'inactive'}.`,
      data: hub,
    })
  } catch (error) {
    console.error('Toggle hub status error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error while updating hub status.',
    })
  }
})

module.exports = router