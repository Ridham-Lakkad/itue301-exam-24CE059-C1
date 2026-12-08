/**
 * Hub Routes.
 * GET /api/v1/hubs - public, fetch all hubs
 * PATCH /api/v1/hubs/:id - agent only (middleware applied in server.js)
 */

const Router = require('express').Router
const Hub = require('../models/Hub.js')
const cache = require('../config/cache.js')
const authGuard = require('../middleware/authGuard.js')
const authorize = require('../middleware/authorize.js')

const router = Router()

// Public route: fetch all hubs - use cache
router.get('/', async function (req, res) {
  try {
    const cachedHubs = cache.get('hubs:all')
    if (cachedHubs) {
      // Cache HIT
      res.set('X-Cache', 'HIT')
      return res.json({
        success: true,
        message: 'Hubs retrieved successfully (from cache).',
        data: cachedHubs,
      })
    }
    // Cache MISS - fetch from MongoDB
    const hubs = await Hub.find().lean()
    // Store in cache for 60 seconds
    cache.set('hubs:all', hubs)
    res.set('X-Cache', 'MISS')
    return res.json({
      success: true,
      message: 'Hubs retrieved successfully.',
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
router.patch('/:id', authGuard, authorize('agent'), async function (req, res) {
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
    const hub = await Hub.findById(id)

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      })
    }

    // Toggle isOperational between true and false
    hub.isOperational = !hub.isOperational
    await hub.save()

    // Invalidate hub cache so next GET is a MISS
    cache.del('hubs:all')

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
