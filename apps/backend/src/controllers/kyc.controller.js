const AWS = require('aws-sdk');
const env = require('../config/env');
const { requireDb } = require('../config/db');
const Driver = require('../models/Driver.model');
const User = require('../models/User.model');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

let s3 = null;

function getS3() {
  if (s3) return s3;
  if (env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY) {
    s3 = new AWS.S3({
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      region: env.AWS_REGION,
    });
  }
  return s3;
}

async function uploadToS3(file, folder) {
  const key = `kyc/${folder}/${Date.now()}-${file.originalname.replace(/\s/g, '_')}`;
  const client = getS3();

  if (!client) {
    logger.warn('[DEV] AWS S3 not configured. Using placeholder URL for upload.');
    return `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`;
  }

  await client
    .upload({
      Bucket: env.AWS_S3_BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'private',
    })
    .promise();

  return `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`;
}

async function ensureDriver(userId) {
  let driver = await Driver.findOne({ userId });
  if (!driver) {
    const user = await User.findById(userId);
    driver = await Driver.create({
      userId,
      vehicleType: 'bike',
      vehiclePlate: 'PENDING',
      vehicleModel: 'Pending',
      vehicleYear: new Date().getFullYear(),
      kycStatus: 'pending',
      isAvailable: false,
      isOnline: false,
    });
    if (user && user.role !== 'driver') {
      user.role = 'driver';
      await user.save();
    }
  }
  return driver;
}

async function uploadDocument(req, res, next, field) {
  try {
    requireDb();
    if (!req.file) return error(res, 'File is required', 400);

    const driver = await ensureDriver(req.userId);
    const url = await uploadToS3(req.file, field);
    driver.kycDocuments[field] = url;
    driver.kycStatus = 'pending';
    await driver.save();

    return success(res, { url, field }, 'Document uploaded');
  } catch (err) {
    return next(err);
  }
}

async function uploadNid(req, res, next) {
  return uploadDocument(req, res, next, 'nid');
}

async function uploadLicence(req, res, next) {
  return uploadDocument(req, res, next, 'licence');
}

async function uploadBluebook(req, res, next) {
  return uploadDocument(req, res, next, 'bluebook');
}

async function uploadVehiclePhoto(req, res, next) {
  return uploadDocument(req, res, next, 'vehiclePhoto');
}

async function updateVehicle(req, res, next) {
  try {
    requireDb();
    const {
      vehicleType,
      vehiclePlate,
      vehicleModel,
      vehicleYear,
      vehicleCC,
      vehicleColour,
    } = req.body;

    const driver = await ensureDriver(req.userId);

    if (vehicleType) driver.vehicleType = vehicleType;
    if (vehiclePlate) driver.vehiclePlate = vehiclePlate;
    if (vehicleModel) driver.vehicleModel = vehicleModel;
    if (vehicleYear) driver.vehicleYear = vehicleYear;
    if (vehicleCC !== undefined) driver.vehicleCC = vehicleCC;
    if (vehicleColour) driver.vehicleColour = vehicleColour;

    await driver.save();
    return success(res, { driver }, 'Vehicle details updated');
  } catch (err) {
    return next(err);
  }
}

async function getKycStatus(req, res, next) {
  try {
    requireDb();
    const driver = await Driver.findOne({ userId: req.userId });
    if (!driver) {
      return success(res, { kycStatus: 'pending', documents: {} });
    }
    return success(res, {
      kycStatus: driver.kycStatus,
      documents: driver.kycDocuments,
      vehicle: {
        vehicleType: driver.vehicleType,
        vehiclePlate: driver.vehiclePlate,
        vehicleModel: driver.vehicleModel,
        vehicleYear: driver.vehicleYear,
        vehicleCC: driver.vehicleCC,
        vehicleColour: driver.vehicleColour,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  uploadNid,
  uploadLicence,
  uploadBluebook,
  uploadVehiclePhoto,
  updateVehicle,
  getKycStatus,
};
