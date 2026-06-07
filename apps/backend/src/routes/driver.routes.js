const express = require('express');
const Joi = require('joi');
const driverController = require('../controllers/driver.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate, requireRole('driver'));

router.patch(
  '/status',
  validate(Joi.object({ isOnline: Joi.boolean().required() })),
  driverController.updateStatus
);

router.post(
  '/location',
  validate(
    Joi.object({
      lat: Joi.number().required(),
      lng: Joi.number().required(),
      heading: Joi.number().optional(),
    })
  ),
  driverController.updateLocation
);

router.get('/earnings', driverController.getEarnings);

module.exports = router;
