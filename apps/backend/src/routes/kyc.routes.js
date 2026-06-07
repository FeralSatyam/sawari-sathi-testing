const express = require('express');
const multer = require('multer');
const Joi = require('joi');
const kycController = require('../controllers/kyc.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(authenticate, requireRole('driver'));

router.post('/nid', upload.single('file'), kycController.uploadNid);
router.post('/licence', upload.single('file'), kycController.uploadLicence);
router.post('/bluebook', upload.single('file'), kycController.uploadBluebook);
router.post('/vehicle-photo', upload.single('file'), kycController.uploadVehiclePhoto);

router.post(
  '/vehicle',
  validate(
    Joi.object({
      vehicleType: Joi.string().valid('bike', 'scooty', 'electric').optional(),
      vehiclePlate: Joi.string().optional(),
      vehicleModel: Joi.string().optional(),
      vehicleYear: Joi.number().integer().min(1990).max(2030).optional(),
      vehicleCC: Joi.number().optional(),
      vehicleColour: Joi.string().optional(),
    })
  ),
  kycController.updateVehicle
);

router.get('/status', kycController.getKycStatus);

module.exports = router;
