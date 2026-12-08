/**
 * NodeCache configuration for SwiftParcel hub caching.
 * - Shared singleton instance.
 * - TTL: 60 seconds.
 * - Key: hubs:all.
 */

const NodeCache = require('node-cache')
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 })

module.exports = cache