const { error } = require('../utils/response');

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'Authentication required', 401);
    }
    if (!roles.includes(req.user.role)) {
      return error(res, 'You do not have permission to perform this action', 403);
    }
    return next();
  };
}

function requireDriverProfile(req, res, next) {
  if (!req.driver) {
    return error(res, 'Driver profile not found. Complete KYC and vehicle registration first.', 403);
  }
  return next();
}

module.exports = { requireRole, requireDriverProfile };
