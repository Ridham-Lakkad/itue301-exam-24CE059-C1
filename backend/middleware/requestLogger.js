/** Log each request after its response has finished. */
const requestLogger = (req, res, next) => {
  const startedAt = process.hrtime.bigint()

  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000
    const path = req.originalUrl || req.url
    console.log(`[${req.method}] ${path} [${res.statusCode}] [${elapsedMs.toFixed(2)} ms]`)
  })

  next()
}

module.exports = requestLogger
