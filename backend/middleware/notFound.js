/**
 * Handles requests to undefined API routes with a clean 404 JSON response.
 */
function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
}

module.exports = notFound;
