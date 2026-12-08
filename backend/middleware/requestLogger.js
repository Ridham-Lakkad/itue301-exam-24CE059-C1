/**
 * Global request logger middleware.
 * Logs method, path, status code, and response time for every request.
 * Uses res.on('finish') to capture the complete response cycle.
 */

const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint()

  // Capture the original finish method
  const originalFinish = res.finish

  res.finish = function () {
    const endTime = process.hrtime.bigint()
    const responseTimeMs = Number(endTime - startTime)

    const method = req.method
    const path = req.originalUrl || req.url
    const status = res.statusCode

    console.log(
      `[${method}] ${path} [${status}] [${responseTimeMs} ms]`
    )

    return originalFinish.apply(this, arguments)
  }

  next()
}

module.exports = requestLogger