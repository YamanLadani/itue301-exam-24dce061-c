/**
 * Global request logger middleware.
 * Logs every completed HTTP request in the format:
 * [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const elapsedMs = Date.now() - startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${elapsedMs}ms]`);
  });

  next();
}

module.exports = requestLogger;
