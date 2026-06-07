const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { requireDb } = require('../config/db');
const User = require('../models/User.model');
const Driver = require('../models/Driver.model');
const { error } = require('../utils/response');

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return error(res, 'Authentication required', 401);
    }

    const token = header.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    } catch {
      return error(res, 'Invalid or expired token', 401);
    }

    requireDb();
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return error(res, 'User not found or inactive', 401);
    }

    req.user = user;
    req.userId = user._id.toString();

    if (user.role === 'driver') {
      const driver = await Driver.findOne({ userId: user._id });
      req.driver = driver;
      req.driverId = driver?._id?.toString();
    }

    return next();
  } catch (err) {
    return next(err);
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, res, next);
}

module.exports = { authenticate, optionalAuth };
