const { requireDb } = require('../config/db');
const Trip = require('../models/Trip.model');
const Dispute = require('../models/Dispute.model');
const User = require('../models/User.model');
const { notifyUser, notifyEmergencyContact } = require('../services/notification.service');
const { success, error } = require('../utils/response');
const AWS = require('aws-sdk');
const env = require('../config/env');
const logger = require('../utils/logger');

async function uploadDisputePhoto(file) {
  if (!file) return null;
  if (!env.AWS_ACCESS_KEY_ID) {
    logger.warn('[DEV] S3 not configured for dispute photo');
    return `local://dispute/${Date.now()}-${file.originalname}`;
  }
  const s3 = new AWS.S3({
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    region: env.AWS_REGION,
  });
  const key = `disputes/${Date.now()}-${file.originalname}`;
  await s3.upload({ Bucket: env.AWS_S3_BUCKET, Key: key, Body: file.buffer }).promise();
  return `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`;
}

async function triggerSos(req, res, next) {
  try {
    requireDb();
    const { tripId, lat, lng } = req.body;

    const trip = tripId ? await Trip.findById(tripId) : null;
    const user = await User.findById(req.userId);

    const incident = {
      userId: req.userId,
      tripId: trip?._id,
      location: { lat, lng },
      timestamp: new Date(),
    };

    if (user?.emergencyContact) {
      await notifyEmergencyContact(
        user.emergencyContact,
        'SOS Alert — Sawari Sathi',
        `${user.name || 'User'} triggered SOS at ${lat}, ${lng}`,
        { type: 'sos', tripId: trip?._id?.toString() }
      );
    }

    const admins = await User.find({ role: 'admin', isActive: true });
    for (const admin of admins) {
      await notifyUser(admin, 'SOS Incident', `SOS from ${user?.phone}`, {
        type: 'sos',
        userId: req.userId,
      });
    }

    return success(res, { success: true, incidentId: `sos-${Date.now()}` }, 'SOS alert sent');
  } catch (err) {
    return next(err);
  }
}

async function createDispute(req, res, next) {
  try {
    requireDb();
    const { tripId, category, description } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) return error(res, 'Trip not found', 404);

    const isParty =
      trip.passengerId.toString() === req.userId ||
      trip.driverId?.toString() === req.driverId;
    if (!isParty) return error(res, 'Not authorized', 403);

    const photoUrl = req.file ? await uploadDisputePhoto(req.file) : null;

    const dispute = await Dispute.create({
      tripId,
      reporterId: req.userId,
      category,
      description,
      photoUrl,
    });

    const admins = await User.find({ role: 'admin', isActive: true });
    for (const admin of admins) {
      await notifyUser(admin, 'New Dispute Report', `Category: ${category}`, {
        type: 'dispute',
        disputeId: dispute._id.toString(),
      });
    }

    return success(res, { success: true, disputeId: dispute._id }, 'Dispute submitted', 201);
  } catch (err) {
    return next(err);
  }
}

module.exports = { triggerSos, createDispute };
