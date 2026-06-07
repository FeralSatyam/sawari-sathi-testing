const { getRedisClient } = require('../config/redis');
const Driver = require('../models/Driver.model');
const { toGeoPoint } = require('../utils/geoUtils');
const logger = require('../utils/logger');

function registerLocationSocket(io, socket) {
  socket.on('driver_location_update', async (payload, callback) => {
    try {
      if (!socket.driverId) {
        return callback?.({ success: false, message: 'Driver authentication required' });
      }

      const { lat, lng, heading } = payload || {};
      const driver = await Driver.findById(socket.driverId);
      if (!driver) return callback?.({ success: false, message: 'Driver not found' });

      driver.currentLocation = toGeoPoint(lat, lng);
      if (heading !== undefined) driver.heading = heading;
      driver.lastActiveAt = new Date();
      await driver.save();

      const redis = getRedisClient();
      const locationData = JSON.stringify({ lat, lng, heading: heading || 0, ts: Date.now() });
      if (redis) {
        await redis.set(`driver_location:${socket.driverId}`, locationData, { EX: 30 });
      }

      const trackingKey = await findTrackingForDriver(redis, socket.driverId);
      for (const passengerId of trackingKey) {
        io.to(`user:${passengerId}`).emit('driver_location', {
          driverId: socket.driverId,
          lat,
          lng,
          heading: heading || 0,
        });
      }

      return callback?.({ success: true });
    } catch (err) {
      logger.warn(`Socket driver_location_update error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });

  socket.on('start_tracking', async (payload, callback) => {
    try {
      const { driverId } = payload || {};
      if (!socket.userId) {
        return callback?.({ success: false, message: 'Authentication required' });
      }

      const redis = getRedisClient();
      if (redis) {
        await redis.set(`tracking:${socket.userId}`, driverId, { EX: 3600 });
      }

      if (redis) {
        const cached = await redis.get(`driver_location:${driverId}`);
        if (cached) {
          const loc = JSON.parse(cached);
          socket.emit('driver_location', { driverId, ...loc });
        }
      }

      return callback?.({ success: true });
    } catch (err) {
      logger.warn(`Socket start_tracking error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });

  socket.on('stop_tracking', async (_payload, callback) => {
    try {
      const redis = getRedisClient();
      if (redis && socket.userId) {
        await redis.del(`tracking:${socket.userId}`);
      }
      return callback?.({ success: true });
    } catch (err) {
      logger.warn(`Socket stop_tracking error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });
}

async function findTrackingForDriver(redis, driverId) {
  if (!redis?.store || !(redis.store instanceof Map)) return [];
  const passengers = [];
  for (const [key, value] of redis.store.entries()) {
    if (key.startsWith('tracking:') && value === driverId) {
      passengers.push(key.replace('tracking:', ''));
    }
  }
  return passengers;
}

module.exports = { registerLocationSocket };
