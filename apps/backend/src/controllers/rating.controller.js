const { requireDb } = require('../config/db');
const Rating = require('../models/Rating.model');
const Trip = require('../models/Trip.model');
const Driver = require('../models/Driver.model');
const { awardRatingBonus } = require('../services/rewards.service');
const { success, error } = require('../utils/response');

async function createRating(req, res, next) {
  try {
    requireDb();
    const { tripId, targetUserId, stars, comment } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.status !== 'completed') return error(res, 'Trip must be completed to rate', 400);

    const existing = await Rating.findOne({ tripId, raterUserId: req.userId });
    if (existing) return error(res, 'You have already rated this trip', 400);

    const rating = await Rating.create({
      tripId,
      raterUserId: req.userId,
      targetUserId,
      stars,
      comment,
    });

    const targetDriver = await Driver.findOne({ userId: targetUserId });
    if (targetDriver) {
      const ratings = await Rating.find({ targetUserId });
      const avg = ratings.reduce((s, r) => s + r.stars, 0) / ratings.length;
      targetDriver.rating = Math.round(avg * 10) / 10;
      await targetDriver.save();
    }

    if (trip.passengerId.toString() === req.userId) {
      trip.passengerRating = stars;
    }
    if (trip.driverId) {
      const driver = await Driver.findById(trip.driverId);
      if (driver?.userId?.toString() === targetUserId) {
        trip.driverRating = stars;
      }
    }
    await trip.save();

    await awardRatingBonus(req.userId, stars);

    const driverProfile = await Driver.findOne({ userId: req.userId });
    let newRating = null;
    if (driverProfile) {
      newRating = driverProfile.rating;
    }

    return success(
      res,
      { success: true, newRating, pointsAwarded: stars === 5 ? 5 : 0 },
      'Rating submitted',
      201
    );
  } catch (err) {
    return next(err);
  }
}

module.exports = { createRating };
