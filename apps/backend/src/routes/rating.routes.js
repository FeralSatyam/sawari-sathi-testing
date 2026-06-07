const express = require('express');
const Joi = require('joi');
const ratingController = require('../controllers/rating.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  validate(
    Joi.object({
      tripId: Joi.string().required(),
      targetUserId: Joi.string().required(),
      stars: Joi.number().integer().min(1).max(5).required(),
      comment: Joi.string().max(500).optional(),
    })
  ),
  ratingController.createRating
);

module.exports = router;
