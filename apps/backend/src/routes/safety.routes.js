const express = require('express');
const multer = require('multer');
const Joi = require('joi');
const safetyController = require('../controllers/safety.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(authenticate);

router.post(
  '/sos',
  validate(
    Joi.object({
      tripId: Joi.string().optional(),
      lat: Joi.number().required(),
      lng: Joi.number().required(),
    })
  ),
  safetyController.triggerSos
);

router.post(
  '/dispute',
  upload.single('photo'),
  validate(
    Joi.object({
      tripId: Joi.string().required(),
      category: Joi.string().valid('fare', 'safety', 'behaviour', 'route', 'other').required(),
      description: Joi.string().min(10).max(2000).required(),
    })
  ),
  safetyController.createDispute
);

module.exports = router;
