const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { requireDb } = require('../config/db');
const { getRedisClient } = require('../config/redis');
const User = require('../models/User.model');
const { generateOtp, storeOtp, verifyOtp, sendOtp, OTP_TTL } = require('../services/otp.service');
const { success, error } = require('../utils/response');

function signAccessToken(userId) {
  return jwt.sign({ userId }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRY });
}

function signRefreshToken(userId) {
  return jwt.sign({ userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  });
}

async function sendOtpHandler(req, res, next) {
  try {
    requireDb();
    const { phone } = req.body;
    const otp = generateOtp();
    await storeOtp(phone, otp);
    await sendOtp(phone, otp);
    return success(res, { expiresIn: OTP_TTL }, 'OTP sent successfully');
  } catch (err) {
    return next(err);
  }
}

async function verifyOtpHandler(req, res, next) {
  try {
    requireDb();
    const { phone, otp, role } = req.body;

    const valid = await verifyOtp(phone, otp);
    if (!valid) {
      return error(res, 'Invalid or expired OTP', 400);
    }

    let user = await User.findOne({ phone });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await User.create({
        phone,
        role: role || 'passenger',
        isVerified: true,
      });
    } else {
      user.isVerified = true;
      await user.save();
    }

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    const redis = getRedisClient();
    if (redis) {
      await redis.set(`refresh:${user._id}`, refreshToken, { EX: 7 * 24 * 3600 });
    }

    return success(res, {
      accessToken,
      refreshToken,
      user: user.toPublicJSON(),
      isNewUser,
    });
  } catch (err) {
    return next(err);
  }
}

async function refreshTokenHandler(req, res, next) {
  try {
    requireDb();
    const { refreshToken } = req.body;
    if (!refreshToken) return error(res, 'Refresh token required', 400);

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      return error(res, 'Invalid refresh token', 401);
    }

    const redis = getRedisClient();
    if (redis) {
      const stored = await redis.get(`refresh:${decoded.userId}`);
      if (stored && stored !== refreshToken) {
        return error(res, 'Refresh token revoked', 401);
      }
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) return error(res, 'User not found', 401);

    const accessToken = signAccessToken(user._id);
    return success(res, { accessToken });
  } catch (err) {
    return next(err);
  }
}

async function logoutHandler(req, res, next) {
  try {
    const redis = getRedisClient();
    if (redis && req.userId) {
      await redis.del(`refresh:${req.userId}`);
    }
    return success(res, { success: true }, 'Logged out successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  sendOtpHandler,
  verifyOtpHandler,
  refreshTokenHandler,
  logoutHandler,
};
