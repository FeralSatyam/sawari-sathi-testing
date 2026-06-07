const express = require('express');
const Joi = require('joi');
const authController = require('../controllers/auth.controller');
const { validate } = require('../middleware/validate.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { otpLimiter, authLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

const phoneSchema = Joi.string().pattern(/^9[678]\d{8}$/).required();

router.post(
  '/send-otp',
  otpLimiter,
  validate(
    Joi.object({
      phone: phoneSchema,
    })
  ),
  authController.sendOtpHandler
);

router.post(
  '/verify-otp',
  authLimiter,
  validate(
    Joi.object({
      phone: phoneSchema,
      otp: Joi.string().length(6).required(),
      role: Joi.string().valid('passenger', 'driver').optional(),
    })
  ),
  authController.verifyOtpHandler
);

router.post(
  '/refresh-token',
  validate(Joi.object({ refreshToken: Joi.string().required() })),
  authController.refreshTokenHandler
);

router.post('/logout', authenticate, authController.logoutHandler);

module.exports = router;
