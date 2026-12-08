/**
 * Hub Controller.
 * Handles hub operational status toggle.
 */

const Hub = require('../models/Hub.js')

/**
 * TOGGLE HUB OPERATIONAL STATUS
 * PATCH /api/v1/hubs/:id
 * Access: Agent only.
 */
const toggleHubStatus = async function (req, res) {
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
}

module.exports = { toggleHubStatus }