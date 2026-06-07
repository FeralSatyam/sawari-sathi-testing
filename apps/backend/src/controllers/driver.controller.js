const { requireDb } = require('../config/db');
const { getRedisClient } = require('../config/redis');
const Driver = require('../models/Driver.model');
const Trip = require('../models/Trip.model');
const Payment = require('../models/Payment.model');
const { toGeoPoint } = require('../utils/geoUtils');
const { success, error } = require('../utils/response');

function getIo(req) {
  return req.app.get('io');
}

async function updateStatus(req, res, next) {
  try {
    requireDb();
    const { isOnline } = req.body;

    if (!req.driver) {
      return error(res, 'Driver profile not found', 404);
    }

    req.driver.isOnline = isOnline;
    if (!isOnline) {
      req.driver.isAvailable = false;
    } else {
      req.driver.isAvailable = true;
    }
    req.driver.lastActiveAt = new Date();
    await req.driver.save();

    return success(res, {
      isOnline: req.driver.isOnline,
      isAvailable: req.driver.isAvailable,
      lastActiveAt: req.driver.lastActiveAt,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateLocation(req, res, next) {
  try {
    requireDb();
    const io = getIo(req);
    const { lat, lng, heading } = req.body;

    if (!req.driver) return error(res, 'Driver profile not found', 404);

    req.driver.currentLocation = toGeoPoint(lat, lng);
    if (heading !== undefined) req.driver.heading = heading;
    req.driver.lastActiveAt = new Date();
    await req.driver.save();

    const redis = getRedisClient();
    const payload = JSON.stringify({ lat, lng, heading: heading || 0, ts: Date.now() });
    if (redis) {
      await redis.set(`driver_location:${req.driver._id}`, payload, { EX: 30 });
    }

    io.to(`driver:${req.driver._id}`).emit('driver_location', {
      driverId: req.driver._id,
      lat,
      lng,
      heading: heading || 0,
    });

    const trackingPassengers = await findTrackingPassengers(redis, req.driver._id.toString());
    for (const passengerId of trackingPassengers) {
      io.to(`user:${passengerId}`).emit('driver_location', {
        driverId: req.driver._id,
        lat,
        lng,
        heading: heading || 0,
      });
    }

    return success(res, { success: true });
  } catch (err) {
    return next(err);
  }
}

async function findTrackingPassengers(redis, driverId) {
  if (!redis || !redis.store) return [];
  const passengers = [];
  if (redis.store instanceof Map) {
    for (const [key, value] of redis.store.entries()) {
      if (key.startsWith('tracking:') && value === driverId) {
        passengers.push(key.replace('tracking:', ''));
      }
    }
  }
  return passengers;
}

async function getEarnings(req, res, next) {
  try {
    requireDb();
    const period = req.query.period || 'today';
    if (!req.driver) return error(res, 'Driver profile not found', 404);

    const startDate = getPeriodStart(period);
    const trips = await Trip.find({
      driverId: req.driver._id,
      status: 'completed',
      createdAt: { $gte: startDate },
    });

    const tripIds = trips.map((t) => t._id);
    const payments = await Payment.find({
      tripId: { $in: tripIds },
      status: { $in: ['held', 'released'] },
    });

    const totalEarnings = payments.reduce((sum, p) => sum + (p.driverPayout || 0), 0);
    const tripCount = trips.length;
    const avgFare = tripCount > 0 ? Math.round(totalEarnings / tripCount) : 0;

    const onlineHours = estimateOnlineHours(req.driver, period);

    return success(res, { totalEarnings, tripCount, avgFare, onlineHours });
  } catch (err) {
    return next(err);
  }
}

function getPeriodStart(period) {
  const now = new Date();
  if (period === 'week') {
    const d = new Date(now);
    d.setDate(d.getDate() - 7);
    return d;
  }
  if (period === 'month') {
    const d = new Date(now);
    d.setMonth(d.getMonth() - 1);
    return d;
  }
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

function estimateOnlineHours(driver, period) {
  const multiplier = period === 'month' ? 30 : period === 'week' ? 7 : 1;
  return driver.isOnline ? Math.min(8 * multiplier, 12 * multiplier) : 2 * multiplier;
}

module.exports = { updateStatus, updateLocation, getEarnings };
