/**
 * Role-based authorization middleware factory.
 * Allows access only when req.user.role matches one of the allowed roles.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission for this action.',
      });
    }
    return next();
  };
}

module.exports = authorize;
