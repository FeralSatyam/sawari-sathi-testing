const express = require('express');
const Joi = require('joi');
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate);

router.post(
  '/esewa/initiate',
  validate(Joi.object({ tripId: Joi.string().required() })),
  paymentController.esewaInitiate
);

router.post('/esewa/verify', paymentController.esewaVerify);

router.post('/esewa/release/:tripId', paymentController.esewaRelease);

router.post(
  '/khalti/initiate',
  validate(Joi.object({ tripId: Joi.string().required() })),
  paymentController.khaltiInitiate
);

router.post(
  '/khalti/verify',
  validate(Joi.object({ pidx: Joi.string().required() })),
  paymentController.khaltiVerify
);

router.post(
  '/cash/confirm',
  validate(Joi.object({ tripId: Joi.string().required() })),
  paymentController.cashConfirm
);

module.exports = router;
