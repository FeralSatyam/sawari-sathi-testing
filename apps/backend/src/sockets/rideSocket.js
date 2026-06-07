const Trip = require('../models/Trip.model');
const Driver = require('../models/Driver.model');
const User = require('../models/User.model');
const {
  notifyNextDriver,
  clearSearchTimeout,
} = require('../controllers/ride.controller');
const {
  markDriverUnavailable,
  markDriverAvailable,
} = require('../services/matching.service');
const { awardPoints, POINTS_PER_RIDE } = require('../services/rewards.service');
const logger = require('../utils/logger');

function registerRideSocket(io, socket) {
  socket.on('request_ride', async (payload, callback) => {
    try {
      const { tripId } = payload || {};
      const trip = await Trip.findById(tripId);
      if (!trip) {
        return callback?.({ success: false, message: 'Trip not found' });
      }

      await notifyNextDriver(io, trip);
      return callback?.({ success: true });
    } catch (err) {
      logger.warn(`Socket request_ride error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });

  socket.on('accept_ride', async (payload, callback) => {
    try {
      const { tripId } = payload || {};
      const trip = await Trip.findById(tripId);
      if (!trip || trip.status !== 'searching') {
        return callback?.({ success: false, message: 'Trip unavailable' });
      }

      const driver = socket.driverId
        ? await Driver.findById(socket.driverId)
        : null;
      if (!driver) return callback?.({ success: false, message: 'Driver profile required' });

      trip.status = 'matched';
      trip.driverId = driver._id;
      await trip.save();
      clearSearchTimeout(trip._id);
      await markDriverUnavailable(driver._id);

      const driverUser = await User.findById(driver.userId);
      io.to(`user:${trip.passengerId}`).emit('driver_matched', {
        tripId: trip._id,
        driver: {
          driverId: driver._id,
          name: driverUser?.name,
          rating: driver.rating,
          vehicleType: driver.vehicleType,
          vehicleModel: driver.vehicleModel,
          vehiclePlate: driver.vehiclePlate,
        },
      });

      return callback?.({ success: true, trip });
    } catch (err) {
      logger.warn(`Socket accept_ride error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });

  socket.on('decline_ride', async (payload, callback) => {
    try {
      const { tripId } = payload || {};
      const trip = await Trip.findById(tripId);
      if (!trip || trip.status !== 'searching') {
        return callback?.({ success: false, message: 'Trip unavailable' });
      }

      if (socket.driverId) {
        await markDriverAvailable(socket.driverId);
        await notifyNextDriver(io, trip, [socket.driverId]);
      }

      return callback?.({ success: true });
    } catch (err) {
      logger.warn(`Socket decline_ride error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });

  socket.on('ride_status_update', async (payload, callback) => {
    try {
      const { tripId, status } = payload || {};
      const trip = await Trip.findById(tripId);
      if (!trip) return callback?.({ success: false, message: 'Trip not found' });

      trip.status = status;
      await trip.save();

      io.to(`user:${trip.passengerId}`).emit('ride_status_update', { tripId, status });
      if (trip.driverId) {
        io.to(`driver:${trip.driverId}`).emit('ride_status_update', { tripId, status });
      }

      return callback?.({ success: true, trip });
    } catch (err) {
      logger.warn(`Socket ride_status_update error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });

  socket.on('ride_completed', async (payload, callback) => {
    try {
      const { tripId } = payload || {};
      const trip = await Trip.findById(tripId);
      if (!trip) return callback?.({ success: false, message: 'Trip not found' });

      trip.status = 'completed';
      await trip.save();

      if (trip.driverId) {
        const driver = await Driver.findById(trip.driverId);
        if (driver) {
          await awardPoints(driver.userId, POINTS_PER_RIDE, 'Trip completed', trip._id);
          await markDriverAvailable(trip.driverId);
        }
      }

      io.to(`user:${trip.passengerId}`).emit('ride_completed', { tripId });
      if (trip.driverId) {
        io.to(`driver:${trip.driverId}`).emit('ride_completed', { tripId });
      }

      return callback?.({ success: true });
    } catch (err) {
      logger.warn(`Socket ride_completed error: ${err.message}`);
      return callback?.({ success: false, message: err.message });
    }
  });
}

module.exports = { registerRideSocket };
