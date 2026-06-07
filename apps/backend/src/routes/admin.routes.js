const express = require('express');
const Joi = require('joi');
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.listUsers);
router.get('/disputes', adminController.listDisputes);
router.patch(
  '/disputes/:id',
  validate(
    Joi.object({
      status: Joi.string().valid('open', 'under_review', 'resolved', 'dismissed').optional(),
      adminNotes: Joi.string().max(2000).optional(),
    })
  ),
  adminController.resolveDispute
);
router.get('/kyc/pending', adminController.listPendingKyc);
router.patch(
  '/kyc/:id',
  validate(Joi.object({ status: Joi.string().valid('verified', 'rejected', 'pending').required() })),
  adminController.updateKycStatus
);

module.exports = router;
