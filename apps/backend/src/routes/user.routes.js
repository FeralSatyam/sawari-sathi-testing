const express = require('express');
const Joi = require('joi');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

const locationSchema = Joi.object({
  lat: Joi.number().required(),
  lng: Joi.number().required(),
  address: Joi.string().optional(),
});

router.use(authenticate);

router.get('/me', userController.getMe);

router.put(
  '/profile',
  validate(
    Joi.object({
      name: Joi.string().min(2).max(50).optional(),
      profilePhoto: Joi.string().uri().optional(),
      homeLocation: locationSchema.optional(),
      pickupRadiusKm: Joi.number().min(0.5).max(5).optional(),
      emergencyContact: Joi.object({
        name: Joi.string().required(),
        phone: Joi.string().required(),
      }).optional(),
    })
  ),
  userController.updateProfile
);

router.patch(
  '/language',
  validate(Joi.object({ language: Joi.string().valid('ne', 'en').required() })),
  userController.updateLanguage
);

module.exports = router;
