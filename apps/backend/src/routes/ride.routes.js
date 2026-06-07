const express = require('express');
const Joi = require('joi');
const rideController = require('../controllers/ride.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole, requireDriverProfile } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

const locationSchema = Joi.object({
  lat: Joi.number().required(),
  lng: Joi.number().required(),
  address: Joi.string().optional(),
});

router.use(authenticate);

router.post(
  '/request',
  requireRole('passenger'),
  validate(
    Joi.object({
      pickup: locationSchema.required(),
      destination: locationSchema.required(),
      rideType: Joi.string().valid('bike', 'scooty', 'electric').required(),
      paymentMethod: Joi.string().valid('esewa', 'khalti', 'cash').required(),
    })
  ),
  rideController.requestRide
);

router.get(
  '/fare-estimate',
  validate(
    Joi.object({
      origin_lat: Joi.number().required(),
      origin_lng: Joi.number().required(),
      dest_lat: Joi.number().required(),
      dest_lng: Joi.number().required(),
      rideType: Joi.string().valid('bike', 'scooty', 'electric').required(),
    }),
    'query'
  ),
  rideController.fareEstimate
);

router.get(
  '/nearby-drivers',
  validate(
    Joi.object({
      lat: Joi.number().required(),
      lng: Joi.number().required(),
    }),
    'query'
  ),
  rideController.nearbyDrivers
);

router.get('/history', requireRole('passenger'), rideController.getHistory);

router.get('/:id/status', rideController.getTripStatus);

router.patch('/:id/accept', requireRole('driver'), requireDriverProfile, rideController.acceptRide);
router.patch('/:id/decline', requireRole('driver'), requireDriverProfile, rideController.declineRide);

router.patch(
  '/:id/status',
  requireRole('driver'),
  requireDriverProfile,
  validate(
    Joi.object({
      status: Joi.string()
        .valid('driver_arriving', 'otp_verified', 'in_progress', 'completed')
        .required(),
    })
  ),
  rideController.updateStatus
);

router.post(
  '/:id/verify-otp',
  requireRole('driver'),
  requireDriverProfile,
  validate(Joi.object({ otp: Joi.string().length(6).required() })),
  rideController.verifyBoardingOtp
);

router.patch(
  '/:id/cancel',
  validate(Joi.object({ reason: Joi.string().max(500).optional() })),
  rideController.cancelRide
);

module.exports = router;
